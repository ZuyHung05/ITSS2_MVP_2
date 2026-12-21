package com.hanare;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;

/** Isolated, non-demo workspace for the legacy Slack transport tests. */
final class SlackTestWorkspace {
    static void seed(JdbcTemplate db, UUID workspace) {
        UUID lead = UUID.fromString("10000000-0000-4000-8000-000000000001");
        UUID a = UUID.fromString("10000000-0000-4000-8000-000000000002");
        UUID b = UUID.fromString("10000000-0000-4000-8000-000000000003");
        UUID module = UUID.randomUUID(), closed = UUID.randomUUID();
        db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES(?,'Slack test',?)", workspace,lead);
        db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER'),(?,?,'MEMBER')",
                workspace,a,workspace,b);
        db.update("INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(?,?,'Test',?)",module,workspace,a);
        db.update("""
            INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,status,timezone_id) VALUES
            (?,?,now()-interval '21 days',now()-interval '14 days','CLOSED','Asia/Ho_Chi_Minh'),
            (gen_random_uuid(),?,now()-interval '14 days',now()-interval '7 days','OPEN','Asia/Ho_Chi_Minh'),
            (gen_random_uuid(),?,now()-interval '7 days',now()+interval '12 hours','OPEN','Asia/Ho_Chi_Minh')
            """,closed,workspace,workspace,workspace);
        db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,difficulty,
                plan_status,work_status,original_assignee_user_id,current_assignee_user_id,points_percent)
            SELECT gen_random_uuid(),?,?,title,now()-interval '25 days',due,due,'MEDIUM','APPROVED',status,owner,owner,25
            FROM (VALUES ('Task quá hạn A',?::uuid,now()-interval '8 days','IN_PROGRESS'),
                         ('Task quá hạn B',?::uuid,now()-interval '8 days','IN_PROGRESS'),
                         ('Member nộp bài Slack',?::uuid,now()+interval '6 hours','IN_PROGRESS'),
                         ('Duyệt kết quả Slack',?::uuid,now()-interval '14 days','SUBMITTED')
            ) t(title,owner,due,status)
            """,workspace,module,a,b,a,a);
        db.update("""
            INSERT INTO task_submission(id,task_id,checkpoint_id,submitted_by,result_text,submitted_at)
            SELECT gen_random_uuid(),id,?,current_assignee_user_id,'Test',now()-interval '15 days'
            FROM task WHERE workspace_id=? AND work_status='SUBMITTED'
            """,closed,workspace);
    }
}
