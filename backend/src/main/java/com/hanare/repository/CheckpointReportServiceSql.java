package com.hanare.repository;

/** SQL statements used by CheckpointReportService. */
public final class CheckpointReportServiceSql {
    private CheckpointReportServiceSql() {}
    public static final String Q1 = "SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q2 = "SELECT id,opens_at,closes_at,status,timezone_id FROM checkpoint WHERE workspace_id=? AND id=?";
    public static final String Q3 = """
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
            """;
    public static final String Q4 = """
            SELECT rt.task_id AS id,rt.plan_snapshot->>'title' AS title,
              rt.work_status_at_close AS "workStatus",rt.effective_deadline_at AS "deadlineAt",
              rt.submission_id AS "submissionId",s.result_text AS "resultText",s.evidence_url AS "evidenceUrl",
              rt.declared_state AS "declaredState",rt.progress_note AS "progressNote",rt.blocker_note AS "blockerNote",
              (rt.plan_snapshot IS NULL OR c.recovered_late) AS "legacyIncomplete"
            FROM checkpoint_report r JOIN checkpoint c ON c.id=r.checkpoint_id JOIN checkpoint_report_task rt ON rt.report_id=r.id
            LEFT JOIN task_submission s ON s.id=rt.submission_id
            WHERE r.checkpoint_id=? AND r.user_id=? ORDER BY rt.effective_deadline_at NULLS LAST,rt.task_id
            """;
    public static final String Q5 = """
            SELECT m.user_id FROM workspace_member m JOIN checkpoint c ON c.workspace_id=m.workspace_id
            WHERE c.id=? AND m.workspace_id=? AND m.role='MEMBER' AND m.joined_at<=c.closes_at
            """;
    public static final String Q6 = "INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status,closed_at) VALUES(?,?,?,'MISSING',?) ON CONFLICT(checkpoint_id,user_id) DO UPDATE SET closed_at=EXCLUDED.closed_at,status=CASE WHEN checkpoint_report.status='DRAFT' THEN 'MISSING' ELSE checkpoint_report.status END";
    public static final String Q7 = "SELECT id FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?";
    public static final String Q8 = """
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
                    """;
    public static final String Q9 = "UPDATE checkpoint_report SET closed_at=COALESCE(closed_at,?),status=CASE WHEN status='DRAFT' THEN 'MISSING' ELSE status END WHERE checkpoint_id=?";
    public static final String Q10 = "SELECT id,status,version,submitted_at AS \"submittedAt\",closed_at AS \"closedAt\",acknowledged_task_ids::text AS acknowledged FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?";
    public static final String Q11 = """
            SELECT r.id,r.user_id AS "userId",u.display_name AS "displayName",r.status,r.submitted_at AS "submittedAt",
              r.closed_at AS "closedAt",count(rt.task_id) AS "taskCount"
            FROM checkpoint_report r JOIN users u ON u.id=r.user_id
            LEFT JOIN checkpoint_report_task rt ON rt.report_id=r.id
            WHERE r.checkpoint_id=? GROUP BY r.id,u.display_name ORDER BY u.display_name,r.id
            """;
    public static final String Q12 = "SELECT id,status,submitted_at AS \"submittedAt\",closed_at AS \"closedAt\" FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?";
    public static final String Q13 = "SELECT id FROM workspace WHERE id=? FOR UPDATE";
    public static final String Q14 = "SELECT request_hash,response_json::text AS response FROM api_idempotency WHERE workspace_id=? AND actor_id=? AND operation=? AND request_key=?";
    public static final String Q15 = "INSERT INTO api_idempotency(workspace_id,actor_id,operation,request_key,request_hash,response_status,response_json) VALUES(?,?,?,?,?,200,?::jsonb)";
    public static final String Q16 = "SELECT id FROM workspace WHERE id=? FOR UPDATE";
    public static final String Q17 = "SELECT id,version FROM checkpoint_report WHERE checkpoint_id=? AND user_id=? FOR UPDATE";
    public static final String Q18 = "INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status) VALUES(?,?,?,'DRAFT')";
    public static final String Q19 = """
                INSERT INTO checkpoint_report_task(report_id,task_id,declared_state,progress_note,blocker_note,submission_id)
                VALUES(?,?,?,?,?,?) ON CONFLICT(report_id,task_id) DO UPDATE SET
                declared_state=EXCLUDED.declared_state,progress_note=EXCLUDED.progress_note,
                blocker_note=EXCLUDED.blocker_note,submission_id=EXCLUDED.submission_id
                """;
    public static final String Q20 = "UPDATE checkpoint_report SET status=?,submitted_at=CASE WHEN ? THEN ? ELSE submitted_at END,version=version+1,required_task_ids_at_submit=?::jsonb,acknowledged_task_ids=?::jsonb WHERE id=?";
    public static final String Q21 = "SELECT tl_user_id FROM workspace WHERE id=?";
    public static final String Q22 = "INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'CHECKPOINT_REPORT',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING";
}
