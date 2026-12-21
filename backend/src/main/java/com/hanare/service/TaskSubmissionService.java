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
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.HexFormat;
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
public class TaskSubmissionService {
    @Autowired(required=false) private SlackBusinessEvents slackEvents;
    @Autowired(required=false) private EvidenceStorageService evidenceStorage;
    private final Phase2JpaRepository db;
    private final ObjectMapper json;
    private final Clock clock;

    @Autowired public TaskSubmissionService(Phase2JpaRepository db,ObjectMapper json) { this(db,json,Clock.systemUTC()); }
    public TaskSubmissionService(Phase2JpaRepository db,ObjectMapper json,Clock clock) { this.db=db; this.json=json; this.clock=clock; }

    private static ResponseStatusException fail(HttpStatus status,String code) { return new ResponseStatusException(status,code); }
    private static String required(String raw,int max) {
        if(raw==null||raw.trim().isEmpty()||raw.trim().length()>max) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        return raw.trim();
    }
    private static String evidence(String raw) {
        String value=required(raw,2048);
        try {
            URI uri=URI.create(value);
            if(!"https".equalsIgnoreCase(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null) throw new IllegalArgumentException();
        } catch(RuntimeException ex) { throw fail(HttpStatus.BAD_REQUEST,"INVALID_EVIDENCE_URL"); }
        return value;
    }
    private String role(UUID workspace,UUID actor) {
        var roles=db.queryForList(TaskSubmissionServiceSql.Q1,String.class,workspace,actor);
        if(roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        return roles.get(0);
    }
    private String write(Object value) {
        try { return json.writeValueAsString(value); } catch(JsonProcessingException ex) { throw new IllegalStateException(ex); }
    }
    private String hash(Object value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(write(value).getBytes(StandardCharsets.UTF_8))); }
        catch(Exception ex) { throw new IllegalStateException(ex); }
    }

