package com.hanare;

import com.hanare.TaskReviewController.ReviewInput;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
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
public class SubmissionReviewService {
    private final Phase2JpaRepository db;
    private final ObjectMapper json;
    private final TaskSubmissionService submissions;
    private final Clock clock;
    @Autowired public SubmissionReviewService(Phase2JpaRepository db,ObjectMapper json,TaskSubmissionService submissions) { this(db,json,submissions,Clock.systemUTC()); }
    SubmissionReviewService(Phase2JpaRepository db,ObjectMapper json,TaskSubmissionService submissions,Clock clock) {
        this.db=db;this.json=json;this.submissions=submissions;this.clock=clock;
    }
    private static ResponseStatusException fail(HttpStatus status,String code) { return new ResponseStatusException(status,code); }
    private String write(Object value) { try {return json.writeValueAsString(value);}catch(JsonProcessingException ex){throw new IllegalStateException(ex);} }
    private String hash(Object value) {
        try {return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(write(value).getBytes(StandardCharsets.UTF_8)));}
        catch(Exception ex){throw new IllegalStateException(ex);}
    }

    @Transactional
    public Map<String,Object> review(UUID workspaceId,UUID submissionId,
        String key,ReviewInput input,Authentication auth) {
        UUID reviewer=(UUID)auth.getPrincipal();
        if(input==null||input.expectedVersion()==null||key==null||key.isBlank()||key.length()>160) throw fail(HttpStatus.BAD_REQUEST,"INVALID_REVIEW");
        if(!List.of("ACCEPTED","FIX_REQUIRED","UPDATE_REQUIRED").contains(input.decision())) throw fail(HttpStatus.BAD_REQUEST,"INVALID_DECISION");
        if(db.queryForList("SELECT id FROM workspace WHERE id=? FOR UPDATE",UUID.class,workspaceId).isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        var roles=db.queryForList("SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?",String.class,workspaceId,reviewer);
        if(roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"LEAD".equals(roles.get(0))) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        String operation="review:"+submissionId,requestHash=hash(input);
        var previous=db.queryForList("SELECT request_hash,response_json::text AS response FROM api_idempotency WHERE workspace_id=? AND actor_id=? AND operation=? AND request_key=?",workspaceId,reviewer,operation,key);
        if(!previous.isEmpty()) {
            if(!requestHash.equals(previous.get(0).get("request_hash"))) throw fail(HttpStatus.CONFLICT,"IDEMPOTENCY_KEY_REUSED");
            try {return json.readValue((String)previous.get(0).get("response"),Map.class);}catch(JsonProcessingException ex){throw new IllegalStateException(ex);}
        }
        var rows=db.queryForList("""
            SELECT s.id AS submission_id,s.task_id,s.submitted_by,s.checkpoint_id,
              t.current_assignee_user_id,t.original_assignee_user_id,t.work_status,t.plan_status,t.current_deadline_at,
              t.points_percent,t.version,c.status AS checkpoint_status
            FROM task_submission s JOIN task t ON t.id=s.task_id
            JOIN checkpoint c ON c.id=s.checkpoint_id
            WHERE s.id=? AND t.workspace_id=? AND c.workspace_id=? FOR UPDATE OF t
            """,submissionId,workspaceId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"SUBMISSION_NOT_FOUND");
        var row=rows.get(0);
        UUID taskId=(UUID)row.get("task_id"),assignee=(UUID)row.get("current_assignee_user_id"),submitter=(UUID)row.get("submitted_by");
        if(reviewer.equals(assignee)||reviewer.equals(submitter)||reviewer.equals(row.get("original_assignee_user_id")))
            throw fail(HttpStatus.FORBIDDEN,"SELF_REVIEW_FORBIDDEN");
        if(!"CLOSED".equals(row.get("checkpoint_status"))) throw fail(HttpStatus.CONFLICT,"CHECKPOINT_NOT_CLOSED");
        if(!"SUBMITTED".equals(row.get("work_status"))||!"APPROVED".equals(row.get("plan_status"))) throw fail(HttpStatus.CONFLICT,"TASK_NOT_SUBMITTED");
        UUID latest=db.queryForObject("SELECT id FROM task_submission WHERE task_id=? ORDER BY submitted_at DESC,id DESC LIMIT 1",UUID.class,taskId);
        if(!submissionId.equals(latest)) throw fail(HttpStatus.CONFLICT,"STALE_SUBMISSION");
        if(((Number)row.get("version")).longValue()!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        boolean accepted="ACCEPTED".equals(input.decision());
        String comment=input.comment()==null?null:input.comment().trim();
        Instant next=null;
        if(!accepted) {
            if(comment==null||comment.isEmpty()) throw fail(HttpStatus.BAD_REQUEST,"COMMENT_REQUIRED");
            if(input.nextDeadlineAt()==null||!input.nextDeadlineAt().toInstant().isAfter(clock.instant())) throw fail(HttpStatus.BAD_REQUEST,"NEXT_DEADLINE_REQUIRED");
            next=input.nextDeadlineAt().toInstant();
            submissions.checkpointFor(workspaceId,next);
        }
        UUID reviewId=UUID.randomUUID();
        db.update("INSERT INTO task_review(id,submission_id,reviewer_id,decision,comment,reviewed_at,next_deadline_at) VALUES(?,?,?,?,?,?,?)",
            reviewId,submissionId,reviewer,input.decision(),comment,Timestamp.from(clock.instant()),next==null?null:Timestamp.from(next));
        if(accepted) db.update("UPDATE task SET work_status='DONE',version=version+1 WHERE id=?",taskId);
        else {
            db.update("UPDATE task SET work_status=?,current_deadline_at=?,version=version+1 WHERE id=?",input.decision(),Timestamp.from(next),taskId);
            db.update("INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,note,source_review_id) VALUES(?,?,?,?, 'FOLLOW_UP',?,?,?)",
                UUID.randomUUID(),taskId,row.get("current_deadline_at"),Timestamp.from(next),reviewer,comment,reviewId);
        }
        BigDecimal award=null;
        if(accepted) {
            int handoff=db.queryForObject("""
                SELECT count(*) FROM task_handoff h JOIN support_offer o ON o.id=h.offer_id
                WHERE h.id=(SELECT newest.id FROM task_handoff newest WHERE newest.task_id=?
                    ORDER BY newest.confirmed_at DESC,newest.id DESC LIMIT 1)
                  AND h.to_user_id=? AND o.status='SELECTED'
                """,Integer.class,taskId,assignee);
            BigDecimal points=(BigDecimal)row.get("points_percent");
            if(handoff>0 && assignee.equals(submitter) && points.signum()>0) {
                db.update("INSERT INTO point_ledger(id,task_id,review_id,beneficiary_user_id,points_percent) VALUES(?,?,?,?,?)",UUID.randomUUID(),taskId,reviewId,assignee,points);
                db.update("UPDATE support_post SET status='COMPLETED',proposed_offer_id=NULL,version=version+1 WHERE task_id=? AND status IN ('ASSIGNED','OPEN')",taskId);
                db.update("UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id IN (SELECT id FROM support_post WHERE task_id=?) AND status='PENDING'",taskId);
                award=points;
                UUID original=(UUID)row.get("original_assignee_user_id");
                if(!original.equals(assignee)) db.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'SUPPORT_REVIEW',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING",
                    UUID.randomUUID(),workspaceId,original,"support-review:"+reviewId+":"+original,write(Map.of("taskId",taskId,"reviewId",reviewId)));
            } else {
                db.update("UPDATE support_post SET status='CANCELLED' WHERE task_id=? AND status='OPEN'",taskId);
                db.update("UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id IN (SELECT id FROM support_post WHERE task_id=?) AND status='PENDING'",taskId);
            }
        }
        db.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'TASK_REVIEW',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING",
            UUID.randomUUID(),workspaceId,assignee,"review:"+reviewId+":"+assignee,write(Map.of("taskId",taskId,"decision",input.decision())));
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("reviewId",reviewId);result.put("taskId",taskId);result.put("workStatus",accepted?"DONE":input.decision());result.put("award",award);
        db.update("INSERT INTO api_idempotency(workspace_id,actor_id,operation,request_key,request_hash,response_status,response_json) VALUES(?,?,?,?,?,200,?::jsonb)",workspaceId,reviewer,operation,key,requestHash,write(result));
        return result;
    }
}
