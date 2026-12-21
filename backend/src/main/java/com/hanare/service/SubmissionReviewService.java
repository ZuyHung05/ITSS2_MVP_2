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
    @Autowired(required=false) private SlackBusinessEvents slackEvents;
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
    public Map<String,Object> reviewTask(UUID taskId,String key,TaskReviewByTaskInput input,Authentication auth) {
        if(input==null || input.submissionId()==null || input.decision()==null)
            throw fail(HttpStatus.BAD_REQUEST,"INVALID_REVIEW");
        var workspaces=db.queryForList("SELECT workspace_id FROM task WHERE id=?",UUID.class,taskId);
        if(workspaces.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var roles=db.queryForList(SubmissionReviewServiceSql.Q2,String.class,workspaces.get(0),(UUID)auth.getPrincipal());
        if(roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"LEAD".equals(roles.get(0))) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        if(db.queryForObject("SELECT count(*) FROM task_submission WHERE task_id=? AND id=?",Integer.class,taskId,input.submissionId())!=1)
            throw fail(HttpStatus.CONFLICT,"SUBMISSION_TASK_MISMATCH");
        String decision=switch(input.decision()) {
            case "APPROVED" -> "ACCEPTED";
            case "FIX_REQUIRED" -> "FIX_REQUIRED";
            default -> throw fail(HttpStatus.BAD_REQUEST,"INVALID_DECISION");
        };
        return review(workspaces.get(0),input.submissionId(),key,
            new TaskReviewReviewInput(input.expectedVersion(),decision,input.comment(),input.nextDeadlineAt()),auth);
    }

    @Transactional
    public Map<String,Object> review(UUID workspaceId,UUID submissionId,
        String key,TaskReviewReviewInput input,Authentication auth) {
        UUID reviewer=(UUID)auth.getPrincipal();
        if(input==null||input.expectedVersion()==null||key==null||key.isBlank()||key.length()>160) throw fail(HttpStatus.BAD_REQUEST,"INVALID_REVIEW");
        if(!List.of("ACCEPTED","FIX_REQUIRED","UPDATE_REQUIRED").contains(input.decision())) throw fail(HttpStatus.BAD_REQUEST,"INVALID_DECISION");
        boolean demo=DemoTokenPolicy.WORKSPACE.equals(workspaceId);
        if(demo) db.queryForObject("SELECT CAST(pg_advisory_xact_lock(hashtextextended(?::text,0)) AS text)",String.class,workspaceId);
        if(db.queryForList(SubmissionReviewServiceSql.Q1,UUID.class,workspaceId).isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        var roles=db.queryForList(SubmissionReviewServiceSql.Q2,String.class,workspaceId,reviewer);
        if(roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"LEAD".equals(roles.get(0))) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        String operation="review:"+submissionId,requestHash=hash(input);
        var previous=db.queryForList(SubmissionReviewServiceSql.Q3,workspaceId,reviewer,operation,key);
        if(!previous.isEmpty()) {
            if(!requestHash.equals(previous.get(0).get("request_hash"))) throw fail(HttpStatus.CONFLICT,"IDEMPOTENCY_KEY_REUSED");
            try {return json.readValue((String)previous.get(0).get("response"),Map.class);}catch(JsonProcessingException ex){throw new IllegalStateException(ex);}
        }
        var rows=db.queryForList(SubmissionReviewServiceSql.Q4,submissionId,workspaceId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"SUBMISSION_NOT_FOUND");
        var row=rows.get(0);
        UUID taskId=(UUID)row.get("task_id"),assignee=(UUID)row.get("current_assignee_user_id"),submitter=(UUID)row.get("submitted_by");
        if(reviewer.equals(assignee)||reviewer.equals(submitter)||reviewer.equals(row.get("original_assignee_user_id")))
            throw fail(HttpStatus.FORBIDDEN,"SELF_REVIEW_FORBIDDEN");
        boolean openDemo=demo && "OPEN".equals(row.get("checkpoint_status")) &&
            !((Timestamp)row.get("checkpoint_opens_at")).toInstant().isAfter(clock.instant()) &&
            ((Timestamp)row.get("checkpoint_closes_at")).toInstant().isAfter(clock.instant());
        if(!"CLOSED".equals(row.get("checkpoint_status")) && !openDemo) throw fail(HttpStatus.CONFLICT,"CHECKPOINT_NOT_CLOSED");
        if(!assignee.equals(submitter)) throw fail(HttpStatus.CONFLICT,"STALE_SUBMISSION");
        if(!"SUBMITTED".equals(row.get("work_status"))||!"APPROVED".equals(row.get("plan_status"))) throw fail(HttpStatus.CONFLICT,"TASK_NOT_SUBMITTED");
        UUID latest=db.queryForObject(SubmissionReviewServiceSql.Q5,UUID.class,taskId);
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
        db.update(SubmissionReviewServiceSql.Q6,
            reviewId,submissionId,reviewer,input.decision(),comment,Timestamp.from(clock.instant()),next==null?null:Timestamp.from(next));
        if(accepted) db.update(SubmissionReviewServiceSql.Q7,taskId);
        else {
            db.update(SubmissionReviewServiceSql.Q8,input.decision(),Timestamp.from(next),taskId);
            db.update(SubmissionReviewServiceSql.Q9,
                UUID.randomUUID(),taskId,row.get("current_deadline_at"),Timestamp.from(next),reviewer,comment,reviewId);
        }
        BigDecimal award=null;
        if(accepted) {
            int handoff=db.queryForObject(SubmissionReviewServiceSql.Q10,Integer.class,taskId,assignee);
            BigDecimal points=(BigDecimal)row.get("points_percent");
            if((handoff>0 || demo) && assignee.equals(submitter) && points.signum()>0) {
                db.update(SubmissionReviewServiceSql.Q11,UUID.randomUUID(),taskId,reviewId,assignee,points);
                db.update(SubmissionReviewServiceSql.Q12,taskId);
                db.update(SubmissionReviewServiceSql.Q13,taskId);
                award=points;
                UUID original=(UUID)row.get("original_assignee_user_id");
                if(!original.equals(assignee)) db.update(SubmissionReviewServiceSql.Q14,
                    UUID.randomUUID(),workspaceId,original,"support-review:"+reviewId+":"+original,write(Map.of("taskId",taskId,"title",row.get("title"),"reviewId",reviewId)));
            } else {
                db.update(SubmissionReviewServiceSql.Q15,taskId);
                db.update(SubmissionReviewServiceSql.Q16,taskId);
            }
        }
        db.update(SubmissionReviewServiceSql.Q17,
            UUID.randomUUID(),workspaceId,assignee,"review:"+reviewId+":"+assignee,write(Map.of("taskId",taskId,"title",row.get("title"),"decision",input.decision())));
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("reviewId",reviewId);result.put("taskId",taskId);result.put("workStatus",accepted?"DONE":input.decision());result.put("award",award);
        db.update(SubmissionReviewServiceSql.Q18,workspaceId,reviewer,operation,key,requestHash,write(result));
        if(slackEvents!=null && List.of("ACCEPTED","FIX_REQUIRED").contains(input.decision()))
            slackEvents.publish(workspaceId,assignee,"TASK_REVIEW_FEEDBACK",reviewId.toString(),
                "Phản hồi công việc: "+row.get("title")+" · "+(accepted?"Duyệt đạt":"Trả lại")+" · "+(comment==null?"":comment)
                +" /my-tasks?workspaceId="+workspaceId+"&taskId="+taskId);
        return result;
    }
}
