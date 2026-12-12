package com.hanare;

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
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class Phase3Controller {
    private final Phase2JpaRepository db;
    private final Phase2IdempotencyService idempotency;
    private final ObjectMapper json;
    Phase3Controller(Phase2JpaRepository db, Phase2IdempotencyService idempotency, ObjectMapper json) {
        this.db = db; this.idempotency = idempotency; this.json = json;
    }

    record OfferInput(long scopeRevision, long expectedPostVersion, boolean confirmedScope) {}
    record VersionInput(long expectedVersion) {}
    record RefreshInput(long expectedPostVersion, long expectedTaskVersion, String publicDescription, OffsetDateTime effectiveDeadlineAt) {}
    record ConsentInput(String kind, UUID offerId, long scopeRevision, long expectedPostVersion, OffsetDateTime effectiveDeadlineAt) {
        ConsentInput(String kind, UUID offerId, long scopeRevision, long expectedPostVersion) {
            this(kind,offerId,scopeRevision,expectedPostVersion,null);
        }
    }
    record HandoffInput(UUID offerId, UUID consentId, long expectedTaskVersion, long expectedPostVersion,
        long expectedOfferVersion, Long scopeRevision) {
        HandoffInput(UUID offerId, UUID consentId, long expectedTaskVersion, long expectedPostVersion,long expectedOfferVersion) {
            this(offerId,consentId,expectedTaskVersion,expectedPostVersion,expectedOfferVersion,null);
        }
    }
    record ReopenInput(UUID consentId, long expectedPostVersion, String reason, Long expectedTaskVersion) {
        ReopenInput(UUID consentId,long expectedPostVersion,String reason) { this(consentId,expectedPostVersion,reason,null); }
    }
    record CancelInput(long expectedPostVersion, String reason) {}

    private ResponseStatusException fail(HttpStatus status, String code) { return new ResponseStatusException(status, code); }
    private UUID actor(Authentication auth) { return (UUID) auth.getPrincipal(); }
    private String role(UUID workspace, UUID user) {
        var roles = db.queryForList("SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?", String.class, workspace, user);
        if (roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND, "WORKSPACE_NOT_FOUND");
        return roles.get(0);
    }
    private void lead(UUID workspace, UUID user) {
        if (!"LEAD".equals(role(workspace, user))) throw fail(HttpStatus.FORBIDDEN, "LEAD_REQUIRED");
    }
    private void workspaceLock(UUID workspace) {
        if (db.queryForList("SELECT id FROM workspace WHERE id=? FOR UPDATE", UUID.class, workspace).isEmpty())
            throw fail(HttpStatus.NOT_FOUND, "WORKSPACE_NOT_FOUND");
    }
    private Map<String,Object> post(UUID workspace, UUID id, boolean lock) {
        var rows = db.queryForList("""
            SELECT p.id,p.task_id AS "taskId",p.status,p.public_description AS "publicDescription",
              p.scope_revision AS "scopeRevision",p.version,p.round_no AS "roundNo",
              p.legacy_incomplete AS "legacyIncomplete",p.target_deadline_at AS "targetDeadlineAt",
              t.title,t.description,t.expected_output AS "expectedOutput",t.start_at AS "startAt",
              t.difficulty,t.points_percent AS "pointsPercent",t.current_deadline_at AS "deadlineAt",
              t.original_assignee_user_id AS "originalAssigneeId",original_user.display_name AS "originalAssigneeName",
              t.current_assignee_user_id AS "assigneeId",assignee_user.display_name AS "assigneeName",
              t.work_status AS "workStatus",t.plan_status AS "planStatus",t.version AS "taskVersion",
              p.scope_snapshot::text AS "scopeSnapshot",p.proposed_offer_id AS "proposedOfferId"
            FROM support_post p JOIN task t ON t.id=p.task_id
            JOIN users original_user ON original_user.id=t.original_assignee_user_id
            JOIN users assignee_user ON assignee_user.id=t.current_assignee_user_id
            WHERE p.workspace_id=? AND p.id=?
            """ + (lock ? " FOR UPDATE OF t,p" : ""), workspace, id);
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
        db.update("INSERT INTO support_event(id,post_id,actor_id,kind,round_no) VALUES(?,?,?,?,?)",
            UUID.randomUUID(), post, user, kind, round);
    }
    private void event(UUID post, UUID user, String kind, int round, String reason) {
        db.update("INSERT INTO support_event(id,post_id,actor_id,kind,round_no,reason) VALUES(?,?,?,?,?,?)",
            UUID.randomUUID(), post, user, kind, round, reason);
    }
    private void notifyUser(UUID workspace, UUID recipient, String type, String key, UUID post, UUID task) {
        db.update("""
            INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json)
            VALUES(?,?,?,?,?,CAST(? AS jsonb)) ON CONFLICT(dedupe_key) DO NOTHING
            """, UUID.randomUUID(), workspace, recipient, type, key + ":" + recipient,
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
        var ids = db.queryForList("""
            SELECT id FROM checkpoint WHERE workspace_id=? AND status='OPEN'
              AND opens_at<? AND closes_at>=? LIMIT 1
            """, UUID.class, workspace, Timestamp.from(deadline), Timestamp.from(deadline));
        if (ids.isEmpty()) throw fail(HttpStatus.CONFLICT, "CHECKPOINT_NOT_AVAILABLE");
        return ids.get(0);
    }
    private void requireFollowUpForClosedDeadline(UUID workspace, Map<String,Object> p) {
        Instant current=((Timestamp)p.get("deadlineAt")).toInstant();
        if (current.isAfter(Instant.now())) return;
        int closed=db.queryForObject("""
            SELECT count(*) FROM checkpoint WHERE workspace_id=? AND status='CLOSED'
              AND opens_at<? AND closes_at>=?
            """,Integer.class,workspace,Timestamp.from(current),Timestamp.from(current));
        if (closed>0) throw fail(HttpStatus.CONFLICT,"FOLLOW_UP_REQUIRED");
    }
    private void activeTask(Map<String,Object> p) {
        if (!"APPROVED".equals(p.get("planStatus")) || List.of("SUBMITTED","DONE").contains(p.get("workStatus")))
            throw fail(HttpStatus.CONFLICT, "TASK_NOT_PUBLISHABLE");
    }
    private void pointReady(UUID workspace, Map<String,Object> p) {
        if (((BigDecimal)p.get("pointsPercent")).signum() <= 0) throw fail(HttpStatus.CONFLICT, "POINT_BUDGET_NOT_READY");
        BigDecimal total = db.queryForObject("SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=?", BigDecimal.class, workspace);
        if (total.compareTo(BigDecimal.valueOf(100)) > 0) throw fail(HttpStatus.CONFLICT, "POINT_BUDGET_EXCEEDED");
    }

    @GetMapping("/support-posts")
    public Map<String,Object> list(@PathVariable UUID workspaceId, @RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size, @RequestParam(required=false) String status,
        @RequestParam(required=false) String difficulty,@RequestParam(required=false) UUID taskId, Authentication auth) {
        role(workspaceId, actor(auth));
        if (page < 0 || size < 1 || size > 100) throw fail(HttpStatus.BAD_REQUEST, "INVALID_PAGE");
        String where = " WHERE p.workspace_id=?" + (status == null ? "" : " AND p.status=?")
            + (difficulty == null ? "" : " AND t.difficulty=?") + (taskId == null ? "" : " AND p.task_id=?");
        var filters = new ArrayList<Object>(); filters.add(workspaceId);
        if (status != null) filters.add(status); if (difficulty != null) filters.add(difficulty);
        if (taskId != null) filters.add(taskId);
        var args = new ArrayList<Object>(); args.add(actor(auth)); args.addAll(filters);
        args.add(size); args.add(page * size);
        var rows = db.queryForList("""
            SELECT p.id,p.task_id AS "taskId",p.status,p.version,p.scope_revision AS "scopeRevision",
              t.title,t.difficulty,COALESCE(p.target_deadline_at,t.current_deadline_at) AS "deadlineAt",
              t.points_percent AS "pointsPercent",own.status AS "ownOfferStatus",
              p.scope_snapshot::text AS "scopeSnapshot",t.description,
              t.expected_output AS "expectedOutput",t.start_at AS "startAt",
              t.current_deadline_at AS "taskDeadlineAt"
            FROM support_post p JOIN task t ON t.id=p.task_id
            LEFT JOIN support_offer own ON own.post_id=p.id AND own.round_no=p.round_no AND own.helper_user_id=?
            """ + where + " ORDER BY CASE p.status WHEN 'OPEN' THEN 0 WHEN 'ASSIGNED' THEN 1 ELSE 2 END,p.created_at DESC,p.id LIMIT ? OFFSET ?", args.toArray());
        for (var row:rows) {
            Object effectiveDeadline=row.get("deadlineAt");
            row.put("deadlineAt",row.get("taskDeadlineAt"));
            row.put("staleScope",!scopeMatches(row));
            row.put("deadlineAt",effectiveDeadline);
            for (String internal:List.of("scopeSnapshot","description","expectedOutput","startAt","taskDeadlineAt")) row.remove(internal);
        }
        int total = db.queryForObject("SELECT count(*) FROM support_post p JOIN task t ON t.id=p.task_id" + where, Integer.class, filters.toArray());
        return Map.of("items",rows,"total",total,"page",page,"size",size);
    }
    @GetMapping("/support-posts/{postId}")
    public Map<String,Object> detail(@PathVariable UUID workspaceId, @PathVariable UUID postId, Authentication auth) {
        UUID viewerId=actor(auth);String viewerRole=role(workspaceId,viewerId);
        var p = new LinkedHashMap<>(post(workspaceId,postId,false));
        boolean stale=!scopeMatches(p);
        p.remove("scopeSnapshot"); p.put("staleScope",stale);
        if (!"LEAD".equals(viewerRole) && !viewerId.equals(p.get("assigneeId"))) p.remove("proposedOfferId");
        if (actor(auth).equals(p.get("assigneeId")) && p.get("proposedOfferId")!=null) {
            var proposal=db.queryForList("""
                SELECT o.id,o.helper_user_id AS "helperId",u.display_name AS "helperName",o.status,
                  o.scope_revision AS "scopeRevision",o.version,
                  (SELECT c.id FROM support_consent c WHERE c.offer_id=o.id AND c.revoked_at IS NULL
                   ORDER BY c.confirmed_at DESC LIMIT 1) AS "consentId"
                FROM support_offer o JOIN users u ON u.id=o.helper_user_id
                WHERE o.id=? AND o.post_id=? AND o.round_no=?
                """,p.get("proposedOfferId"),postId,round(p));
            p.put("proposedOffer",proposal.isEmpty()?null:proposal.get(0));
        }
        var own = db.queryForList("""
            SELECT id,status,scope_revision AS "scopeRevision",version FROM support_offer
            WHERE post_id=? AND round_no=? AND helper_user_id=?
            """,postId,round(p),viewerId);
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
            var reopenConsents=db.queryForList("""
                SELECT id FROM support_consent WHERE post_id=? AND round_no=? AND kind='REOPEN'
                  AND from_user_id=? AND revoked_at IS NULL ORDER BY confirmed_at DESC LIMIT 1
                """,UUID.class,postId,round(p),p.get("assigneeId"));
            p.put("reopenConsentId",reopenConsents.isEmpty()?null:reopenConsents.get(0));
        }
        return p;
    }
    @GetMapping("/support-posts/{postId}/offers")
    public Map<String,Object> offers(@PathVariable UUID workspaceId, @PathVariable UUID postId,
        @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size, Authentication auth) {
        String viewer = role(workspaceId,actor(auth)); var p=post(workspaceId,postId,false);
        if (!viewer.equals("LEAD")) throw fail(HttpStatus.FORBIDDEN,"OFFERS_FORBIDDEN");
        if (page<0 || size<1 || size>100) throw fail(HttpStatus.BAD_REQUEST,"INVALID_PAGE");
        var items=db.queryForList("""
            SELECT o.id,o.helper_user_id AS "helperId",u.display_name AS "helperName",o.status,
              o.scope_revision AS "scopeRevision",o.version,
              (SELECT c.id FROM support_consent c WHERE c.offer_id=o.id AND c.revoked_at IS NULL
               ORDER BY c.confirmed_at DESC LIMIT 1) AS "consentId"
            FROM support_offer o JOIN users u ON u.id=o.helper_user_id
            WHERE o.post_id=? AND o.round_no=? ORDER BY o.created_at,o.id LIMIT ? OFFSET ?
            """,postId,round(p),size,page*size);
        int total=db.queryForObject("SELECT count(*) FROM support_offer WHERE post_id=? AND round_no=?",Integer.class,postId,round(p));
        return Map.of("items",items,"total",total,"page",page,"size",size);
    }
    @GetMapping("/tasks/{taskId}/handoffs")
    public Map<String,Object> handoffs(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) {
        UUID user=actor(auth);String viewer=role(workspaceId,user);
        var rows=db.queryForList("SELECT original_assignee_user_id FROM task WHERE id=? AND workspace_id=?",UUID.class,taskId,workspaceId);
        if (rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        if (!viewer.equals("LEAD") && !user.equals(rows.get(0)) && db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=? AND (from_user_id=? OR to_user_id=?)",Integer.class,taskId,user,user)==0)
            throw fail(HttpStatus.FORBIDDEN,"HANDOFF_HISTORY_FORBIDDEN");
        var items=db.queryForList("""
            SELECT h.id,h.from_user_id AS "fromUserId",from_user.display_name AS "fromUserName",
              h.to_user_id AS "toUserId",to_user.display_name AS "toUserName",
              h.confirmed_by AS "confirmedBy",
              h.confirmed_at AS "confirmedAt",h.previous_deadline_at AS "previousDeadlineAt",
              h.effective_deadline_at AS "effectiveDeadlineAt",h.round_no AS "roundNo",h.legacy_incomplete AS "legacyIncomplete"
            FROM task_handoff h JOIN users from_user ON from_user.id=h.from_user_id
              JOIN users to_user ON to_user.id=h.to_user_id
            WHERE h.task_id=? ORDER BY h.confirmed_at,h.id
            """,taskId);
        return Map.of("items",items,"total",items.size(),"page",0,"size",items.size());
    }

    @PostMapping("/support-posts/{postId}/refresh-scope")
    public Map<String,Object> refreshHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody RefreshInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-refresh:"+postId,key,input,200,()->refresh(workspaceId,postId,input,auth));
    }
    @Transactional public Map<String,Object> refresh(UUID workspace,UUID postId,RefreshInput input,Authentication auth) {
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
        db.update("""
            UPDATE support_post SET scope_snapshot=CAST(? AS jsonb),target_deadline_at=?,public_description=?,
              scope_revision=scope_revision+1,version=version+1,legacy_incomplete=false,proposed_offer_id=NULL WHERE id=?
            """,scope,Timestamp.from(target),input.publicDescription().trim(),postId);
        db.update("UPDATE support_offer SET status='STALE',version=version+1 WHERE post_id=? AND round_no=? AND status='PENDING'",postId,round(p));
        db.update("UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND revoked_at IS NULL",postId,round(p));
        event(postId,user,"SCOPE_REFRESHED",round(p));
        return Map.of("postId",postId,"scopeRevision",newRevision,"version",version(p)+1,"status","OPEN");
    }
    @PostMapping("/support-posts/{postId}/offers") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> offerHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody OfferInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-offer:"+postId,key,input,201,()->offer(workspaceId,postId,input,auth));
    }
    @Transactional public Map<String,Object> offer(UUID workspace,UUID postId,OfferInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);
        if (!"MEMBER".equals(role(workspace,user))) throw fail(HttpStatus.FORBIDDEN,"MEMBER_REQUIRED");
        var p=post(workspace,postId,true);activeTask(p);pointReady(workspace,p);
        if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        if (user.equals(p.get("assigneeId"))) throw fail(HttpStatus.CONFLICT,"OWN_TASK");
        if (version(p)!=input.expectedPostVersion() || revision(p)!=input.scopeRevision() || !input.confirmedScope()) throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        freshScope(p);
        var old=db.queryForList("SELECT id,status FROM support_offer WHERE post_id=? AND round_no=? AND helper_user_id=? FOR UPDATE",postId,round(p),user);
        UUID id;
        if (old.isEmpty()) {
            id=UUID.randomUUID();
            db.update("""
                INSERT INTO support_offer(id,post_id,helper_user_id,status,scope_revision,round_no,scope_snapshot)
                VALUES(?,?,?,'PENDING',?,?,CAST(? AS jsonb))
                """,id,postId,user,revision(p),round(p),p.get("scopeSnapshot"));
        } else if (List.of("WITHDRAWN","STALE").contains(old.get(0).get("status"))) {
            id=(UUID)old.get(0).get("id");
            db.update("""
                UPDATE support_offer SET status='PENDING',scope_revision=?,scope_snapshot=CAST(? AS jsonb),
                  version=version+1,updated_at=now() WHERE id=?
                """,revision(p),p.get("scopeSnapshot"),id);
        } else throw fail(HttpStatus.CONFLICT,"OFFER_EXISTS");
        event(postId,user,"OFFER_SENT",round(p));
        UUID lead=db.queryForObject("SELECT tl_user_id FROM workspace WHERE id=?",UUID.class,workspace);
        notifyUser(workspace,lead,"SUPPORT_OFFER","support-offer:"+id,postId,(UUID)p.get("taskId"));
        long offerVersion=db.queryForObject("SELECT version FROM support_offer WHERE id=?",Long.class,id);
        return Map.of("offerId",id,"status","PENDING","version",offerVersion);
    }
    @PostMapping("/support-posts/{postId}/offers/{offerId}/withdraw")
    public Map<String,Object> withdrawHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID offerId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody VersionInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-withdraw:"+offerId,key,input,200,()->withdraw(workspaceId,postId,offerId,input,auth));
    }
    @Transactional public Map<String,Object> withdraw(UUID workspace,UUID postId,UUID offerId,VersionInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);role(workspace,user);var p=post(workspace,postId,true);
        int n=db.update("""
            UPDATE support_offer SET status='WITHDRAWN',version=version+1,updated_at=now()
            WHERE id=? AND post_id=? AND round_no=? AND helper_user_id=? AND status='PENDING' AND version=?
            """,offerId,postId,round(p),user,input.expectedVersion());
        if (n!=1) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        db.update("UPDATE support_post SET proposed_offer_id=NULL,version=version+1 WHERE id=? AND proposed_offer_id=?",postId,offerId);
        db.update("UPDATE support_consent SET revoked_at=now() WHERE offer_id=? AND revoked_at IS NULL",offerId);
        event(postId,user,"WITHDRAWN",round(p));
        return Map.of("status","WITHDRAWN");
    }
    @PostMapping("/support-posts/{postId}/offers/{offerId}/not-select")
    public Map<String,Object> notSelectHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID offerId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody VersionInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-not-select:"+offerId,key,input,200,()->notSelect(workspaceId,postId,offerId,input,auth));
    }
    @Transactional public Map<String,Object> notSelect(UUID workspace,UUID postId,UUID offerId,VersionInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        int n=db.update("""
            UPDATE support_offer SET status='NOT_SELECTED',version=version+1,updated_at=now()
            WHERE id=? AND post_id=? AND round_no=? AND status='PENDING' AND version=?
            """,offerId,postId,round(p),input.expectedVersion());
        if (n!=1) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        db.update("UPDATE support_post SET proposed_offer_id=NULL,version=version+1 WHERE id=? AND proposed_offer_id=?",postId,offerId);
        db.update("UPDATE support_consent SET revoked_at=now() WHERE offer_id=? AND revoked_at IS NULL",offerId);
        event(postId,user,"NOT_SELECTED",round(p));
        return Map.of("status","NOT_SELECTED");
    }
    record ProposeInput(UUID offerId,long expectedPostVersion,long expectedOfferVersion) {}
    @PostMapping("/support-posts/{postId}/propose")
    public Map<String,Object> proposeHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody ProposeInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-propose:"+postId,key,input,200,()->propose(workspaceId,postId,input,auth));
    }
    @Transactional public Map<String,Object> propose(UUID workspace,UUID postId,ProposeInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        activeTask(p);freshScope(p);
        if (!"OPEN".equals(p.get("status")) || version(p)!=input.expectedPostVersion()) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        var offers=db.queryForList("""
            SELECT helper_user_id FROM support_offer WHERE id=? AND post_id=? AND round_no=?
              AND status='PENDING' AND version=? AND scope_revision=?
            """,UUID.class,input.offerId(),postId,round(p),input.expectedOfferVersion(),revision(p));
        if(offers.isEmpty()) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        db.update("UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND kind='HANDOFF' AND revoked_at IS NULL",postId,round(p));
        db.update("UPDATE support_post SET proposed_offer_id=?,version=version+1 WHERE id=?",input.offerId(),postId);
        event(postId,user,"HELPER_PROPOSED",round(p));
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_PROPOSAL","support-proposal:"+postId+":"+(version(p)+1),postId,(UUID)p.get("taskId"));
        return Map.of("postId",postId,"offerId",input.offerId(),"status","AWAITING_CONSENT","version",version(p)+1);
    }
    @PostMapping("/support-posts/{postId}/consents") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> consentHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody ConsentInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-consent:"+postId,key,input,201,()->consent(workspaceId,postId,input,auth));
    }
    @Transactional public Map<String,Object> consent(UUID workspace,UUID postId,ConsentInput input,Authentication auth) {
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
            var helpers=db.queryForList("""
                SELECT helper_user_id FROM support_offer WHERE id=? AND post_id=? AND status='PENDING'
                  AND round_no=? AND scope_revision=?
                """,UUID.class,input.offerId(),postId,round(p),revision(p));
            if (helpers.isEmpty()) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
            if (!input.offerId().equals(p.get("proposedOfferId"))) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PROPOSED");
            helper=helpers.get(0);
            db.update("UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND kind='HANDOFF' AND revoked_at IS NULL",postId,round(p));
        } else {
            if (!"ASSIGNED".equals(p.get("status")) || List.of("SUBMITTED","DONE").contains(p.get("workStatus"))) throw fail(HttpStatus.CONFLICT,"REOPEN_NOT_ALLOWED");
            if (db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,p.get("taskId"))>0) throw fail(HttpStatus.CONFLICT,"POINTS_ALREADY_RECORDED");
        }
        UUID id=UUID.randomUUID();
        db.update("""
            INSERT INTO support_consent(id,post_id,offer_id,round_no,kind,from_user_id,to_user_id,scope_revision,deadline_at)
            VALUES(?,?,?,?,?,?,?,?,?)
            """,id,postId,kind.equals("HANDOFF")?input.offerId():null,round(p),kind,user,helper,revision(p),effective);
        event(postId,user,"CONSENT_CONFIRMED",round(p));
        return Map.of("consentId",id,"kind",kind);
    }
    @PostMapping("/support-posts/{postId}/consents/{consentId}/revoke")
    public Map<String,Object> revokeHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID consentId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody VersionInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-consent-revoke:"+consentId,key,input,200,()->revoke(workspaceId,postId,consentId,input,auth));
    }
    @Transactional public Map<String,Object> revoke(UUID workspace,UUID postId,UUID consentId,VersionInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);role(workspace,user);var p=post(workspace,postId,true);
        if (version(p)!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if (db.queryForObject("SELECT count(*) FROM task_handoff WHERE consent_id=?",Integer.class,consentId)>0) throw fail(HttpStatus.CONFLICT,"HANDOFF_ALREADY_CONFIRMED");
        int n=db.update("UPDATE support_consent SET revoked_at=now() WHERE id=? AND post_id=? AND round_no=? AND from_user_id=? AND revoked_at IS NULL",consentId,postId,round(p),user);
        if (n!=1) throw fail(HttpStatus.CONFLICT,"CONSENT_NOT_ACTIVE");
        event(postId,user,"CONSENT_REVOKED",round(p));
        return Map.of("status","REVOKED");
    }
    @PostMapping("/support-posts/{postId}/handoffs")
    public Map<String,Object> handoffHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody HandoffInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-handoff:"+postId,key,input,200,()->handoff(workspaceId,postId,input,auth));
    }
    @Transactional public Map<String,Object> handoff(UUID workspace,UUID postId,HandoffInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        activeTask(p);pointReady(workspace,p);freshScope(p);
        requireFollowUpForClosedDeadline(workspace,p);
        if (!"OPEN".equals(p.get("status"))) throw fail(HttpStatus.CONFLICT,"HANDOFF_CONFLICT");
        if (version(p)!=input.expectedPostVersion() || ((Number)p.get("taskVersion")).longValue()!=input.expectedTaskVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if (input.scopeRevision()!=null && revision(p)!=input.scopeRevision()) throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        UUID task=(UUID)p.get("taskId");
        if (db.queryForObject("SELECT count(*) FROM task_plan_revision WHERE task_id=? AND status='PENDING_APPROVAL'",Integer.class,task)>0) throw fail(HttpStatus.CONFLICT,"PENDING_PLAN_REVISION");
        if (db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,task)>0) throw fail(HttpStatus.CONFLICT,"POINTS_ALREADY_RECORDED");
        var offers=db.queryForList("""
            SELECT helper_user_id,scope_revision,version,scope_snapshot::text AS "scopeSnapshot"
            FROM support_offer WHERE id=? AND post_id=? AND round_no=? AND status='PENDING' FOR UPDATE
            """,input.offerId(),postId,round(p));
        if (offers.isEmpty()) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PENDING");
        if (!input.offerId().equals(p.get("proposedOfferId"))) throw fail(HttpStatus.CONFLICT,"OFFER_NOT_PROPOSED");
        var offer=offers.get(0);UUID helper=(UUID)offer.get("helper_user_id");
        if (!"MEMBER".equals(role(workspace,helper)) || user.equals(helper) || helper.equals(p.get("assigneeId"))) throw fail(HttpStatus.CONFLICT,"HELPER_INVALID");
        if (((Number)offer.get("version")).longValue()!=input.expectedOfferVersion() || ((Number)offer.get("scope_revision")).longValue()!=revision(p)
             || !Objects.equals(offer.get("scopeSnapshot"),p.get("scopeSnapshot"))) throw fail(HttpStatus.CONFLICT,"SCOPE_CHANGED");
        Timestamp target=(Timestamp)(p.get("targetDeadlineAt")!=null?p.get("targetDeadlineAt"):p.get("deadlineAt"));
        var consents=db.queryForList("""
            SELECT id FROM support_consent WHERE id=? AND post_id=? AND offer_id=? AND round_no=?
              AND kind='HANDOFF' AND from_user_id=? AND to_user_id=? AND scope_revision=?
              AND deadline_at=? AND revoked_at IS NULL
            """,UUID.class,input.consentId(),postId,input.offerId(),round(p),p.get("assigneeId"),helper,revision(p),target);
        if (consents.isEmpty()) throw fail(HttpStatus.CONFLICT,"CONSENT_REQUIRED");
        if (!target.toInstant().isAfter(Instant.now())) throw fail(HttpStatus.CONFLICT,"NEXT_DEADLINE_REQUIRED");
        UUID checkpoint=checkpoint(workspace,target.toInstant());UUID handoff=UUID.randomUUID();
        db.update("""
            INSERT INTO task_handoff(id,task_id,offer_id,from_user_id,to_user_id,confirmed_by,consent_id,
              round_no,scope_snapshot,previous_deadline_at,effective_deadline_at,checkpoint_id,legacy_incomplete)
            VALUES(?,?,?,?,?,?,?,?,CAST(? AS jsonb),?,?,?,false)
            """,handoff,task,input.offerId(),p.get("assigneeId"),helper,user,input.consentId(),round(p),p.get("scopeSnapshot"),p.get("deadlineAt"),target,checkpoint);
        db.update("UPDATE task SET current_assignee_user_id=?,current_deadline_at=?,work_status='IN_PROGRESS',version=version+1 WHERE id=?",helper,target,task);
        if (!target.equals(p.get("deadlineAt"))) {
            db.update("""
                INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,source_handoff_id)
                VALUES(?,?,?,?,'HANDOFF',?,?)
                """,UUID.randomUUID(),task,p.get("deadlineAt"),target,user,handoff);
        }
        db.update("UPDATE support_offer SET status='SELECTED',version=version+1 WHERE id=?",input.offerId());
        db.update("UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id=? AND round_no=? AND status='PENDING'",postId,round(p));
        db.update("UPDATE support_post SET status='ASSIGNED',version=version+1,proposed_offer_id=NULL WHERE id=?",postId);
        event(postId,user,"HANDOFF",round(p));
        notifyUser(workspace,helper,"SUPPORT_HANDOFF","support-handoff:"+handoff,postId,task);
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_HANDOFF","support-handoff:"+handoff,postId,task);
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("handoffId",handoff);result.put("taskId",task);result.put("currentAssigneeId",helper);
        result.put("checkpointId",checkpoint);result.put("deadlineAt",target);result.put("status","ASSIGNED");
        result.put("award",null);
        return result;
    }
    @PostMapping("/support-posts/{postId}/cancel")
    public Map<String,Object> cancelHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody CancelInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-cancel:"+postId,key,input,200,()->cancel(workspaceId,postId,input,auth));
    }
    @Transactional public Map<String,Object> cancel(UUID workspace,UUID postId,CancelInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        if (!"OPEN".equals(p.get("status")) || version(p)!=input.expectedPostVersion()) throw fail(HttpStatus.CONFLICT,"SUPPORT_NOT_OPEN");
        if (input.reason()==null || input.reason().isBlank()) throw fail(HttpStatus.BAD_REQUEST,"REASON_REQUIRED");
        var pendingHelpers=db.queryForList("SELECT helper_user_id FROM support_offer WHERE post_id=? AND round_no=? AND status='PENDING'",UUID.class,postId,round(p));
        db.update("UPDATE support_post SET status='CANCELLED',version=version+1,proposed_offer_id=NULL WHERE id=?",postId);
        db.update("UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id=? AND round_no=? AND status='PENDING'",postId,round(p));
        db.update("UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND revoked_at IS NULL",postId,round(p));
        event(postId,user,"CANCELLED",round(p),input.reason().trim());
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_CANCELLED","support-cancel:"+postId,postId,(UUID)p.get("taskId"));
        for (UUID helper:pendingHelpers)
            notifyUser(workspace,helper,"SUPPORT_CANCELLED","support-cancel:"+postId,postId,(UUID)p.get("taskId"));
        return Map.of("status","CANCELLED");
    }
    @PostMapping("/support-posts/{postId}/reopen")
    public Map<String,Object> reopenHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody ReopenInput input,Authentication auth) {
        return idempotency.run(workspaceId,actor(auth),"support-reopen:"+postId,key,input,200,()->reopen(workspaceId,postId,input,auth));
    }
    @Transactional public Map<String,Object> reopen(UUID workspace,UUID postId,ReopenInput input,Authentication auth) {
        UUID user=actor(auth);workspaceLock(workspace);lead(workspace,user);var p=post(workspace,postId,true);
        if (!"ASSIGNED".equals(p.get("status")) || List.of("SUBMITTED","DONE").contains(p.get("workStatus"))
             || version(p)!=input.expectedPostVersion()) throw fail(HttpStatus.CONFLICT,"REOPEN_NOT_ALLOWED");
        if (input.expectedTaskVersion()!=null && ((Number)p.get("taskVersion")).longValue()!=input.expectedTaskVersion())
            throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if (input.reason()==null || input.reason().isBlank()) throw fail(HttpStatus.BAD_REQUEST,"REASON_REQUIRED");
        if (db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,p.get("taskId"))>0) throw fail(HttpStatus.CONFLICT,"POINTS_ALREADY_RECORDED");
        var consent=db.queryForList("""
            SELECT id FROM support_consent WHERE id=? AND post_id=? AND round_no=? AND kind='REOPEN'
              AND from_user_id=? AND revoked_at IS NULL
            """,UUID.class,input.consentId(),postId,round(p),p.get("assigneeId"));
        if (consent.isEmpty()) throw fail(HttpStatus.CONFLICT,"CONSENT_REQUIRED");
        db.update("UPDATE support_post SET status='OPEN',round_no=round_no+1,scope_revision=scope_revision+1,version=version+1,proposed_offer_id=NULL WHERE id=?",postId);
        event(postId,user,"REOPENED",round(p)+1,input.reason().trim());
        notifyUser(workspace,(UUID)p.get("assigneeId"),"SUPPORT_REOPENED","support-reopen:"+postId+":"+(round(p)+1),postId,(UUID)p.get("taskId"));
        if (!p.get("originalAssigneeId").equals(p.get("assigneeId")))
            notifyUser(workspace,(UUID)p.get("originalAssigneeId"),"SUPPORT_REOPENED","support-reopen:"+postId+":"+(round(p)+1),postId,(UUID)p.get("taskId"));
        return Map.of("status","OPEN","roundNo",round(p)+1,"scopeRevision",revision(p)+1);
    }

    @GetMapping("/contributions/me")
    public Map<String,Object> contributions(@PathVariable UUID workspaceId,Authentication auth) {
        UUID user=actor(auth);role(workspaceId,user);var result=new LinkedHashMap<String,Object>();
        var baseline=db.queryForList("""
            SELECT b.participant_count AS "participantCount",b.source,
              m.initial_share_percent AS "initialShare"
            FROM workspace_point_baseline b JOIN workspace_point_baseline_member m ON m.workspace_id=b.workspace_id
            WHERE b.workspace_id=? AND m.user_id=?
            """,workspaceId,user);
        result.put("baseline",baseline.isEmpty()?null:baseline.get(0));
        BigDecimal confirmed=db.queryForObject("""
            SELECT COALESCE(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id
            WHERE t.workspace_id=? AND l.beneficiary_user_id=?
            """,BigDecimal.class,workspaceId,user);
        BigDecimal potential=db.queryForObject("""
            SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=? AND current_assignee_user_id=?
              AND plan_status='APPROVED' AND work_status<>'DONE'
            """,BigDecimal.class,workspaceId,user);
        BigDecimal allocated=db.queryForObject("SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=?",BigDecimal.class,workspaceId);
        BigDecimal confirmedBudget=db.queryForObject("""
            SELECT COALESCE(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id
            WHERE t.workspace_id=?
            """,BigDecimal.class,workspaceId);
        result.put("confirmedPoints",confirmed);result.put("potentialRemaining",potential);
        result.put("allocatedBudget",allocated);result.put("unallocatedBudget",BigDecimal.valueOf(100).subtract(allocated));
        result.put("confirmedBudget",confirmedBudget);result.put("recognitionScope","SUPPORT_LEDGER_ONLY");
        return result;
    }
    @GetMapping("/contributions/me/history")
    public Map<String,Object> history(@PathVariable UUID workspaceId,@RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size,@RequestParam(required=false) String direction,
        @RequestParam(required=false) String query,Authentication auth) {
        UUID user=actor(auth);role(workspaceId,user);
        if (page<0 || size<1 || size>100) throw fail(HttpStatus.BAD_REQUEST,"INVALID_PAGE");
        if (direction!=null && !List.of("RECEIVED","TRANSFERRED","AWARDED").contains(direction)) throw fail(HttpStatus.BAD_REQUEST,"INVALID_DIRECTION");
        if (query!=null && query.length()>100) throw fail(HttpStatus.BAD_REQUEST,"INVALID_QUERY");
        String base="""
            SELECT h.id,h.task_id AS "taskId",t.title,
              CASE WHEN h.to_user_id=? THEN 'RECEIVED' ELSE 'TRANSFERRED' END AS kind,
              h.confirmed_at AS "occurredAt",t.points_percent AS "pointsPercent"
            FROM task_handoff h JOIN task t ON t.id=h.task_id
            WHERE t.workspace_id=? AND (h.from_user_id=? OR h.to_user_id=?)
            UNION ALL
            SELECT l.id,l.task_id,t.title,'AWARDED',l.recorded_at,l.points_percent
            FROM point_ledger l JOIN task t ON t.id=l.task_id
            WHERE t.workspace_id=? AND l.beneficiary_user_id=?
            """;
        String filtered="SELECT * FROM ("+base+") history WHERE 1=1"+(direction==null?"":" AND kind=?")
            +(query==null || query.isBlank()?"":" AND title ILIKE ?");
        var args=new ArrayList<Object>(List.of(user,workspaceId,user,user,workspaceId,user));
        if (direction!=null) args.add(direction);
        if (query!=null && !query.isBlank()) args.add("%"+query.trim()+"%");
        int total=db.queryForObject("SELECT count(*) FROM ("+filtered+") counted",Integer.class,args.toArray());
        args.add(size);args.add(page*size);
        var items=db.queryForList(filtered+" ORDER BY \"occurredAt\" DESC,id DESC LIMIT ? OFFSET ?",args.toArray());
        return Map.of("items",items,"total",total,"page",page,"size",size);
    }
}