    @Transactional
    public Map<String,Object> submit(UUID workspaceId,UUID taskId,
        String key,TaskSubmissionSubmissionInput input,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();
        if(key==null||key.isBlank()||key.length()>160||input==null||input.expectedVersion()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(DemoTokenPolicy.WORKSPACE.equals(workspaceId))
            db.queryForObject("SELECT CAST(pg_advisory_xact_lock(hashtextextended(?::text,0)) AS text)",String.class,workspaceId);
        if(db.queryForList(TaskSubmissionServiceSql.Q2,UUID.class,workspaceId).isEmpty())
            throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"MEMBER".equals(role(workspaceId,actor))) throw fail(HttpStatus.FORBIDDEN,"TL_TASK_NOT_ALLOWED");
        Object hashInput=input;
        if(input.evidenceImageUrl()==null) {
            var legacy=new LinkedHashMap<String,Object>();
            legacy.put("expectedVersion",input.expectedVersion());legacy.put("resultText",input.resultText());legacy.put("evidenceUrl",input.evidenceUrl());
            hashInput=legacy;
        }
        String requestHash=hash(hashInput);
        var previous=db.queryForList(TaskSubmissionServiceSql.Q3,workspaceId,actor,"submit:"+taskId,key);
        if(!previous.isEmpty()) {
            if(!requestHash.equals(previous.get(0).get("request_hash"))) throw fail(HttpStatus.CONFLICT,"IDEMPOTENCY_KEY_REUSED");
            try { return json.readValue((String)previous.get(0).get("response"),Map.class); }
            catch(JsonProcessingException ex) { throw new IllegalStateException(ex); }
        }
        boolean hasImage=input.evidenceImageUrl()!=null && !input.evidenceImageUrl().isBlank();
        String result=hasImage?(input.resultText()==null?"":input.resultText().trim()):required(input.resultText(),10000);
        if(result.length()>10000) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        String url=hasImage?null:evidence(input.evidenceUrl());
        var rows=db.queryForList(TaskSubmissionServiceSql.Q4,taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var task=rows.get(0);
        if(!actor.equals(task.get("current_assignee_user_id"))) throw fail(HttpStatus.FORBIDDEN,"TASK_ASSIGNEE_REQUIRED");
        if(hasImage) {
            if(evidenceStorage==null) throw fail(HttpStatus.SERVICE_UNAVAILABLE,"Chưa cấu hình ảnh minh chứng");
            evidenceStorage.validateForSubmission(workspaceId,taskId,actor,input.evidenceImageUrl());
        }
        if(!"APPROVED".equals(task.get("plan_status"))||!List.of("TODO","IN_PROGRESS","FIX_REQUIRED","UPDATE_REQUIRED").contains(task.get("work_status")))
            throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(((Number)task.get("version")).longValue()!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        Timestamp deadline=(Timestamp)task.get("current_deadline_at");
        UUID checkpoint=checkpointFor(workspaceId,deadline.toInstant());
        UUID submission=UUID.randomUUID(); Instant now=clock.instant();
        Map<String,Object> snapshot=new LinkedHashMap<>();
        snapshot.put("module",task.get("module_title"));snapshot.put("title",task.get("title"));
        snapshot.put("description",task.get("description"));snapshot.put("expectedOutput",task.get("expected_output"));
        snapshot.put("startAt",((Timestamp)task.get("start_at")).toInstant().toString());
        snapshot.put("originalDeadlineAt",((Timestamp)task.get("deadline_at")).toInstant().toString());
        snapshot.put("currentDeadlineAt",deadline.toInstant().toString());snapshot.put("difficulty",task.get("difficulty"));
        db.update(TaskSubmissionServiceSql.Q5,
            submission,taskId,checkpoint,actor,result,url,Timestamp.from(now),deadline,write(snapshot),hasImage?input.evidenceImageUrl():null);
        db.update(TaskSubmissionServiceSql.Q6,taskId);
        UUID lead=db.queryForObject(TaskSubmissionServiceSql.Q7,UUID.class,workspaceId);
        db.update(TaskSubmissionServiceSql.Q8,UUID.randomUUID(),workspaceId,lead,"submission:"+submission+":"+lead,write(Map.of("taskId",taskId,"title",task.get("title"),"submissionId",submission)));
        Map<String,Object> response=new LinkedHashMap<>();
        response.put("submissionId",submission);response.put("checkpointId",checkpoint);response.put("submittedAt",now);response.put("taskId",taskId);response.put("workStatus","SUBMITTED");
        db.update(TaskSubmissionServiceSql.Q9,workspaceId,actor,"submit:"+taskId,key,requestHash,write(response));
        if(slackEvents!=null) slackEvents.publish(workspaceId,lead,"TASK_SUBMITTED",submission.toString(),
            "Bài nộp mới: "+task.get("title")+" · "+db.queryForObject("SELECT display_name FROM users WHERE id=?",String.class,actor)
            +" "+"/workspaces/"+workspaceId+"/dashboard?taskId="+taskId);
        return response;
    }

    public UUID checkpointFor(UUID workspace,Instant deadline) {
        var rows=db.queryForList(TaskSubmissionServiceSql.Q10,workspace,Timestamp.from(deadline),Timestamp.from(deadline));
        if(rows.isEmpty()) {
            var w=db.queryForMap(TaskSubmissionServiceSql.Q11,workspace);
            if(w.get("checkpoint_weekday")==null) throw fail(HttpStatus.CONFLICT,"CHECKPOINT_NOT_CONFIGURED");
            ZoneId zone=ZoneId.of((String)w.get("timezone_id"));
            LocalTime time=((java.sql.Time)w.get("checkpoint_local_time")).toLocalTime();
            LocalDate date=deadline.atZone(zone).toLocalDate();
            int weekday=((Number)w.get("checkpoint_weekday")).intValue();
            int days=(weekday-date.getDayOfWeek().getValue()+7)%7;
            ZonedDateTime close=date.plusDays(days).atTime(time).atZone(zone);
            if(close.toInstant().isBefore(deadline)) close=close.plusWeeks(1);
            if(!close.toInstant().isAfter(clock.instant())) throw fail(HttpStatus.CONFLICT,"FOLLOW_UP_REQUIRED");
            UUID id=UUID.randomUUID();
            db.update(TaskSubmissionServiceSql.Q12,id,workspace,Timestamp.from(close.minusWeeks(1).toInstant()),Timestamp.from(close.toInstant()),zone.getId());
            rows=db.queryForList(TaskSubmissionServiceSql.Q13,workspace,Timestamp.from(deadline),Timestamp.from(deadline));
        }
        if(rows.isEmpty()||"CLOSED".equals(rows.get(0).get("status"))||!((Timestamp)rows.get(0).get("closes_at")).toInstant().isAfter(clock.instant()))
            throw fail(HttpStatus.CONFLICT,"FOLLOW_UP_REQUIRED");
        return (UUID)rows.get(0).get("id");
    }

    public List<Map<String,Object>> submissions(UUID workspaceId,UUID taskId,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();String role=role(workspaceId,actor);
        var rows=db.queryForList(TaskSubmissionServiceSql.Q14,taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        if(!"LEAD".equals(role)&&!actor.equals(rows.get(0).get("current_assignee_user_id"))) throw fail(HttpStatus.FORBIDDEN,"TASK_ASSIGNEE_REQUIRED");
        return db.queryForList(TaskSubmissionServiceSql.Q15,taskId);
    }
}
