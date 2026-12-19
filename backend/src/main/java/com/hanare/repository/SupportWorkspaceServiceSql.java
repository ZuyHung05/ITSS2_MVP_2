package com.hanare.repository;

/** SQL statements used by SupportWorkspaceService. */
public final class SupportWorkspaceServiceSql {
    private SupportWorkspaceServiceSql() {}
    public static final String Q1 = "SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q2 = "SELECT id FROM workspace WHERE id=? FOR UPDATE";
    public static final String Q3 = """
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
            """;
    public static final String Q4 = " FOR UPDATE OF t,p";
    public static final String Q5 = "INSERT INTO support_event(id,post_id,actor_id,kind,round_no) VALUES(?,?,?,?,?)";
    public static final String Q6 = "INSERT INTO support_event(id,post_id,actor_id,kind,round_no,reason) VALUES(?,?,?,?,?,?)";
    public static final String Q7 = """
            INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json)
            VALUES(?,?,?,?,?,CAST(? AS jsonb)) ON CONFLICT(dedupe_key) DO NOTHING
            """;
    public static final String Q8 = """
            SELECT id FROM checkpoint WHERE workspace_id=? AND status='OPEN'
              AND opens_at<? AND closes_at>=? LIMIT 1
            """;
    public static final String Q9 = """
            SELECT count(*) FROM checkpoint WHERE workspace_id=? AND status='CLOSED'
              AND opens_at<? AND closes_at>=?
            """;
    public static final String Q10 = "SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=?";
    public static final String Q11 = """
            UPDATE support_post SET scope_snapshot=CAST(? AS jsonb),target_deadline_at=?,public_description=?,
              scope_revision=scope_revision+1,version=version+1,legacy_incomplete=false,proposed_offer_id=NULL WHERE id=?
            """;
    public static final String Q12 = "UPDATE support_offer SET status='STALE',version=version+1 WHERE post_id=? AND round_no=? AND status='PENDING'";
    public static final String Q13 = "UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND revoked_at IS NULL";
    public static final String Q14 = "SELECT id,status FROM support_offer WHERE post_id=? AND round_no=? AND helper_user_id=? FOR UPDATE";
    public static final String Q15 = """
                INSERT INTO support_offer(id,post_id,helper_user_id,status,scope_revision,round_no,scope_snapshot)
                VALUES(?,?,?,'PENDING',?,?,CAST(? AS jsonb))
                """;
    public static final String Q16 = """
                UPDATE support_offer SET status='PENDING',scope_revision=?,scope_snapshot=CAST(? AS jsonb),
                  version=version+1,updated_at=now() WHERE id=?
                """;
    public static final String Q17 = "SELECT tl_user_id FROM workspace WHERE id=?";
    public static final String Q18 = "SELECT version FROM support_offer WHERE id=?";
    public static final String Q19 = """
            UPDATE support_offer SET status='WITHDRAWN',version=version+1,updated_at=now()
            WHERE id=? AND post_id=? AND round_no=? AND helper_user_id=? AND status='PENDING' AND version=?
            """;
    public static final String Q20 = "UPDATE support_post SET proposed_offer_id=NULL,version=version+1 WHERE id=? AND proposed_offer_id=?";
    public static final String Q21 = "UPDATE support_consent SET revoked_at=now() WHERE offer_id=? AND revoked_at IS NULL";
    public static final String Q22 = """
            UPDATE support_offer SET status='NOT_SELECTED',version=version+1,updated_at=now()
            WHERE id=? AND post_id=? AND round_no=? AND status='PENDING' AND version=?
            """;
    public static final String Q23 = "UPDATE support_post SET proposed_offer_id=NULL,version=version+1 WHERE id=? AND proposed_offer_id=?";
    public static final String Q24 = "UPDATE support_consent SET revoked_at=now() WHERE offer_id=? AND revoked_at IS NULL";
    public static final String Q25 = """
            SELECT helper_user_id FROM support_offer WHERE id=? AND post_id=? AND round_no=?
              AND status='PENDING' AND version=? AND scope_revision=?
            """;
    public static final String Q26 = "UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND kind='HANDOFF' AND revoked_at IS NULL";
    public static final String Q27 = "UPDATE support_post SET proposed_offer_id=?,version=version+1 WHERE id=?";
    public static final String Q28 = """
                SELECT helper_user_id FROM support_offer WHERE id=? AND post_id=? AND status='PENDING'
                  AND round_no=? AND scope_revision=?
                """;
    public static final String Q29 = "UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND kind='HANDOFF' AND revoked_at IS NULL";
    public static final String Q30 = "SELECT count(*) FROM point_ledger WHERE task_id=?";
    public static final String Q31 = """
            INSERT INTO support_consent(id,post_id,offer_id,round_no,kind,from_user_id,to_user_id,scope_revision,deadline_at)
            VALUES(?,?,?,?,?,?,?,?,?)
            """;
    public static final String Q32 = "SELECT count(*) FROM task_handoff WHERE consent_id=?";
    public static final String Q33 = "UPDATE support_consent SET revoked_at=now() WHERE id=? AND post_id=? AND round_no=? AND from_user_id=? AND revoked_at IS NULL";
    public static final String Q34 = "SELECT count(*) FROM task_plan_revision WHERE task_id=? AND status='PENDING_APPROVAL'";
    public static final String Q35 = "SELECT count(*) FROM point_ledger WHERE task_id=?";
    public static final String Q36 = """
            SELECT helper_user_id,scope_revision,version,scope_snapshot::text AS "scopeSnapshot"
            FROM support_offer WHERE id=? AND post_id=? AND round_no=? AND status='PENDING' FOR UPDATE
            """;
    public static final String Q37 = """
            SELECT id FROM support_consent WHERE id=? AND post_id=? AND offer_id=? AND round_no=?
              AND kind='HANDOFF' AND from_user_id=? AND to_user_id=? AND scope_revision=?
              AND deadline_at=? AND revoked_at IS NULL
            """;
    public static final String Q38 = """
            INSERT INTO task_handoff(id,task_id,offer_id,from_user_id,to_user_id,confirmed_by,consent_id,
              round_no,scope_snapshot,previous_deadline_at,effective_deadline_at,checkpoint_id,legacy_incomplete)
            VALUES(?,?,?,?,?,?,?,?,CAST(? AS jsonb),?,?,?,false)
            """;
    public static final String Q39 = "UPDATE task SET current_assignee_user_id=?,current_deadline_at=?,work_status='IN_PROGRESS',version=version+1 WHERE id=?";
    public static final String Q40 = """
                INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,source_handoff_id)
                VALUES(?,?,?,?,'HANDOFF',?,?)
                """;
    public static final String Q41 = "UPDATE support_offer SET status='SELECTED',version=version+1 WHERE id=?";
    public static final String Q42 = "UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id=? AND round_no=? AND status='PENDING'";
    public static final String Q43 = "UPDATE support_post SET status='ASSIGNED',version=version+1,proposed_offer_id=NULL WHERE id=?";
    public static final String Q44 = "SELECT helper_user_id FROM support_offer WHERE post_id=? AND round_no=? AND status='PENDING'";
    public static final String Q45 = "UPDATE support_post SET status='CANCELLED',version=version+1,proposed_offer_id=NULL WHERE id=?";
    public static final String Q46 = "UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id=? AND round_no=? AND status='PENDING'";
    public static final String Q47 = "UPDATE support_consent SET revoked_at=now() WHERE post_id=? AND round_no=? AND revoked_at IS NULL";
    public static final String Q48 = "SELECT count(*) FROM point_ledger WHERE task_id=?";
    public static final String Q49 = """
            SELECT id FROM support_consent WHERE id=? AND post_id=? AND round_no=? AND kind='REOPEN'
              AND from_user_id=? AND revoked_at IS NULL
            """;
    public static final String Q50 = "UPDATE support_post SET status='OPEN',round_no=round_no+1,scope_revision=scope_revision+1,version=version+1,proposed_offer_id=NULL WHERE id=?";
    public static final String Q51 = " WHERE p.workspace_id=?";
    public static final String Q52 = " AND p.status=?";
    public static final String Q53 = " AND t.difficulty=?";
    public static final String Q54 = " AND p.task_id=?";
    public static final String Q55 = """
            SELECT p.id,p.task_id AS "taskId",p.status,p.version,p.scope_revision AS "scopeRevision",
              t.title,t.difficulty,COALESCE(p.target_deadline_at,t.current_deadline_at) AS "deadlineAt",
              t.points_percent AS "pointsPercent",own.status AS "ownOfferStatus",
              p.scope_snapshot::text AS "scopeSnapshot",t.description,
              t.expected_output AS "expectedOutput",t.start_at AS "startAt",
              t.current_deadline_at AS "taskDeadlineAt"
            FROM support_post p JOIN task t ON t.id=p.task_id
            LEFT JOIN support_offer own ON own.post_id=p.id AND own.round_no=p.round_no AND own.helper_user_id=?
            """;
    public static final String Q56 = " ORDER BY CASE p.status WHEN 'OPEN' THEN 0 WHEN 'ASSIGNED' THEN 1 ELSE 2 END,p.created_at DESC,p.id LIMIT ? OFFSET ?";
    public static final String Q57 = "SELECT count(*) FROM support_post p JOIN task t ON t.id=p.task_id";
    public static final String Q58 = """
                SELECT o.id,o.helper_user_id AS "helperId",u.display_name AS "helperName",o.status,
                  o.scope_revision AS "scopeRevision",o.version,
                  (SELECT c.id FROM support_consent c WHERE c.offer_id=o.id AND c.revoked_at IS NULL
                   ORDER BY c.confirmed_at DESC LIMIT 1) AS "consentId"
                FROM support_offer o JOIN users u ON u.id=o.helper_user_id
                WHERE o.id=? AND o.post_id=? AND o.round_no=?
                """;
    public static final String Q59 = """
            SELECT id,status,scope_revision AS "scopeRevision",version FROM support_offer
            WHERE post_id=? AND round_no=? AND helper_user_id=?
            """;
    public static final String Q60 = """
                SELECT id FROM support_consent WHERE post_id=? AND round_no=? AND kind='REOPEN'
                  AND from_user_id=? AND revoked_at IS NULL ORDER BY confirmed_at DESC LIMIT 1
                """;
    public static final String Q61 = """
            SELECT o.id,o.helper_user_id AS "helperId",u.display_name AS "helperName",o.status,
              o.scope_revision AS "scopeRevision",o.version,
              (SELECT c.id FROM support_consent c WHERE c.offer_id=o.id AND c.revoked_at IS NULL
               ORDER BY c.confirmed_at DESC LIMIT 1) AS "consentId"
            FROM support_offer o JOIN users u ON u.id=o.helper_user_id
            WHERE o.post_id=? AND o.round_no=? ORDER BY o.created_at,o.id LIMIT ? OFFSET ?
            """;
    public static final String Q62 = "SELECT count(*) FROM support_offer WHERE post_id=? AND round_no=?";
    public static final String Q63 = "SELECT original_assignee_user_id FROM task WHERE id=? AND workspace_id=?";
    public static final String Q64 = "SELECT count(*) FROM task_handoff WHERE task_id=? AND (from_user_id=? OR to_user_id=?)";
    public static final String Q65 = """
            SELECT h.id,h.from_user_id AS "fromUserId",from_user.display_name AS "fromUserName",
              h.to_user_id AS "toUserId",to_user.display_name AS "toUserName",
              h.confirmed_by AS "confirmedBy",
              h.confirmed_at AS "confirmedAt",h.previous_deadline_at AS "previousDeadlineAt",
              h.effective_deadline_at AS "effectiveDeadlineAt",h.round_no AS "roundNo",h.legacy_incomplete AS "legacyIncomplete"
            FROM task_handoff h JOIN users from_user ON from_user.id=h.from_user_id
              JOIN users to_user ON to_user.id=h.to_user_id
            WHERE h.task_id=? ORDER BY h.confirmed_at,h.id
            """;
    public static final String Q66 = """
            SELECT b.participant_count AS "participantCount",b.source,
              m.initial_share_percent AS "initialShare"
            FROM workspace_point_baseline b JOIN workspace_point_baseline_member m ON m.workspace_id=b.workspace_id
            WHERE b.workspace_id=? AND m.user_id=?
            """;
    public static final String Q67 = """
            SELECT COALESCE(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id
            WHERE t.workspace_id=? AND l.beneficiary_user_id=?
            """;
    public static final String Q68 = """
            SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=? AND current_assignee_user_id=?
              AND plan_status='APPROVED' AND work_status<>'DONE'
            """;
    public static final String Q69 = "SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=?";
    public static final String Q70 = """
            SELECT COALESCE(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id
            WHERE t.workspace_id=?
            """;
    public static final String Q71 = """
            SELECT h.id,h.task_id AS "taskId",t.title,
              CASE WHEN h.to_user_id=? THEN 'RECEIVED' ELSE 'TRANSFERRED' END AS kind,
              h.confirmed_at AS "occurredAt",t.points_percent AS "pointsPercent",t.work_status AS "workStatus"
            FROM task_handoff h JOIN task t ON t.id=h.task_id
            WHERE t.workspace_id=? AND (h.from_user_id=? OR h.to_user_id=?)
            UNION ALL
            SELECT l.id,l.task_id,t.title,'AWARDED',l.recorded_at,l.points_percent,t.work_status
            FROM point_ledger l JOIN task t ON t.id=l.task_id
            WHERE t.workspace_id=? AND l.beneficiary_user_id=?
            """;
    public static final String Q72 = "SELECT * FROM (";
    public static final String DEMO_PENDING_HISTORY = """
            UNION ALL
            SELECT t.id,t.id,t.title,'PENDING',t.created_at,t.points_percent,t.work_status
            FROM task t WHERE t.workspace_id=? AND t.current_assignee_user_id=?
              AND t.plan_status='APPROVED' AND t.work_status<>'DONE'
              AND NOT EXISTS(SELECT 1 FROM task_handoff h WHERE h.task_id=t.id AND h.to_user_id=t.current_assignee_user_id)
            """;
    public static final String Q73 = ") history WHERE 1=1";
    public static final String Q74 = " AND kind=?";
    public static final String Q75 = " AND title ILIKE ?";
    public static final String Q76 = "SELECT count(*) FROM (";
    public static final String Q77 = " ORDER BY \"occurredAt\" DESC,id DESC LIMIT ? OFFSET ?";
    public static String postWhere(boolean status,boolean difficulty,boolean task) { return Q51+(status?Q52:"")+(difficulty?Q53:"")+(task?Q54:""); }
    public static String postList(boolean status,boolean difficulty,boolean task) { return Q55+postWhere(status,difficulty,task)+Q56; }
    public static String postCount(boolean status,boolean difficulty,boolean task) { return Q57+postWhere(status,difficulty,task); }
    public static String history(boolean direction,boolean query) { return Q72+Q71+Q73+(direction?Q74:"")+(query?Q75:""); }
    public static String historyCount(boolean direction,boolean query) { return Q76+history(direction,query)+") counted"; }
    public static String historyPage(boolean direction,boolean query) { return history(direction,query)+Q77; }
    public static String demoHistory(boolean direction,boolean query) { return Q72+Q71+DEMO_PENDING_HISTORY+Q73+(direction?Q74:"")+(query?Q75:""); }
    public static String demoHistoryCount(boolean direction,boolean query) { return Q76+demoHistory(direction,query)+") counted"; }
    public static String postById(boolean lock) { return Q3+(lock?Q4:""); }
}
