package com.hanare;

import com.hanare.TaskSubmissionController.SubmissionInput;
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
    private final Phase2JpaRepository db;
    private final ObjectMapper json;
    private final Clock clock;

    @Autowired public TaskSubmissionService(Phase2JpaRepository db,ObjectMapper json) { this(db,json,Clock.systemUTC()); }
    TaskSubmissionService(Phase2JpaRepository db,ObjectMapper json,Clock clock) { this.db=db; this.json=json; this.clock=clock; }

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
        var roles=db.queryForList("SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?",String.class,workspace,actor);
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
        String key,SubmissionInput input,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();
        if(key==null||key.isBlank()||key.length()>160||input==null||input.expectedVersion()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(db.queryForList("SELECT id FROM workspace WHERE id=? FOR UPDATE",UUID.class,workspaceId).isEmpty())
            throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"MEMBER".equals(role(workspaceId,actor))) throw fail(HttpStatus.FORBIDDEN,"TL_TASK_NOT_ALLOWED");
        String requestHash=hash(input);
        var previous=db.queryForList("SELECT request_hash,response_json::text AS response FROM api_idempotency WHERE workspace_id=? AND actor_id=? AND operation=? AND request_key=?",workspaceId,actor,"submit:"+taskId,key);
        if(!previous.isEmpty()) {
            if(!requestHash.equals(previous.get(0).get("request_hash"))) throw fail(HttpStatus.CONFLICT,"IDEMPOTENCY_KEY_REUSED");
            try { return json.readValue((String)previous.get(0).get("response"),Map.class); }
            catch(JsonProcessingException ex) { throw new IllegalStateException(ex); }
        }
        String result=required(input.resultText(),10000), url=evidence(input.evidenceUrl());
        var rows=db.queryForList("SELECT t.*,m.title AS module_title FROM task t JOIN module m ON m.id=t.module_id WHERE t.id=? AND t.workspace_id=? FOR UPDATE OF t",taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var task=rows.get(0);
        if(!actor.equals(task.get("current_assignee_user_id"))) throw fail(HttpStatus.FORBIDDEN,"TASK_ASSIGNEE_REQUIRED");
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
        db.update("INSERT INTO task_submission(id,task_id,checkpoint_id,submitted_by,result_text,evidence_url,submitted_at,deadline_at_submission,plan_snapshot) VALUES(?,?,?,?,?,?,?,?,?::jsonb)",
            submission,taskId,checkpoint,actor,result,url,Timestamp.from(now),deadline,write(snapshot));
        db.update("UPDATE task SET work_status='SUBMITTED',version=version+1 WHERE id=?",taskId);
        UUID lead=db.queryForObject("SELECT tl_user_id FROM workspace WHERE id=?",UUID.class,workspaceId);
        db.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'TASK_SUBMITTED',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING",UUID.randomUUID(),workspaceId,lead,"submission:"+submission+":"+lead,"{\"taskId\":\""+taskId+"\",\"submissionId\":\""+submission+"\"}");
        Map<String,Object> response=new LinkedHashMap<>();
        response.put("submissionId",submission);response.put("checkpointId",checkpoint);response.put("submittedAt",now);response.put("taskId",taskId);response.put("workStatus","SUBMITTED");
        db.update("INSERT INTO api_idempotency(workspace_id,actor_id,operation,request_key,request_hash,response_status,response_json) VALUES(?,?,?,?,?,201,?::jsonb)",workspaceId,actor,"submit:"+taskId,key,requestHash,write(response));
        return response;
    }

    UUID checkpointFor(UUID workspace,Instant deadline) {
        var rows=db.queryForList("SELECT id,status,closes_at FROM checkpoint WHERE workspace_id=? AND opens_at<? AND closes_at>=? ORDER BY closes_at LIMIT 1",workspace,Timestamp.from(deadline),Timestamp.from(deadline));
        if(rows.isEmpty()) {
            var w=db.queryForMap("SELECT checkpoint_weekday,checkpoint_local_time,timezone_id FROM workspace WHERE id=?",workspace);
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
            db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES (?,?,?,?,?,'OPEN') ON CONFLICT (workspace_id,closes_at) DO NOTHING",id,workspace,Timestamp.from(close.minusWeeks(1).toInstant()),Timestamp.from(close.toInstant()),zone.getId());
            rows=db.queryForList("SELECT id,status,closes_at FROM checkpoint WHERE workspace_id=? AND opens_at<? AND closes_at>=? ORDER BY closes_at LIMIT 1",workspace,Timestamp.from(deadline),Timestamp.from(deadline));
        }
        if(rows.isEmpty()||"CLOSED".equals(rows.get(0).get("status"))||!((Timestamp)rows.get(0).get("closes_at")).toInstant().isAfter(clock.instant()))
            throw fail(HttpStatus.CONFLICT,"FOLLOW_UP_REQUIRED");
        return (UUID)rows.get(0).get("id");
    }

    public List<Map<String,Object>> submissions(UUID workspaceId,UUID taskId,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();String role=role(workspaceId,actor);
        var rows=db.queryForList("SELECT current_assignee_user_id FROM task WHERE id=? AND workspace_id=?",taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        if(!"LEAD".equals(role)&&!actor.equals(rows.get(0).get("current_assignee_user_id"))) throw fail(HttpStatus.FORBIDDEN,"TASK_ASSIGNEE_REQUIRED");
        return db.queryForList("SELECT id,checkpoint_id AS \"checkpointId\",submitted_by AS \"submittedBy\",result_text AS \"resultText\",evidence_url AS \"evidenceUrl\",submitted_at AS \"submittedAt\",deadline_at_submission AS \"deadlineAtSubmission\",plan_snapshot::text AS \"planSnapshot\" FROM task_submission WHERE task_id=? ORDER BY submitted_at DESC,id DESC",taskId);
    }
}
