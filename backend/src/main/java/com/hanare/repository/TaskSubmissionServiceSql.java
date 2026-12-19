package com.hanare.repository;

/** SQL statements used by TaskSubmissionService. */
public final class TaskSubmissionServiceSql {
    private TaskSubmissionServiceSql() {}
    public static final String Q1 = "SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q2 = "SELECT id FROM workspace WHERE id=? FOR UPDATE";
    public static final String Q3 = "SELECT request_hash,response_json::text AS response FROM api_idempotency WHERE workspace_id=? AND actor_id=? AND operation=? AND request_key=?";
    public static final String Q4 = "SELECT t.*,m.title AS module_title FROM task t JOIN module m ON m.id=t.module_id WHERE t.id=? AND t.workspace_id=? FOR UPDATE OF t";
    public static final String Q5 = "INSERT INTO task_submission(id,task_id,checkpoint_id,submitted_by,result_text,evidence_url,submitted_at,deadline_at_submission,plan_snapshot,evidence_image_url) VALUES(?,?,?,?,?,?,?,?,?::jsonb,?)";
    public static final String Q6 = "UPDATE task SET work_status='SUBMITTED',version=version+1 WHERE id=?";
    public static final String Q7 = "SELECT tl_user_id FROM workspace WHERE id=?";
    public static final String Q8 = "INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'TASK_SUBMITTED',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING";
    public static final String Q9 = "INSERT INTO api_idempotency(workspace_id,actor_id,operation,request_key,request_hash,response_status,response_json) VALUES(?,?,?,?,?,201,?::jsonb)";
    public static final String Q10 = "SELECT id,status,closes_at FROM checkpoint WHERE workspace_id=? AND opens_at<? AND closes_at>=? ORDER BY closes_at LIMIT 1";
    public static final String Q11 = "SELECT checkpoint_weekday,checkpoint_local_time,timezone_id FROM workspace WHERE id=?";
    public static final String Q12 = "INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES (?,?,?,?,?,'OPEN') ON CONFLICT (workspace_id,closes_at) DO NOTHING";
    public static final String Q13 = "SELECT id,status,closes_at FROM checkpoint WHERE workspace_id=? AND opens_at<? AND closes_at>=? ORDER BY closes_at LIMIT 1";
    public static final String Q14 = "SELECT current_assignee_user_id FROM task WHERE id=? AND workspace_id=?";
    public static final String Q15 = "SELECT id,checkpoint_id AS \"checkpointId\",submitted_by AS \"submittedBy\",result_text AS \"resultText\",evidence_url AS \"evidenceUrl\",evidence_image_url AS \"evidenceImageUrl\",submitted_at AS \"submittedAt\",deadline_at_submission AS \"deadlineAtSubmission\",plan_snapshot::text AS \"planSnapshot\" FROM task_submission WHERE task_id=? ORDER BY submitted_at DESC,id DESC";
}
