package com.hanare.repository;

/** SQL statements used by SubmissionReviewService. */
public final class SubmissionReviewServiceSql {
    private SubmissionReviewServiceSql() {}
    public static final String Q1 = "SELECT id FROM workspace WHERE id=? FOR UPDATE";
    public static final String Q2 = "SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q3 = "SELECT request_hash,response_json::text AS response FROM api_idempotency WHERE workspace_id=? AND actor_id=? AND operation=? AND request_key=?";
    public static final String Q4 = """
            SELECT s.id AS submission_id,s.task_id,s.submitted_by,s.checkpoint_id,
              t.title,t.current_assignee_user_id,t.original_assignee_user_id,t.work_status,t.plan_status,t.current_deadline_at,
              t.points_percent,t.version,c.status AS checkpoint_status,c.opens_at AS checkpoint_opens_at,c.closes_at AS checkpoint_closes_at
            FROM task_submission s JOIN task t ON t.id=s.task_id
            JOIN checkpoint c ON c.id=s.checkpoint_id
            WHERE s.id=? AND t.workspace_id=? AND c.workspace_id=? FOR UPDATE OF t
            """;
    public static final String Q5 = "SELECT id FROM task_submission WHERE task_id=? ORDER BY submitted_at DESC,id DESC LIMIT 1";
    public static final String Q6 = "INSERT INTO task_review(id,submission_id,reviewer_id,decision,comment,reviewed_at,next_deadline_at) VALUES(?,?,?,?,?,?,?)";
    public static final String Q7 = "UPDATE task SET work_status='DONE',version=version+1 WHERE id=?";
    public static final String Q8 = "UPDATE task SET work_status=?,current_deadline_at=?,version=version+1 WHERE id=?";
    public static final String Q9 = "INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,note,source_review_id) VALUES(?,?,?,?, 'FOLLOW_UP',?,?,?)";
    public static final String Q10 = """
                SELECT count(*) FROM task_handoff h JOIN support_offer o ON o.id=h.offer_id
                WHERE h.id=(SELECT newest.id FROM task_handoff newest WHERE newest.task_id=?
                    ORDER BY newest.confirmed_at DESC,newest.id DESC LIMIT 1)
                  AND h.to_user_id=? AND o.status='SELECTED'
                """;
    public static final String Q11 = "INSERT INTO point_ledger(id,task_id,review_id,beneficiary_user_id,points_percent) VALUES(?,?,?,?,?)";
    public static final String Q12 = "UPDATE support_post SET status='COMPLETED',proposed_offer_id=NULL,version=version+1 WHERE task_id=? AND status IN ('ASSIGNED','OPEN')";
    public static final String Q13 = "UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id IN (SELECT id FROM support_post WHERE task_id=?) AND status='PENDING'";
    public static final String Q14 = "INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'SUPPORT_REVIEW',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING";
    public static final String Q15 = "UPDATE support_post SET status='CANCELLED' WHERE task_id=? AND status='OPEN'";
    public static final String Q16 = "UPDATE support_offer SET status='NOT_SELECTED',version=version+1 WHERE post_id IN (SELECT id FROM support_post WHERE task_id=?) AND status='PENDING'";
    public static final String Q17 = "INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'TASK_REVIEW',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING";
    public static final String Q18 = "INSERT INTO api_idempotency(workspace_id,actor_id,operation,request_key,request_hash,response_status,response_json) VALUES(?,?,?,?,?,200,?::jsonb)";
}
