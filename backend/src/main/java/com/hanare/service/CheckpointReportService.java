package com.hanare.service;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
public class CheckpointReportService {
    private final Phase2JpaRepository db;
    private final ObjectMapper json;
    private final Clock clock;
    @Autowired public CheckpointReportService(Phase2JpaRepository db,ObjectMapper json) { this(db,json,Clock.systemUTC()); }
    public CheckpointReportService(Phase2JpaRepository db,ObjectMapper json,Clock clock) { this.db=db;this.json=json;this.clock=clock; }
    private static ResponseStatusException fail(HttpStatus status,String code) { return new ResponseStatusException(status,code); }
    private static FieldValidationException fieldError(String code,String field,UUID taskId) {
        return new FieldValidationException(code,List.of(Map.of("field",field,"taskId",taskId,"message",code)));
    }
    private String role(UUID workspace,UUID user) {
        var rows=db.queryForList(CheckpointReportServiceSql.Q1,String.class,workspace,user);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");return rows.get(0);
    }
    private String write(Object value) { try {return json.writeValueAsString(value);}catch(JsonProcessingException ex){throw new IllegalStateException(ex);} }
    private Map<String,Object> checkpoint(UUID workspace,UUID id) {
        var rows=db.queryForList(CheckpointReportServiceSql.Q2,workspace,id);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"CHECKPOINT_NOT_FOUND");return rows.get(0);
    }
    private List<Map<String,Object>> dueTasks(UUID workspace,UUID checkpoint,UUID user) {
        return db.queryForList(CheckpointReportServiceSql.Q3,user,checkpoint,workspace,user);
    }
    private List<Map<String,Object>> closedTasks(UUID checkpoint,UUID user) {
        return db.queryForList(CheckpointReportServiceSql.Q4,checkpoint,user);
    }

    public void captureAtClose(UUID workspaceId,UUID checkpointId,Instant capturedAt) {
        var members=db.queryForList(CheckpointReportServiceSql.Q5,UUID.class,checkpointId,workspaceId);
        for(UUID member:members) {
            var due=dueTasks(workspaceId,checkpointId,member);
            if(due.isEmpty()) continue;
            UUID reportId=UUID.randomUUID();
            db.update(CheckpointReportServiceSql.Q6,reportId,checkpointId,member,Timestamp.from(capturedAt));
            reportId=db.queryForObject(CheckpointReportServiceSql.Q7,UUID.class,checkpointId,member);
            for(var task:due) {
                db.update(CheckpointReportServiceSql.Q8,reportId,task.get("submissionId"),Timestamp.from(capturedAt),task.get("id"));
            }
        }
    }

    public void markRecoveredLate(UUID checkpointId,Instant recoveredAt) {
        // The state at the historical close cannot be reconstructed from live tasks.
        // Preserve reports already written, but never fabricate a task snapshot.
        db.update(CheckpointReportServiceSql.Q9,
            Timestamp.from(recoveredAt),checkpointId);
    }

    public Map<String,Object> report(UUID workspaceId,UUID checkpointId,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();String role=role(workspaceId,actor);
        Map<String,Object> c=checkpoint(workspaceId,checkpointId);
        if(role.equals("LEAD")) return Map.of("checkpointId",checkpointId,"notRequired",true,"items",List.of());
        var reports=db.queryForList(CheckpointReportServiceSql.Q10,checkpointId,actor);
        var items="CLOSED".equals(c.get("status"))?closedTasks(checkpointId,actor):dueTasks(workspaceId,checkpointId,actor);
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("checkpointId",checkpointId);result.put("closesAt",c.get("closes_at"));result.put("status",reports.isEmpty()?"DRAFT":reports.get(0).get("status"));
        result.put("version",reports.isEmpty()?0:reports.get(0).get("version"));result.put("notRequired",items.isEmpty());result.put("items",items);
        List<String> acknowledged=List.of();
        if(!reports.isEmpty()&&reports.get(0).get("acknowledged")!=null){
            try{acknowledged=json.readValue((String)reports.get(0).get("acknowledged"),new com.fasterxml.jackson.core.type.TypeReference<List<String>>(){});}
            catch(JsonProcessingException ex){throw new IllegalStateException(ex);}
        }
        List<String> confirmed=acknowledged;
        result.put("complete",items.isEmpty()||(!reports.isEmpty()&&"SUBMITTED".equals(reports.get(0).get("status"))&&items.stream().allMatch(item->confirmed.contains(item.get("id").toString()))));
        return result;
    }

    public List<Map<String,Object>> reports(UUID workspaceId,UUID checkpointId,Authentication auth) {
        if(!role(workspaceId,(UUID)auth.getPrincipal()).equals("LEAD")) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        checkpoint(workspaceId,checkpointId);
        return db.queryForList(CheckpointReportServiceSql.Q11,checkpointId);
    }

    public Map<String,Object> memberReport(UUID workspaceId,UUID checkpointId,UUID memberId,Authentication auth) {
        if(!role(workspaceId,(UUID)auth.getPrincipal()).equals("LEAD")) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        var c=checkpoint(workspaceId,checkpointId);
        var rows=db.queryForList(CheckpointReportServiceSql.Q12,checkpointId,memberId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"REPORT_NOT_FOUND");
        Map<String,Object> result=new LinkedHashMap<>(rows.get(0));
        result.put("items","CLOSED".equals(c.get("status"))?closedTasks(checkpointId,memberId):dueTasks(workspaceId,checkpointId,memberId));
        return result;
    }

    @Transactional
    public Map<String,Object> draft(UUID workspaceId,UUID checkpointId,CheckpointReportReportInput input,Authentication auth) {
        return save(workspaceId,checkpointId,input,auth,false);
    }
    @Transactional
    public Map<String,Object> submitHttp(UUID workspaceId,UUID checkpointId,String key,CheckpointReportReportInput input,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();
        if(key==null||key.isBlank()||key.length()>160||input==null)throw fail(HttpStatus.BAD_REQUEST,"INVALID_REPORT");
        if(db.queryForList(CheckpointReportServiceSql.Q13,UUID.class,workspaceId).isEmpty())throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        String hash;
        try{hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(write(input).getBytes(StandardCharsets.UTF_8)));}
        catch(Exception ex){throw new IllegalStateException(ex);}
        String operation="report-submit:"+checkpointId;
        var old=db.queryForList(CheckpointReportServiceSql.Q14,workspaceId,actor,operation,key);
        if(!old.isEmpty()){
            if(!hash.equals(old.get(0).get("request_hash")))throw fail(HttpStatus.CONFLICT,"IDEMPOTENCY_KEY_REUSED");
            try{return json.readValue((String)old.get(0).get("response"),Map.class);}catch(Exception ex){throw new IllegalStateException(ex);}
        }
        Map<String,Object> result=submit(workspaceId,checkpointId,input,auth);
        db.update(CheckpointReportServiceSql.Q15,workspaceId,actor,operation,key,hash,write(result));
        return result;
    }
    public Map<String,Object> submit(UUID workspaceId,UUID checkpointId,CheckpointReportReportInput input,Authentication auth) {
        return save(workspaceId,checkpointId,input,auth,true);
    }
    private Map<String,Object> save(UUID workspace,UUID checkpointId,CheckpointReportReportInput input,Authentication auth,boolean submit) {
        UUID actor=(UUID)auth.getPrincipal();
        db.queryForMap(CheckpointReportServiceSql.Q16,workspace);
        if(!role(workspace,actor).equals("MEMBER")) throw fail(HttpStatus.FORBIDDEN,"TL_REPORT_NOT_REQUIRED");
        var c=checkpoint(workspace,checkpointId);
        if(!"OPEN".equals(c.get("status"))||!((Timestamp)c.get("closes_at")).toInstant().isAfter(clock.instant())) throw fail(HttpStatus.CONFLICT,"CHECKPOINT_CLOSED");
        if(input==null||input.expectedVersion()==null||input.items()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_REPORT");
        List<Map<String,Object>> due=dueTasks(workspace,checkpointId,actor);
        if(due.isEmpty()) throw fail(HttpStatus.CONFLICT,"REPORT_NOT_REQUIRED");
        var byId=new java.util.HashMap<UUID,CheckpointReportItem>();
        for(CheckpointReportItem item:input.items()) {
            if(item==null||item.taskId()==null||byId.putIfAbsent(item.taskId(),item)!=null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_REPORT_ITEM");
        }
        if(submit && byId.size()!=due.size()) {
            var missing=due.stream().map(task->(UUID)task.get("id")).filter(id->!byId.containsKey(id))
                .map(id->Map.<String,Object>of("field","items","taskId",id,"message","REPORT_INCOMPLETE")).toList();
            if(!missing.isEmpty())throw new FieldValidationException("REPORT_INCOMPLETE",missing);
        }
        for(var task:due) {
            UUID taskId=(UUID)task.get("id");CheckpointReportItem item=byId.get(taskId);
            if(item==null) {if(submit) throw fieldError("REPORT_INCOMPLETE","items",taskId);continue;}
            if(!List.of("HAS_RESULT","NOT_FINISHED").contains(item.declaredState())) throw fieldError("INVALID_DECLARED_STATE","declaredState",taskId);
            if("HAS_RESULT".equals(item.declaredState())) {
                if(item.submissionId()==null||!item.submissionId().equals(task.get("submissionId"))) throw fieldError("SUBMISSION_MISMATCH","submissionId",taskId);
            } else if(item.progressNote()==null||item.progressNote().trim().isEmpty()) throw fieldError("PROGRESS_REQUIRED","progressNote",taskId);
        }
        var existing=db.queryForList(CheckpointReportServiceSql.Q17,checkpointId,actor);
        UUID reportId;
        if(existing.isEmpty()) {
            if(input.expectedVersion()!=0) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
            reportId=UUID.randomUUID();db.update(CheckpointReportServiceSql.Q18,reportId,checkpointId,actor);
        } else {
            if(((Number)existing.get(0).get("version")).longValue()!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
            reportId=(UUID)existing.get(0).get("id");
        }
        for(CheckpointReportItem item:input.items()) {
            if(due.stream().noneMatch(t->t.get("id").equals(item.taskId()))) throw fieldError("TASK_NOT_DUE","items",item.taskId());
            db.update(CheckpointReportServiceSql.Q19,reportId,item.taskId(),item.declaredState(),item.progressNote(),item.blockerNote(),item.submissionId());
        }
        List<String> ids=new ArrayList<>();for(var task:due) ids.add(task.get("id").toString());
        db.update(CheckpointReportServiceSql.Q20,
            submit?"SUBMITTED":"DRAFT",submit,Timestamp.from(clock.instant()),write(ids),write(input.items().stream().map(x->x.taskId().toString()).toList()),reportId);
        if(submit){
            UUID tl=db.queryForObject(CheckpointReportServiceSql.Q21,UUID.class,workspace);
            db.update(CheckpointReportServiceSql.Q22,UUID.randomUUID(),workspace,tl,"report:"+reportId+":"+(input.expectedVersion()+1)+":"+tl,"{\"checkpointId\":\""+checkpointId+"\",\"reportId\":\""+reportId+"\"}");
        }
        return report(workspace,checkpointId,auth);
    }
}
