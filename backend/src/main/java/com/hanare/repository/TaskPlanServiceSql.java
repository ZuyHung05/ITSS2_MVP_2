package com.hanare.repository;

/** SQL statements used by TaskPlanService. */
public final class TaskPlanServiceSql {
    private TaskPlanServiceSql() {}
    public static final String Q1 = "SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q2 = "SELECT assignee_user_id FROM module WHERE id=? AND workspace_id=?";
    public static final String Q3 = "SELECT tl_user_id FROM workspace WHERE id=?";
    public static final String Q4 = "INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'PLAN_PENDING',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING";
    public static final String Q5 = """
            UPDATE task_plan_revision r SET baseline_json=jsonb_build_object(
              'title',t.title,'description',t.description,'expectedOutput',t.expected_output,
              'startAt',t.start_at,'deadlineAt',t.current_deadline_at,'difficulty',t.difficulty)
            FROM task t WHERE r.id=? AND t.id=? AND r.task_id=t.id
            """;
    public static final String Q6 = "SELECT m.id,m.title,m.assignee_user_id AS \"assigneeUserId\",u.display_name AS \"assigneeName\" FROM module m JOIN users u ON u.id=m.assignee_user_id WHERE m.workspace_id=?";
    public static final String Q7 = " ORDER BY m.title,m.id";
    public static final String Q8 = " AND m.assignee_user_id=? ORDER BY m.title,m.id";
    public static final String Q9 = "INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(?,?,?,?)";
    public static final String Q10 = "SELECT id FROM module WHERE id=? AND workspace_id=? FOR UPDATE";
    public static final String Q11 = "UPDATE module SET title=?,assignee_user_id=? WHERE id=?";
    public static final String Q12 = "SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q13 = " WHERE t.workspace_id=?";
    public static final String Q14 = " AND t.current_assignee_user_id=?";
    public static final String Q15 = "SELECT count(*) FROM task t";
    public static final String Q16 = "SELECT count(*) FROM task t";
    public static final String Q17 = "SELECT t.id,t.title,t.difficulty,t.plan_status AS \"planStatus\",t.work_status AS \"workStatus\",t.current_deadline_at AS \"currentDeadlineAt\",t.current_assignee_user_id AS \"assigneeUserId\",t.original_assignee_user_id AS \"originalAssigneeUserId\",EXISTS(SELECT 1 FROM help_request h WHERE h.task_id=t.id AND h.status='OPEN') AS \"hasHelp\",EXISTS(SELECT 1 FROM support_post p WHERE p.task_id=t.id) AS \"hasSupportPost\",t.version FROM task t";
    public static final String Q18 = " ORDER BY CASE WHEN t.work_status='DONE' THEN 1 ELSE 0 END,t.current_deadline_at,t.id LIMIT ? OFFSET ?";
    public static final String Q19 = """
            SELECT t.id,t.module_id AS "moduleId",(SELECT m.title FROM module m WHERE m.id=t.module_id) AS "moduleTitle",t.title,t.description,t.expected_output AS "expectedOutput",
              t.start_at AS "startAt",t.deadline_at AS "deadlineAt",t.current_deadline_at AS "currentDeadlineAt",
              t.difficulty,t.points_percent AS "pointsPercent",t.plan_status AS "planStatus",t.work_status AS "workStatus",
              t.current_assignee_user_id AS "assigneeUserId",t.original_assignee_user_id AS "originalAssigneeUserId",t.version,
              EXISTS(SELECT 1 FROM help_request h WHERE h.task_id=t.id AND h.status='OPEN') AS "hasHelp",
              EXISTS(SELECT 1 FROM support_post p WHERE p.task_id=t.id) AS "hasSupportPost",
              (SELECT r.comment FROM task_review r JOIN task_submission s ON s.id=r.submission_id
                WHERE s.task_id=t.id AND r.decision<>'ACCEPTED' ORDER BY r.reviewed_at DESC LIMIT 1) AS "reviewComment",
              (SELECT u.display_name FROM task_review r JOIN task_submission s ON s.id=r.submission_id
                JOIN users u ON u.id=r.reviewer_id WHERE s.task_id=t.id AND r.decision='ACCEPTED'
                ORDER BY r.reviewed_at DESC LIMIT 1) AS "approvedBy",
              (SELECT r.reviewed_at FROM task_review r JOIN task_submission s ON s.id=r.submission_id
                WHERE s.task_id=t.id AND r.decision='ACCEPTED' ORDER BY r.reviewed_at DESC LIMIT 1) AS "reviewedAt",
              (SELECT p.points_percent FROM point_ledger p WHERE p.task_id=t.id) AS "recordedPoints"
            FROM task t WHERE t.workspace_id=? AND t.id=?
            """;
    public static final String Q20 = "SELECT current_assignee_user_id,plan_status,work_status,version FROM task WHERE id=? AND workspace_id=? FOR UPDATE";
    public static final String Q21 = "UPDATE task SET work_status='IN_PROGRESS',version=version+1 WHERE id=?";
    public static final String Q22 = "INSERT INTO task(id,workspace_id,module_id,title,description,expected_output,start_at,deadline_at,current_deadline_at,difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id) VALUES(?,?,?,?,?,?,?,?,?,?,'DRAFT','TODO',?,?)";
    public static final String Q23 = "SELECT t.* FROM task t WHERE t.id=? AND t.workspace_id=? FOR UPDATE";
    public static final String Q24 = "INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,proposed_start_at,proposed_deadline_at,proposed_difficulty,submitted_by,base_version,status) VALUES(?,?,?,?,?,?,?,?,?,?,'PENDING_APPROVAL')";
    public static final String Q25 = "UPDATE task SET plan_status='PENDING_APPROVAL',version=version+1 WHERE id=?";
    public static final String Q26 = "SELECT module_id,plan_status,current_assignee_user_id,version FROM task WHERE id=? AND workspace_id=? FOR UPDATE";
    public static final String Q27 = "UPDATE task SET module_id=?,title=?,description=?,expected_output=?,start_at=?,deadline_at=?,current_deadline_at=?,difficulty=?,version=version+1 WHERE id=?";
    public static final String Q28 = "SELECT r.id,r.task_id AS \"taskId\",r.proposed_title AS title,r.proposed_description AS description,r.proposed_expected_output AS \"expectedOutput\",r.proposed_start_at AS \"startAt\",r.proposed_deadline_at AS \"deadlineAt\",r.proposed_difficulty AS difficulty,r.status,r.reviewer_comment AS \"reviewerComment\" FROM task_plan_revision r JOIN task t ON t.id=r.task_id WHERE t.workspace_id=? AND r.status='PENDING_APPROVAL' ORDER BY r.created_at,r.id";
    public static final String Q29 = "SELECT id,status,proposed_title AS title,proposed_description AS description,proposed_expected_output AS \"expectedOutput\",proposed_start_at AS \"startAt\",proposed_deadline_at AS \"deadlineAt\",proposed_difficulty AS difficulty,baseline_json::text AS \"baselineJson\",submitted_by AS \"submittedBy\",reviewed_by AS \"reviewedBy\",reviewer_comment AS \"reviewerComment\",created_at AS \"createdAt\",reviewed_at AS \"reviewedAt\",is_migration_baseline AS \"legacyIncomplete\" FROM task_plan_revision WHERE task_id=? ORDER BY created_at DESC,id DESC";
    public static final String Q30 = "SELECT * FROM task WHERE id=? AND workspace_id=? FOR UPDATE";
    public static final String Q31 = "SELECT count(*) FROM task_plan_revision WHERE task_id=? AND status='PENDING_APPROVAL'";
    public static final String Q32 = "INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,proposed_start_at,proposed_deadline_at,proposed_difficulty,submitted_by,base_version,status) VALUES(?,?,?,?,?,?,?,?,?,?,'PENDING_APPROVAL')";
    public static final String Q33 = "SELECT current_assignee_user_id,plan_status,work_status,version FROM task WHERE id=? AND workspace_id=? FOR UPDATE";
    public static final String Q34 = "SELECT count(*) FROM task_plan_revision WHERE task_id=? AND status='PENDING_APPROVAL'";
    public static final String Q35 = "INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,proposed_start_at,proposed_deadline_at,proposed_difficulty,submitted_by,base_version,status) VALUES(?,?,?,?,?,?,?,?,?,?,'PENDING_APPROVAL')";
    public static final String Q36 = "SELECT r.*,t.original_assignee_user_id,t.current_assignee_user_id,t.plan_status,t.work_status,t.current_deadline_at FROM task_plan_revision r JOIN task t ON t.id=r.task_id WHERE r.id=? AND t.workspace_id=? FOR UPDATE OF r,t";
    public static final String Q37 = "SELECT version FROM task WHERE id=?";
    public static final String Q38 = "UPDATE task_plan_revision SET status=?,reviewer_comment=?,reviewed_by=?,reviewed_at=now() WHERE id=?";
    public static final String Q39 = "UPDATE task SET plan_status=?,version=version+1 WHERE id=?";
    public static final String Q40 = "UPDATE task SET title=?,description=?,expected_output=?,start_at=?,current_deadline_at=?,difficulty=?,version=version+1 WHERE id=?";
    public static final String Q41 = "INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,source_revision_id) VALUES(?,?,?,?,'PLAN_APPROVED',?,?)";
    public static final String Q42 = "INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'PLAN_REVIEW',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING";
    public static String modules(boolean lead) { return Q6+(lead?Q7:Q8); }
    public static String taskWhere(boolean filtered) { return Q13+(filtered?Q14:""); }
    public static String taskCount(boolean filtered) { return (filtered?Q16:Q15)+taskWhere(filtered); }
    public static String taskList(boolean filtered) { return Q17+taskWhere(filtered)+Q18; }
}
