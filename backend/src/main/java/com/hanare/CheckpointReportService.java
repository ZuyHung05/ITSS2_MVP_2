package com.hanare;

import com.hanare.CheckpointReportController.Item;
import com.hanare.CheckpointReportController.ReportInput;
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
    CheckpointReportService(Phase2JpaRepository db,ObjectMapper json,Clock clock) { this.db=db;this.json=json;this.clock=clock; }
    private static ResponseStatusException fail(HttpStatus status,String code) { return new ResponseStatusException(status,code); }
    private static FieldValidationException fieldError(String code,String field,UUID taskId) {
        return new FieldValidationException(code,List.of(Map.of("field",field,"taskId",taskId,"message",code)));
    }
    private String role(UUID workspace,UUID user) {
        var rows=db.queryForList("SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?",String.class,workspace,user);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");return rows.get(0);
    }
    private String write(Object value) { try {return json.writeValueAsString(value);}catch(JsonProcessingException ex){throw new IllegalStateException(ex);} }
    private Map<String,Object> checkpoint(UUID workspace,UUID id) {
        var rows=db.queryForList("SELECT id,opens_at,closes_at,status,timezone_id FROM checkpoint WHERE workspace_id=? AND id=?",workspace,id);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"CHECKPOINT_NOT_FOUND");return rows.get(0);
    }
    private List<Map<String,Object>> dueTasks(UUID workspace,UUID checkpoint,UUID user) {
        return db.queryForList("""
            SELECT t.id,t.title,t.work_status AS "workStatus",t.current_deadline_at AS "deadlineAt",
              s.id AS "submissionId",s.result_text AS "resultText",s.evidence_url AS "evidenceUrl",
              rt.declared_state AS "declaredState",rt.progress_note AS "progressNote",rt.blocker_note AS "blockerNote"
            FROM checkpoint c JOIN task t ON t.workspace_id=c.workspace_id
            LEFT JOIN LATERAL (SELECT x.id,x.result_text,x.evidence_url FROM task_submission x
              WHERE x.task_id=t.id AND x.checkpoint_id=c.id AND x.submitted_by=t.current_assignee_user_id ORDER BY x.submitted_at DESC,x.id DESC LIMIT 1) s ON true
            LEFT JOIN checkpoint_report r ON r.checkpoint_id=c.id AND r.user_id=?
            LEFT JOIN checkpoint_report_task rt ON rt.report_id=r.id AND rt.task_id=t.id
            WHERE c.id=? AND c.workspace_id=? AND t.current_assignee_user_id=? AND t.plan_status='APPROVED'
              AND t.current_deadline_at>c.opens_at AND t.current_deadline_at<=c.closes_at
              AND NOT (t.work_status='SUBMITTED' AND s.id IS NULL)
            ORDER BY t.current_deadline_at,t.id
            """,user,checkpoint,workspace,user);
    }
    private List<Map<String,Object>> closedTasks(UUID checkpoint,UUID user) {
        return db.queryForList("""
            SELECT rt.task_id AS id,rt.plan_snapshot->>'title' AS title,
              rt.work_status_at_close AS "workStatus",rt.effective_deadline_at AS "deadlineAt",
              rt.submission_id AS "submissionId",s.result_text AS "resultText",s.evidence_url AS "evidenceUrl",
              rt.declared_state AS "declaredState",rt.progress_note AS "progressNote",rt.blocker_note AS "blockerNote",
              (rt.plan_snapshot IS NULL OR c.recovered_late) AS "legacyIncomplete"
            FROM checkpoint_report r JOIN checkpoint c ON c.id=r.checkpoint_id JOIN checkpoint_report_task rt ON rt.report_id=r.id
            LEFT JOIN task_submission s ON s.id=rt.submission_id
            WHERE r.checkpoint_id=? AND r.user_id=? ORDER BY rt.effective_deadline_at NULLS LAST,rt.task_id
            """,checkpoint,user);
    }

    void captureAtClose(UUID workspaceId,UUID checkpointId,Instant capturedAt) {
        var members=db.queryForList("""
            SELECT m.user_id FROM workspace_member m JOIN checkpoint c ON c.workspace_id=m.workspace_id
            WHERE c.id=? AND m.workspace_id=? AND m.role='MEMBER' AND m.joined_at<=c.closes_at
            """,UUID.class,checkpointId,workspaceId);
        for(UUID member:members) {
            var due=dueTasks(workspaceId,checkpointId,member);
            if(due.isEmpty()) continue;
            UUID reportId=UUID.randomUUID();
            db.update("INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status,closed_at) VALUES(?,?,?,'MISSING',?) ON CONFLICT(checkpoint_id,user_id) DO UPDATE SET closed_at=EXCLUDED.closed_at,status=CASE WHEN checkpoint_report.status='DRAFT' THEN 'MISSING' ELSE checkpoint_report.status END",reportId,checkpointId,member,Timestamp.from(capturedAt));
            reportId=db.queryForObject("SELECT id FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",UUID.class,checkpointId,member);
            for(var task:due) {
                db.update("""
                    INSERT INTO checkpoint_report_task(report_id,task_id,effective_deadline_at,assignee_user_id,
                      work_status_at_close,submission_id,captured_at,plan_snapshot)
                    SELECT ?,t.id,t.current_deadline_at,t.current_assignee_user_id,t.work_status,?::uuid,?,
                      jsonb_build_object('module',m.title,'title',t.title,'description',t.description,
                        'expectedOutput',t.expected_output,'startAt',t.start_at,'originalDeadlineAt',t.deadline_at,
                        'currentDeadlineAt',t.current_deadline_at,'difficulty',t.difficulty)
                    FROM task t JOIN module m ON m.id=t.module_id WHERE t.id=?
                    ON CONFLICT(report_id,task_id) DO UPDATE SET
                      effective_deadline_at=EXCLUDED.effective_deadline_at,assignee_user_id=EXCLUDED.assignee_user_id,
                      work_status_at_close=EXCLUDED.work_status_at_close,
                      submission_id=EXCLUDED.submission_id,captured_at=EXCLUDED.captured_at,
                      plan_snapshot=EXCLUDED.plan_snapshot
                    WHERE checkpoint_report_task.captured_at IS NULL
                    """,reportId,task.get("submissionId"),Timestamp.from(capturedAt),task.get("id"));
            }
        }
    }

    void markRecoveredLate(UUID checkpointId,Instant recoveredAt) {
        // The state at the historical close cannot be reconstructed from live tasks.
        // Preserve reports already written, but never fabricate a task snapshot.
        db.update("UPDATE checkpoint_report SET closed_at=COALESCE(closed_at,?),status=CASE WHEN status='DRAFT' THEN 'MISSING' ELSE status END WHERE checkpoint_id=?",
            Timestamp.from(recoveredAt),checkpointId);
    }

    public Map<String,Object> report(UUID workspaceId,UUID checkpointId,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();String role=role(workspaceId,actor);
        Map<String,Object> c=checkpoint(workspaceId,checkpointId);
        if(role.equals("LEAD")) return Map.of("checkpointId",checkpointId,"notRequired",true,"items",List.of());
        var reports=db.queryForList("SELECT id,status,version,submitted_at AS \"submittedAt\",closed_at AS \"closedAt\",acknowledged_task_ids::text AS acknowledged FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",checkpointId,actor);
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
        return db.queryForList("""
            SELECT r.id,r.user_id AS "userId",u.display_name AS "displayName",r.status,r.submitted_at AS "submittedAt",
              r.closed_at AS "closedAt",count(rt.task_id) AS "taskCount"
            FROM checkpoint_report r JOIN users u ON u.id=r.user_id
            LEFT JOIN checkpoint_report_task rt ON rt.report_id=r.id
            WHERE r.checkpoint_id=? GROUP BY r.id,u.display_name ORDER BY u.display_name,r.id
            """,checkpointId);
    }

    public Map<String,Object> memberReport(UUID workspaceId,UUID checkpointId,UUID memberId,Authentication auth) {
        if(!role(workspaceId,(UUID)auth.getPrincipal()).equals("LEAD")) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        var c=checkpoint(workspaceId,checkpointId);
        var rows=db.queryForList("SELECT id,status,submitted_at AS \"submittedAt\",closed_at AS \"closedAt\" FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",checkpointId,memberId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"REPORT_NOT_FOUND");
        Map<String,Object> result=new LinkedHashMap<>(rows.get(0));
        result.put("items","CLOSED".equals(c.get("status"))?closedTasks(checkpointId,memberId):dueTasks(workspaceId,checkpointId,memberId));
        return result;
    }

    @Transactional
    public Map<String,Object> draft(UUID workspaceId,UUID checkpointId,ReportInput input,Authentication auth) {
        return save(workspaceId,checkpointId,input,auth,false);
    }
    @Transactional
    public Map<String,Object> submitHttp(UUID workspaceId,UUID checkpointId,String key,ReportInput input,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();
        if(key==null||key.isBlank()||key.length()>160||input==null)throw fail(HttpStatus.BAD_REQUEST,"INVALID_REPORT");
        if(db.queryForList("SELECT id FROM workspace WHERE id=? FOR UPDATE",UUID.class,workspaceId).isEmpty())throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        String hash;
        try{hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(write(input).getBytes(StandardCharsets.UTF_8)));}
        catch(Exception ex){throw new IllegalStateException(ex);}
        String operation="report-submit:"+checkpointId;
        var old=db.queryForList("SELECT request_hash,response_json::text AS response FROM api_idempotency WHERE workspace_id=? AND actor_id=? AND operation=? AND request_key=?",workspaceId,actor,operation,key);
        if(!old.isEmpty()){
            if(!hash.equals(old.get(0).get("request_hash")))throw fail(HttpStatus.CONFLICT,"IDEMPOTENCY_KEY_REUSED");
            try{return json.readValue((String)old.get(0).get("response"),Map.class);}catch(Exception ex){throw new IllegalStateException(ex);}
        }
        Map<String,Object> result=submit(workspaceId,checkpointId,input,auth);
        db.update("INSERT INTO api_idempotency(workspace_id,actor_id,operation,request_key,request_hash,response_status,response_json) VALUES(?,?,?,?,?,200,?::jsonb)",workspaceId,actor,operation,key,hash,write(result));
        return result;
    }
    public Map<String,Object> submit(UUID workspaceId,UUID checkpointId,ReportInput input,Authentication auth) {
        return save(workspaceId,checkpointId,input,auth,true);
    }
    private Map<String,Object> save(UUID workspace,UUID checkpointId,ReportInput input,Authentication auth,boolean submit) {
        UUID actor=(UUID)auth.getPrincipal();
        db.queryForMap("SELECT id FROM workspace WHERE id=? FOR UPDATE",workspace);
        if(!role(workspace,actor).equals("MEMBER")) throw fail(HttpStatus.FORBIDDEN,"TL_REPORT_NOT_REQUIRED");
        var c=checkpoint(workspace,checkpointId);
        if(!"OPEN".equals(c.get("status"))||!((Timestamp)c.get("closes_at")).toInstant().isAfter(clock.instant())) throw fail(HttpStatus.CONFLICT,"CHECKPOINT_CLOSED");
        if(input==null||input.expectedVersion()==null||input.items()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_REPORT");
        List<Map<String,Object>> due=dueTasks(workspace,checkpointId,actor);
        if(due.isEmpty()) throw fail(HttpStatus.CONFLICT,"REPORT_NOT_REQUIRED");
        var byId=new java.util.HashMap<UUID,Item>();
        for(Item item:input.items()) {
            if(item==null||item.taskId()==null||byId.putIfAbsent(item.taskId(),item)!=null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_REPORT_ITEM");
        }
        if(submit && byId.size()!=due.size()) {
            var missing=due.stream().map(task->(UUID)task.get("id")).filter(id->!byId.containsKey(id))
                .map(id->Map.<String,Object>of("field","items","taskId",id,"message","REPORT_INCOMPLETE")).toList();
            if(!missing.isEmpty())throw new FieldValidationException("REPORT_INCOMPLETE",missing);
        }
        for(var task:due) {
            UUID taskId=(UUID)task.get("id");Item item=byId.get(taskId);
            if(item==null) {if(submit) throw fieldError("REPORT_INCOMPLETE","items",taskId);continue;}
            if(!List.of("HAS_RESULT","NOT_FINISHED").contains(item.declaredState())) throw fieldError("INVALID_DECLARED_STATE","declaredState",taskId);
            if("HAS_RESULT".equals(item.declaredState())) {
                if(item.submissionId()==null||!item.submissionId().equals(task.get("submissionId"))) throw fieldError("SUBMISSION_MISMATCH","submissionId",taskId);
            } else if(item.progressNote()==null||item.progressNote().trim().isEmpty()) throw fieldError("PROGRESS_REQUIRED","progressNote",taskId);
        }
        var existing=db.queryForList("SELECT id,version FROM checkpoint_report WHERE checkpoint_id=? AND user_id=? FOR UPDATE",checkpointId,actor);
        UUID reportId;
        if(existing.isEmpty()) {
            if(input.expectedVersion()!=0) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
            reportId=UUID.randomUUID();db.update("INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status) VALUES(?,?,?,'DRAFT')",reportId,checkpointId,actor);
        } else {
            if(((Number)existing.get(0).get("version")).longValue()!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
            reportId=(UUID)existing.get(0).get("id");
        }
        for(Item item:input.items()) {
            if(due.stream().noneMatch(t->t.get("id").equals(item.taskId()))) throw fieldError("TASK_NOT_DUE","items",item.taskId());
            db.update("""
                INSERT INTO checkpoint_report_task(report_id,task_id,declared_state,progress_note,blocker_note,submission_id)
                VALUES(?,?,?,?,?,?) ON CONFLICT(report_id,task_id) DO UPDATE SET
                declared_state=EXCLUDED.declared_state,progress_note=EXCLUDED.progress_note,
                blocker_note=EXCLUDED.blocker_note,submission_id=EXCLUDED.submission_id
                """,reportId,item.taskId(),item.declaredState(),item.progressNote(),item.blockerNote(),item.submissionId());
        }
        List<String> ids=new ArrayList<>();for(var task:due) ids.add(task.get("id").toString());
        db.update("UPDATE checkpoint_report SET status=?,submitted_at=CASE WHEN ? THEN ? ELSE submitted_at END,version=version+1,required_task_ids_at_submit=?::jsonb,acknowledged_task_ids=?::jsonb WHERE id=?",
            submit?"SUBMITTED":"DRAFT",submit,Timestamp.from(clock.instant()),write(ids),write(input.items().stream().map(x->x.taskId().toString()).toList()),reportId);
        if(submit){
            UUID tl=db.queryForObject("SELECT tl_user_id FROM workspace WHERE id=?",UUID.class,workspace);
            db.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'CHECKPOINT_REPORT',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING",UUID.randomUUID(),workspace,tl,"report:"+reportId+":"+(input.expectedVersion()+1)+":"+tl,"{\"checkpointId\":\""+checkpointId+"\",\"reportId\":\""+reportId+"\"}");
        }
        return report(workspace,checkpointId,auth);
    }
}
