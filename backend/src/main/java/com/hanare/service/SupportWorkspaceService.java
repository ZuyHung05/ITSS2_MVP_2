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
import java.sql.Timestamp;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
public class SupportWorkspaceService {
    @org.springframework.beans.factory.annotation.Autowired(required=false) private SlackBusinessEvents slackEvents;
    @org.springframework.beans.factory.annotation.Autowired private Phase2IdempotencyService idempotency;
    private final Phase2JpaRepository db;
    private final ObjectMapper json;
    public SupportWorkspaceService(Phase2JpaRepository db, ObjectMapper json) {
        this.db = db; this.json = json;
    }



    private ResponseStatusException fail(HttpStatus status, String code) { return new ResponseStatusException(status, code); }
    private UUID actor(Authentication auth) { return (UUID) auth.getPrincipal(); }
    private String role(UUID workspace, UUID user) {
        var roles = db.queryForList(SupportWorkspaceServiceSql.Q1, String.class, workspace, user);
        if (roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND, "WORKSPACE_NOT_FOUND");
        return roles.get(0);
    }
    private void lead(UUID workspace, UUID user) {
        if (!"LEAD".equals(role(workspace, user))) throw fail(HttpStatus.FORBIDDEN, "LEAD_REQUIRED");
    }
    private void workspaceLock(UUID workspace) {
        if (db.queryForList(SupportWorkspaceServiceSql.Q2, UUID.class, workspace).isEmpty())
            throw fail(HttpStatus.NOT_FOUND, "WORKSPACE_NOT_FOUND");
    }
    private Map<String,Object> post(UUID workspace, UUID id, boolean lock) {
        var rows = db.queryForList(SupportWorkspaceServiceSql.postById(lock), workspace, id);
        if (rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND, "POST_NOT_FOUND");
        return rows.get(0);
    }
    private int round(Map<String,Object> p) { return ((Number)p.get("roundNo")).intValue(); }
    private long revision(Map<String,Object> p) { return ((Number)p.get("scopeRevision")).longValue(); }
    private long version(Map<String,Object> p) { return ((Number)p.get("version")).longValue(); }
    private String encode(Object value) {
        try { return json.writeValueAsString(value); }
        catch (JsonProcessingException ex) { throw new IllegalStateException(ex); }
    }
    private void event(UUID post, UUID user, String kind, int round) {
        db.update(SupportWorkspaceServiceSql.Q5,
            UUID.randomUUID(), post, user, kind, round);
    }
    private void event(UUID post, UUID user, String kind, int round, String reason) {
        db.update(SupportWorkspaceServiceSql.Q6,
            UUID.randomUUID(), post, user, kind, round, reason);
    }
    private void notifyUser(UUID workspace, UUID recipient, String type, String key, UUID post, UUID task) {
        db.update(SupportWorkspaceServiceSql.Q7, UUID.randomUUID(), workspace, recipient, type, key + ":" + recipient,
            encode(Map.of("postId",post,"taskId",task)));
    }
    private boolean scopeMatches(Map<String,Object> p) {
        String snapshot = (String)p.get("scopeSnapshot");
        if (snapshot == null) return false;
        try {
            var scope = json.readTree(snapshot);
            return scope.path("title").asText().equals(p.get("title"))
                && scope.path("description").asText().equals(p.get("description"))
                && scope.path("expectedOutput").asText().equals(p.get("expectedOutput"))
                && Instant.parse(scope.path("startAt").asText()).equals(((Timestamp)p.get("startAt")).toInstant())
                && Instant.parse(scope.path("taskDeadlineAt").asText()).equals(((Timestamp)p.get("deadlineAt")).toInstant())
                && scope.path("difficulty").asText().equals(p.get("difficulty"))
                && new BigDecimal(scope.path("pointsPercent").asText()).compareTo((BigDecimal)p.get("pointsPercent")) == 0;
        } catch (Exception ex) { return false; }
    }
    private String scopeJson(Map<String,Object> p, Instant target) {
        var scope = new LinkedHashMap<String,Object>();
        scope.put("title",p.get("title")); scope.put("description",p.get("description"));
        scope.put("expectedOutput",p.get("expectedOutput"));
        scope.put("startAt",((Timestamp)p.get("startAt")).toInstant().toString());
        scope.put("taskDeadlineAt",((Timestamp)p.get("deadlineAt")).toInstant().toString());
        scope.put("effectiveDeadlineAt",target.toString());
        scope.put("difficulty",p.get("difficulty")); scope.put("pointsPercent",p.get("pointsPercent"));
        scope.put("taskVersion",p.get("taskVersion"));
        return encode(scope);
    }
    private void freshScope(Map<String,Object> p) {
        if (!scopeMatches(p)) throw fail(HttpStatus.CONFLICT, "SCOPE_CHANGED");
    }
    private UUID checkpoint(UUID workspace, Instant deadline) {
        var ids = db.queryForList(SupportWorkspaceServiceSql.Q8, UUID.class, workspace, Timestamp.from(deadline), Timestamp.from(deadline));
        if (ids.isEmpty()) throw fail(HttpStatus.CONFLICT, "CHECKPOINT_NOT_AVAILABLE");
        return ids.get(0);
    }
    private void requireFollowUpForClosedDeadline(UUID workspace, Map<String,Object> p) {
        Instant current=((Timestamp)p.get("deadlineAt")).toInstant();
        if (current.isAfter(Instant.now())) return;
        int closed=db.queryForObject(SupportWorkspaceServiceSql.Q9,Integer.class,workspace,Timestamp.from(current),Timestamp.from(current));
        if (closed>0) throw fail(HttpStatus.CONFLICT,"FOLLOW_UP_REQUIRED");
    }
    private void activeTask(Map<String,Object> p) {
        if (!"APPROVED".equals(p.get("planStatus")) || List.of("SUBMITTED","DONE").contains(p.get("workStatus")))
            throw fail(HttpStatus.CONFLICT, "TASK_NOT_PUBLISHABLE");
    }
    @Transactional public Map<String,Object> claimDemo(UUID postId,SupportClaimInput input,String key,Authentication auth) {
        if(input==null || input.expectedPostVersion()==null || input.expectedTaskVersion()==null || input.scopeRevision()==null)
            throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        UUID workspace=DemoTokenPolicy.WORKSPACE,user=actor(auth);
        db.queryForObject("SELECT CAST(pg_advisory_xact_lock(hashtextextended(?::text,0)) AS text)",String.class,workspace);
        return idempotency.run(workspace,user,"demo-claim:"+postId,key,input,200,()->{
            if(!"MEMBER".equals(role(workspace,user))) throw fail(HttpStatus.FORBIDDEN,"HELPER_INVALID");
            var p=post(workspace,postId,true);activeTask(p);pointReady(workspace,p);freshScope(p);
            if(!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"HANDOFF_CONFLICT");
            if(user.equals(p.get("assigneeId"))) throw fail(HttpStatus.FORBIDDEN,"HELPER_INVALID");
            if(version(p)!=input.expectedPostVersion() || ((Number)p.get("taskVersion")).longValue()!=input.expectedTaskVersion() || revision(p)!=input.scopeRevision())
                throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
            UUID task=(UUID)p.get("taskId");
            if(db.queryForObject(SupportWorkspaceServiceSql.Q34,Integer.class,task)>0 || db.queryForObject(SupportWorkspaceServiceSql.Q35,Integer.class,task)>0)
                throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
            Timestamp target=(Timestamp)(p.get("targetDeadlineAt")!=null?p.get("targetDeadlineAt"):p.get("deadlineAt"));
            if(!target.toInstant().isAfter(Instant.now())) throw fail(HttpStatus.CONFLICT,"NEXT_DEADLINE_REQUIRED");
            UUID cp=checkpoint(workspace,target.toInstant()),offer=UUID.randomUUID(),handoff=UUID.randomUUID();
            db.update("INSERT INTO support_offer(id,post_id,helper_user_id,status,scope_revision,round_no,scope_snapshot) VALUES(?,?,?,'SELECTED',?,?,CAST(? AS jsonb))",
                offer,postId,user,revision(p),round(p),p.get("scopeSnapshot"));
            db.update(SupportWorkspaceServiceSql.Q38,handoff,task,offer,p.get("assigneeId"),user,user,null,round(p),p.get("scopeSnapshot"),p.get("deadlineAt"),target,cp);
            db.update(SupportWorkspaceServiceSql.Q39,user,target,task);
            if(!target.equals(p.get("deadlineAt"))) db.update(SupportWorkspaceServiceSql.Q40,UUID.randomUUID(),task,p.get("deadlineAt"),target,user,handoff);
            db.update(SupportWorkspaceServiceSql.Q42,postId,round(p));db.update(SupportWorkspaceServiceSql.Q43,postId);
            event(postId,user,"HANDOFF",round(p));
            notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_HANDOFF","support-handoff:"+handoff,postId,task);
            var result=new LinkedHashMap<String,Object>();result.put("status","CLAIMED");result.put("taskId",task);
            result.put("currentAssigneeId",user);result.put("handoffId",handoff);result.put("award",null);return result;
        });
    }
    private void pointReady(UUID workspace, Map<String,Object> p) {
        if (((BigDecimal)p.get("pointsPercent")).signum() <= 0) throw fail(HttpStatus.CONFLICT, "POINT_BUDGET_NOT_READY");
        BigDecimal total = db.queryForObject(SupportWorkspaceServiceSql.Q10, BigDecimal.class, workspace);
        if (total.compareTo(BigDecimal.valueOf(100)) > 0) throw fail(HttpStatus.CONFLICT, "POINT_BUDGET_EXCEEDED");
    }
    @Transactional public Map<String,Object> refresh(UUID workspace,UUID postId,SupportWorkspaceRefreshInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);
        var p=post(workspace,postId,true);activeTask(p);pointReady(workspace,p);
        requireFollowUpForClosedDeadline(workspace,p);
        if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        if (version(p)!=input.expectedPostVersion() || ((Number)p.get("taskVersion")).longValue()!=input.expectedTaskVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if (input.publicDescription()==null || input.publicDescription().trim().length()<10) throw fail(HttpStatus.BAD_REQUEST,"PUBLIC_DESCRIPTION_REQUIRED");
        Instant target=input.effectiveDeadlineAt()==null?((Timestamp)p.get("deadlineAt")).toInstant():input.effectiveDeadlineAt().toInstant();
        if (!target.isAfter(Instant.now())) throw fail(HttpStatus.CONFLICT,"NEXT_DEADLINE_REQUIRED");
        checkpoint(workspace,target);
        String scope=scopeJson(p,target);long newRevision=revision(p)+1;
        db.update(SupportWorkspaceServiceSql.Q11,scope,Timestamp.from(target),input.publicDescription().trim(),postId);
        db.update(SupportWorkspaceServiceSql.Q12,postId,round(p));
        db.update(SupportWorkspaceServiceSql.Q13,postId,round(p));
        event(postId,user,"SCOPE_REFRESHED",round(p));
        return Map.of("postId",postId,"scopeRevision",newRevision,"version",version(p)+1,"status","OPEN");
    }
    @Transactional public Map<String,Object> offer(UUID workspace,UUID postId,SupportWorkspaceOfferInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);
        if (!"MEMBER".equals(role(workspace,user))) throw fail(HttpStatus.FORBIDDEN,"MEMBER_REQUIRED");
        var p=post(workspace,postId,true);activeTask(p);pointReady(workspace,p);
        if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        if (user.equals(p.get("assigneeId"))) throw fail(HttpStatus.CONFLICT,"OWN_TASK");
        if (version(p)!=input.expectedPostVersion() || revision(p)!=input.scopeRevision() || !input.confirmedScope()) throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        freshScope(p);
        var old=db.queryForList(SupportWorkspaceServiceSql.Q14,postId,round(p),user);
        UUID id;
        if (old.isEmpty()) {
            id=UUID.randomUUID();
            db.update(SupportWorkspaceServiceSql.Q15,id,postId,user,revision(p),round(p),p.get("scopeSnapshot"));
        } else if (List.of("WITHDRAWN","STALE").contains(old.get(0).get("status"))) {
            id=(UUID)old.get(0).get("id");
            db.update(SupportWorkspaceServiceSql.Q16,revision(p),p.get("scopeSnapshot"),id);
        } else throw fail(HttpStatus.CONFLICT,"OFFER_EXISTS");
        event(postId,user,"OFFER_SENT",round(p));
        UUID lead=db.queryForObject(SupportWorkspaceServiceSql.Q17,UUID.class,workspace);
        notifyUser(workspace,lead,"SUPPORT_OFFER","support-offer:"+id,postId,(UUID)p.get("taskId"));
        if(slackEvents!=null) slackEvents.publish(workspace,lead,"SUPPORT_HANDOFF","offer:"+id,
            "Đề nghị hỗ trợ công việc "+db.queryForObject("SELECT title FROM task WHERE id=?",String.class,p.get("taskId"))
            +" /support-workspace?workspaceId="+workspace+"&postId="+postId);
        long offerVersion=db.queryForObject(SupportWorkspaceServiceSql.Q18,Long.class,id);
        return Map.of("offerId",id,"status","PENDING","version",offerVersion);
    }
    @Transactional public Map<String,Object> withdraw(UUID workspace,UUID postId,UUID offerId,SupportWorkspaceVersionInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);role(workspace,user);var p=post(workspace,postId,true);
        int n=db.update(SupportWorkspaceServiceSql.Q19,offerId,postId,round(p),user,input.expectedVersion());
        if (n!=1) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        db.update(SupportWorkspaceServiceSql.Q20,postId,offerId);
        db.update(SupportWorkspaceServiceSql.Q21,offerId);
        event(postId,user,"WITHDRAWN",round(p));
        return Map.of("status","WITHDRAWN");
    }
    @Transactional public Map<String,Object> notSelect(UUID workspace,UUID postId,UUID offerId,SupportWorkspaceVersionInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        int n=db.update(SupportWorkspaceServiceSql.Q22,offerId,postId,round(p),input.expectedVersion());
        if (n!=1) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        db.update(SupportWorkspaceServiceSql.Q23,postId,offerId);
        db.update(SupportWorkspaceServiceSql.Q24,offerId);
        event(postId,user,"NOT_SELECTED",round(p));
        return Map.of("status","NOT_SELECTED");
    }
    @Transactional public Map<String,Object> propose(UUID workspace,UUID postId,SupportWorkspaceProposeInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        activeTask(p);freshScope(p);
        if (!"OPEN".equals(p.get("status")) || version(p)!=input.expectedPostVersion()) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        var offers=db.queryForList(SupportWorkspaceServiceSql.Q25,UUID.class,input.offerId(),postId,round(p),input.expectedOfferVersion(),revision(p));
        if(offers.isEmpty()) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        db.update(SupportWorkspaceServiceSql.Q26,postId,round(p));
        db.update(SupportWorkspaceServiceSql.Q27,input.offerId(),postId);
        event(postId,user,"HELPER_PROPOSED",round(p));
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_PROPOSAL","support-proposal:"+postId+":"+(version(p)+1),postId,(UUID)p.get("taskId"));
        return Map.of("postId",postId,"offerId",input.offerId(),"status","AWAITING_CONSENT","version",version(p)+1);
    }
    @Transactional public Map<String,Object> consent(UUID workspace,UUID postId,SupportWorkspaceConsentInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);role(workspace,user);var p=post(workspace,postId,true);
        if (!user.equals(p.get("assigneeId"))) throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if (version(p)!=input.expectedPostVersion() || revision(p)!=input.scopeRevision()) throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        Timestamp effective=(Timestamp)(p.get("targetDeadlineAt")!=null?p.get("targetDeadlineAt"):p.get("deadlineAt"));
        if (input.effectiveDeadlineAt()!=null && effective.toInstant().toEpochMilli()!=input.effectiveDeadlineAt().toInstant().toEpochMilli())
            throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        String kind=input.kind()==null?"HANDOFF":input.kind();
        if (!List.of("HANDOFF","REOPEN").contains(kind)) throw fail(HttpStatus.BAD_REQUEST,"INVALID_CONSENT_KIND");
        UUID helper=null;
        if (kind.equals("HANDOFF")) {
            if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
            freshScope(p);
            var helpers=db.queryForList(SupportWorkspaceServiceSql.Q28,UUID.class,input.offerId(),postId,round(p),revision(p));
            if (helpers.isEmpty()) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
            if (!input.offerId().equals(p.get("proposedOfferId"))) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PROPOSED");
            helper=helpers.get(0);
            db.update(SupportWorkspaceServiceSql.Q29,postId,round(p));
        } else {
            if (!"ASSIGNED".equals(p.get("status")) || List.of("SUBMITTED","DONE").contains(p.get("workStatus"))) throw fail(HttpStatus.CONFLICT,"REOPEN_NOT_ALLOWED");
            if (db.queryForObject(SupportWorkspaceServiceSql.Q30,Integer.class,p.get("taskId"))>0) throw fail(HttpStatus.CONFLICT,"POINTS_ALREADY_RECORDED");
        }
        UUID id=UUID.randomUUID();
        db.update(SupportWorkspaceServiceSql.Q31,id,postId,kind.equals("HANDOFF")?input.offerId():null,round(p),kind,user,helper,revision(p),effective);
        event(postId,user,"CONSENT_CONFIRMED",round(p));
        return Map.of("consentId",id,"kind",kind);
    }
    @Transactional public Map<String,Object> revoke(UUID workspace,UUID postId,UUID consentId,SupportWorkspaceVersionInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);role(workspace,user);var p=post(workspace,postId,true);
        if (version(p)!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if (db.queryForObject(SupportWorkspaceServiceSql.Q32,Integer.class,consentId)>0) throw fail(HttpStatus.CONFLICT,"HANDOFF_ALREADY_CONFIRMED");
        int n=db.update(SupportWorkspaceServiceSql.Q33,consentId,postId,round(p),user);
        if (n!=1) throw fail(HttpStatus.CONFLICT,"CONSENT_NOT_ACTIVE");
        event(postId,user,"CONSENT_REVOKED",round(p));
        return Map.of("status","REVOKED");
    }
    @Transactional public Map<String,Object> handoff(UUID workspace,UUID postId,SupportWorkspaceHandoffInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        activeTask(p);pointReady(workspace,p);freshScope(p);
        requireFollowUpForClosedDeadline(workspace,p);
        if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"HANDOFF_CONFLICT");
        if (version(p)!=input.expectedPostVersion() || ((Number)p.get("taskVersion")).longValue()!=input.expectedTaskVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if (input.scopeRevision()!=null && revision(p)!=input.scopeRevision()) throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        UUID task=(UUID)p.get("taskId");
        if (db.queryForObject(SupportWorkspaceServiceSql.Q34,Integer.class,task)>0) throw fail(HttpStatus.CONFLICT,"PENDING_PLAN_REVISION");
        if (db.queryForObject(SupportWorkspaceServiceSql.Q35,Integer.class,task)>0) throw fail(HttpStatus.CONFLICT,"POINTS_ALREADY_RECORDED");
        var offers=db.queryForList(SupportWorkspaceServiceSql.Q36,input.offerId(),postId,round(p));
        if (offers.isEmpty()) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        if (!input.offerId().equals(p.get("proposedOfferId"))) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PROPOSED");
        var offer=offers.get(0);UUID helper=(UUID)offer.get("helper_user_id");
        if (!"MEMBER".equals(role(workspace,helper)) || user.equals(helper) || helper.equals(p.get("assigneeId"))) throw fail(HttpStatus.CONFLICT,"HELPER_INVALID");
        if (((Number)offer.get("version")).longValue()!=input.expectedOfferVersion() || ((Number)offer.get("scope_revision")).longValue()!=revision(p)
             || !Objects.equals(offer.get("scopeSnapshot"),p.get("scopeSnapshot"))) throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        Timestamp target=(Timestamp)(p.get("targetDeadlineAt")!=null?p.get("targetDeadlineAt"):p.get("deadlineAt"));
        var consents=db.queryForList(SupportWorkspaceServiceSql.Q37,UUID.class,input.consentId(),postId,input.offerId(),round(p),p.get("assigneeId"),helper,revision(p),target);
        if (consents.isEmpty()) throw fail(HttpStatus.CONFLICT,"CONSENT_REQUIRED");
        if (!target.toInstant().isAfter(Instant.now())) throw fail(HttpStatus.CONFLICT,"NEXT_DEADLINE_REQUIRED");
        UUID checkpoint=checkpoint(workspace,target.toInstant());UUID handoff=UUID.randomUUID();
        db.update(SupportWorkspaceServiceSql.Q38,handoff,task,input.offerId(),p.get("assigneeId"),helper,user,input.consentId(),round(p),p.get("scopeSnapshot"),p.get("deadlineAt"),target,checkpoint);
        db.update(SupportWorkspaceServiceSql.Q39,helper,target,task);
        if (!target.equals(p.get("deadlineAt"))) {
            db.update(SupportWorkspaceServiceSql.Q40,UUID.randomUUID(),task,p.get("deadlineAt"),target,user,handoff);
        }
        db.update(SupportWorkspaceServiceSql.Q41,input.offerId());
        db.update(SupportWorkspaceServiceSql.Q42,postId,round(p));
        db.update(SupportWorkspaceServiceSql.Q43,postId);
        event(postId,user,"HANDOFF",round(p));
        notifyUser(workspace,helper,"SUPPORT_HANDOFF","support-handoff:"+handoff,postId,task);
        if(slackEvents!=null) slackEvents.publish(workspace,helper,"SUPPORT_HANDOFF","handoff:"+handoff,
            "Đã bàn giao công việc "+db.queryForObject("SELECT title FROM task WHERE id=?",String.class,task)
            +" /support-workspace?workspaceId="+workspace+"&postId="+postId);
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_HANDOFF","support-handoff:"+handoff,postId,task);
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("handoffId",handoff);result.put("taskId",task);result.put("currentAssigneeId",helper);
        result.put("checkpointId",checkpoint);result.put("deadlineAt",target);result.put("status","ASSIGNED");
        result.put("award",null);
        return result;
    }
    @Transactional public Map<String,Object> cancel(UUID workspace,UUID postId,SupportWorkspaceCancelInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        if (!"OPEN".equals(p.get("status")) || version(p)!=input.expectedPostVersion()) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        if (input.reason()==null || input.reason().isBlank()) throw fail(HttpStatus.BAD_REQUEST,"REASON_REQUIRED");
        var pendingHelpers=db.queryForList(SupportWorkspaceServiceSql.Q44,UUID.class,postId,round(p));
        db.update(SupportWorkspaceServiceSql.Q45,postId);
        db.update(SupportWorkspaceServiceSql.Q46,postId,round(p));
        db.update(SupportWorkspaceServiceSql.Q47,postId,round(p));
        event(postId,user,"CANCELLED",round(p),input.reason().trim());
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_CANCELLED","support-cancel:"+postId,postId,(UUID)p.get("taskId"));
        for (UUID helper:pendingHelpers)
            notifyUser(workspace,helper,"SUPPORT_CANCELLED","support-cancel:"+postId,postId,(UUID)p.get("taskId"));
        return Map.of("status","CANCELLED");
    }
    @Transactional public Map<String,Object> reopen(UUID workspace,UUID postId,SupportWorkspaceReopenInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        if (!"ASSIGNED".equals(p.get("status")) || List.of("SUBMITTED","DONE").contains(p.get("workStatus"))
             || version(p)!=input.expectedPostVersion()) throw fail(HttpStatus.CONFLICT,"REOPEN_NOT_ALLOWED");
        if (input.expectedTaskVersion()!=null && ((Number)p.get("taskVersion")).longValue()!=input.expectedTaskVersion())
            throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if (input.reason()==null || input.reason().isBlank()) throw fail(HttpStatus.BAD_REQUEST,"REASON_REQUIRED");
        if (db.queryForObject(SupportWorkspaceServiceSql.Q48,Integer.class,p.get("taskId"))>0) throw fail(HttpStatus.CONFLICT,"POINTS_ALREADY_RECORDED");
        var consent=db.queryForList(SupportWorkspaceServiceSql.Q49,UUID.class,input.consentId(),postId,round(p),p.get("assigneeId"));
        if (consent.isEmpty()) throw fail(HttpStatus.CONFLICT,"CONSENT_REQUIRED");
        db.update(SupportWorkspaceServiceSql.Q50,postId);
        event(postId,user,"REOPENED",round(p)+1,input.reason().trim());
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_REOPENED","support-reopen:"+postId+":"+(round(p)+1),postId,(UUID)p.get("taskId"));
        if (!p.get("originalAssigneeId").equals(p.get("assigneeId")))
            notifyUser(workspace,(UUID)p.get("originalAssigneeId"),"SUPPORT_REOPENED","support-reopen:"+postId+":"+(round(p)+1),postId,(UUID)p.get("taskId"));
        return Map.of("status","OPEN","roundNo",round(p)+1,"scopeRevision",revision(p)+1);
    }


    public Map<String,Object> list(UUID workspaceId, int page,
        int size, String status,
        String difficulty,UUID taskId, Authentication auth) {
        role(workspaceId, actor(auth));
        if (page < 0 || size < 1 || size > 100) throw fail(HttpStatus.BAD_REQUEST, "INVALID_PAGE");
        var filters = new ArrayList<Object>(); filters.add(workspaceId);
        if (status != null) filters.add(status); if (difficulty != null) filters.add(difficulty);
        if (taskId != null) filters.add(taskId);
        var args = new ArrayList<Object>(); args.add(actor(auth)); args.addAll(filters);
        args.add(size); args.add(page * size);
        var rows = db.queryForList(SupportWorkspaceServiceSql.postList(status!=null,difficulty!=null,taskId!=null), args.toArray());
        for (var row:rows) {
            Object effectiveDeadline=row.get("deadlineAt");
            row.put("deadlineAt",row.get("taskDeadlineAt"));
            row.put("staleScope",!scopeMatches(row));
            row.put("deadlineAt",effectiveDeadline);
            for (String internal:List.of("scopeSnapshot","description","expectedOutput","startAt","taskDeadlineAt")) row.remove(internal);
        }
        int total = db.queryForObject(SupportWorkspaceServiceSql.postCount(status!=null,difficulty!=null,taskId!=null), Integer.class, filters.toArray());
        return Map.of("items",rows,"total",total,"page",page,"size",size);
    }
    public Map<String,Object> detail(UUID workspaceId, UUID postId, Authentication auth) {
        UUID viewerId=actor(auth);String viewerRole=role(workspaceId,viewerId);
        var p = new LinkedHashMap<>(post(workspaceId,postId,false));
        boolean stale=!scopeMatches(p);
        p.remove("scopeSnapshot"); p.put("staleScope",stale);
        if (!"LEAD".equals(viewerRole) && !viewerId.equals(p.get("assigneeId"))) p.remove("proposedOfferId");
        if (actor(auth).equals(p.get("assigneeId")) && p.get("proposedOfferId")!=null) {
            var proposal=db.queryForList(SupportWorkspaceServiceSql.Q58,p.get("proposedOfferId"),postId,round(p));
            p.put("proposedOffer",proposal.isEmpty()?null:proposal.get(0));
        }
        var own = db.queryForList(SupportWorkspaceServiceSql.Q59,postId,round(p),viewerId);
        p.put("ownOffer",own.isEmpty()?null:own.get(0));
        boolean open="OPEN".equals(p.get("status"));
        boolean active="APPROVED".equals(p.get("planStatus")) && !List.of("SUBMITTED","DONE").contains(p.get("workStatus"));
        String ownStatus=own.isEmpty()?null:(String)own.get(0).get("status");
        p.put("allowedActions",Map.of(
            "offer",viewerRole.equals("MEMBER") && !viewerId.equals(p.get("assigneeId")) && open && active && !stale
                && (ownStatus==null || List.of("WITHDRAWN","STALE").contains(ownStatus)),
            "withdraw",viewerRole.equals("MEMBER") && "PENDING".equals(ownStatus) && open,
            "refresh",viewerRole.equals("LEAD") && open && active,
            "cancel",viewerRole.equals("LEAD") && open,
            "consent",viewerId.equals(p.get("assigneeId")) && open && active && !stale && p.get("proposedOfferId")!=null,
            "reopen",viewerRole.equals("LEAD") && "ASSIGNED".equals(p.get("status")) && active
        ));
        if ("LEAD".equals(viewerRole) || viewerId.equals(p.get("assigneeId"))) {
            var reopenConsents=db.queryForList(SupportWorkspaceServiceSql.Q60,UUID.class,postId,round(p),p.get("assigneeId"));
            p.put("reopenConsentId",reopenConsents.isEmpty()?null:reopenConsents.get(0));
        }
        return p;
    }
    public Map<String,Object> offers(UUID workspaceId, UUID postId,
        int page, int size, Authentication auth) {
        String viewer = role(workspaceId,actor(auth)); var p=post(workspaceId,postId,false);
        if (!viewer.equals("LEAD")) throw fail(HttpStatus.FORBIDDEN,"OFFERS_FORBIDDEN");
        if (page<0 || size<1 || size>100) throw fail(HttpStatus.BAD_REQUEST,"INVALID_PAGE");
        var items=db.queryForList(SupportWorkspaceServiceSql.Q61,postId,round(p),size,page*size);
        int total=db.queryForObject(SupportWorkspaceServiceSql.Q62,Integer.class,postId,round(p));
        return Map.of("items",items,"total",total,"page",page,"size",size);
    }
    public Map<String,Object> handoffs(UUID workspaceId,UUID taskId,Authentication auth) {
        UUID user=actor(auth);String viewer=role(workspaceId,user);
        var rows=db.queryForList(SupportWorkspaceServiceSql.Q63,UUID.class,taskId,workspaceId);
        if (rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        if (!viewer.equals("LEAD") && !user.equals(rows.get(0)) && db.queryForObject(SupportWorkspaceServiceSql.Q64,Integer.class,taskId,user,user)==0)
            throw fail(HttpStatus.FORBIDDEN,"HANDOFF_HISTORY_FORBIDDEN");
        var items=db.queryForList(SupportWorkspaceServiceSql.Q65,taskId);
        return Map.of("items",items,"total",items.size(),"page",0,"size",items.size());
    }

    public Map<String,Object> contributions(UUID workspaceId,Authentication auth) {
        UUID user=actor(auth);role(workspaceId,user);var result=new LinkedHashMap<String,Object>();
        var baseline=db.queryForList(SupportWorkspaceServiceSql.Q66,workspaceId,user);
        result.put("baseline",baseline.isEmpty()?null:baseline.get(0));
        BigDecimal confirmed=db.queryForObject(SupportWorkspaceServiceSql.Q67,BigDecimal.class,workspaceId,user);
        BigDecimal potential=db.queryForObject(SupportWorkspaceServiceSql.Q68,BigDecimal.class,workspaceId,user);
        BigDecimal allocated=db.queryForObject(SupportWorkspaceServiceSql.Q69,BigDecimal.class,workspaceId);
        BigDecimal confirmedBudget=db.queryForObject(SupportWorkspaceServiceSql.Q70,BigDecimal.class,workspaceId);
        result.put("confirmedPoints",confirmed);result.put("potentialRemaining",potential);result.put("pendingPoints",potential);
        result.put("allocatedBudget",allocated);result.put("unallocatedBudget",BigDecimal.valueOf(100).subtract(allocated));
        result.put("confirmedBudget",confirmedBudget);result.put("recognitionScope",DemoTokenPolicy.WORKSPACE.equals(workspaceId)?"ALL_APPROVED_LEDGER":"SUPPORT_LEDGER_ONLY");
        return result;
    }
    public Map<String,Object> history(UUID workspaceId,int page,
        int size,String direction,
        String query,Authentication auth) {
        UUID user=actor(auth);role(workspaceId,user);
        if (page<0 || size<1 || size>100) throw fail(HttpStatus.BAD_REQUEST,"INVALID_PAGE");
        boolean demo=DemoTokenPolicy.WORKSPACE.equals(workspaceId);
        if (direction!=null && !List.of("RECEIVED","TRANSFERRED","AWARDED","PENDING").contains(direction)) throw fail(HttpStatus.BAD_REQUEST,"INVALID_DIRECTION");
        if (query!=null && query.length()>100) throw fail(HttpStatus.BAD_REQUEST,"INVALID_QUERY");
        var args=new ArrayList<Object>(List.of(user,workspaceId,user,user,workspaceId,user));
        if(demo) { args.add(workspaceId);args.add(user); }
        if (direction!=null) args.add(direction);
        if (query!=null && !query.isBlank()) args.add("%"+query.trim()+"%");
        int total=db.queryForObject(demo?SupportWorkspaceServiceSql.demoHistoryCount(direction!=null,query!=null&&!query.isBlank()):SupportWorkspaceServiceSql.historyCount(direction!=null,query!=null&&!query.isBlank()),Integer.class,args.toArray());
        args.add(size);args.add(page*size);
        var items=db.queryForList(demo?SupportWorkspaceServiceSql.demoHistory(direction!=null,query!=null&&!query.isBlank())+SupportWorkspaceServiceSql.Q77:SupportWorkspaceServiceSql.historyPage(direction!=null,query!=null&&!query.isBlank()),args.toArray());
        return Map.of("items",items,"total",total,"page",page,"size",size);
    }
}
