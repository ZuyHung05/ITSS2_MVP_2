package com.hanare;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.ConnectionCallback;

@SpringBootTest
@ActiveProfiles("test")
class Week6SeedTest {
    private static final UUID WORKSPACE = UUID.fromString("26000000-0000-4000-8000-000000000001");
    @Autowired JdbcTemplate db;

    @Test @Transactional void resetTwicePreservesOtherWorkspacesAndRollsBackAtomically() {
        int otherTasks = db.queryForObject("SELECT count(*) FROM task WHERE workspace_id<>?", Integer.class, WORKSPACE);
        Map<String,Object> first = db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
        UUID oldRun = (UUID) first.get("runId");
        UUID oldTask = db.queryForObject("SELECT id FROM task WHERE workspace_id=? LIMIT 1", UUID.class, WORKSPACE);
        Map<String,Object> second = db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
        assertNotEquals(oldRun, second.get("runId"));
        assertEquals(0, db.queryForObject("SELECT count(*) FROM task WHERE id=?", Integer.class, oldTask));
        assertEquals(otherTasks, db.queryForObject("SELECT count(*) FROM task WHERE workspace_id<>?", Integer.class, WORKSPACE));
        assertEquals(10, db.queryForObject("SELECT count(*) FROM task WHERE workspace_id=?", Integer.class, WORKSPACE));
        assertEquals(0, db.queryForObject("SELECT count(*) FROM task WHERE workspace_id=? AND points_percent<>10", Integer.class, WORKSPACE));
        assertEquals(new BigDecimal("100.0000"), db.queryForObject("SELECT sum(points_percent) FROM task WHERE workspace_id=?", BigDecimal.class, WORKSPACE));
        assertEquals(6, db.queryForObject("SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?", Integer.class, WORKSPACE));
        assertEquals(new BigDecimal("60.0000"), db.queryForObject("SELECT sum(l.points_percent) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?", BigDecimal.class, WORKSPACE));
        assertEquals(5, db.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=?", Integer.class, WORKSPACE));
        assertEquals(1, db.queryForObject("SELECT count(*) FROM checkpoint WHERE workspace_id=? AND status='OPEN' AND opens_at<=now() AND closes_at>now()", Integer.class, WORKSPACE));
        assertEquals(2, db.queryForObject("SELECT count(*) FROM checkpoint_report r JOIN checkpoint c ON c.id=r.checkpoint_id JOIN users u ON u.id=r.user_id WHERE c.workspace_id=? AND u.display_name='Hải' AND r.status='MISSING'", Integer.class, WORKSPACE));
        for (String name : new String[]{"Minh", "Lan", "Hoàng", "Nam", "Hải"}) {
            assertEquals(2, db.queryForObject("SELECT count(*) FROM task t JOIN users u ON u.id=t.original_assignee_user_id WHERE t.workspace_id=? AND u.display_name=?", Integer.class, WORKSPACE, name));
        }
        UUID nam = db.queryForObject("SELECT id FROM users WHERE email='nam@week6.demo.invalid'", UUID.class);
        UUID lan = db.queryForObject("SELECT id FROM users WHERE email='lan@week6.demo.invalid'", UUID.class);
        UUID minh = db.queryForObject("SELECT id FROM users WHERE email='minh@week6.demo.invalid'", UUID.class);
        UUID task = db.queryForObject("SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id=? AND work_status='IN_PROGRESS'", UUID.class, WORKSPACE, nam);
        UUID post=UUID.randomUUID(), offer=UUID.randomUUID(), consent=UUID.randomUUID(), handoff=UUID.randomUUID();
        db.update("INSERT INTO support_post(id,task_id,workspace_id,posted_by,public_description,status) VALUES(?,?,?,?,?,'ASSIGNED')",post,task,WORKSPACE,minh,"Hỗ trợ công việc");
        db.update("INSERT INTO support_offer(id,post_id,helper_user_id,status) VALUES(?,?,?,'SELECTED')",offer,post,lan);
        db.update("UPDATE support_post SET proposed_offer_id=? WHERE id=?",offer,post);
        db.update("INSERT INTO support_consent(id,post_id,offer_id,round_no,kind,from_user_id,to_user_id,scope_revision) VALUES(?,?,?,1,'HANDOFF',?,?,1)",consent,post,offer,nam,lan);
        db.update("INSERT INTO task_handoff(id,task_id,offer_id,from_user_id,to_user_id,confirmed_by,consent_id) VALUES(?,?,?,?,?,?,?)",handoff,task,offer,nam,lan,nam,consent);
        db.update("INSERT INTO support_event(id,post_id,actor_id,kind,round_no) VALUES(?,?,?,'ASSIGNED',1)",UUID.randomUUID(),post,minh);
        db.update("INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,source_handoff_id) VALUES(?,?,now(),now(),'HANDOFF',?,?)",UUID.randomUUID(),task,minh,handoff);
        UUID report=db.queryForObject("SELECT r.id FROM checkpoint_report r JOIN checkpoint c ON c.id=r.checkpoint_id WHERE c.workspace_id=? LIMIT 1",UUID.class,WORKSPACE);
        UUID submittedTask=db.queryForObject("SELECT id FROM task WHERE workspace_id=? AND work_status='DONE' LIMIT 1",UUID.class,WORKSPACE);
        UUID submission=db.queryForObject("SELECT id FROM task_submission WHERE task_id=?",UUID.class,submittedTask);
        db.update("INSERT INTO checkpoint_report_task(report_id,task_id,submission_id) VALUES(?,?,?)",report,submittedTask,submission);
        db.update("INSERT INTO workspace_slack_channel(workspace_id,destination_key,enabled) VALUES(?,'KÊNH_MẪU',true)",WORKSPACE);
        db.update("INSERT INTO notification_delivery(id,workspace_id,event_key,channel,destination_key,status) VALUES(?,?,'mẫu','SLACK','KÊNH_MẪU','PENDING')",UUID.randomUUID(),WORKSPACE);
        db.update("INSERT INTO notification_logs(id,workspace_id,event_type,dedup_key,status,source,run_id) VALUES(?,?,'MẪU','mẫu','SENT','EVENT',?)",UUID.randomUUID(),WORKSPACE,second.get("runId"));
        db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
        assertEquals(0,db.queryForObject("SELECT count(*) FROM support_post WHERE workspace_id=?",Integer.class,WORKSPACE));
        assertEquals(0,db.queryForObject("SELECT count(*) FROM notification_delivery WHERE workspace_id=?",Integer.class,WORKSPACE));
        assertEquals(0,db.queryForObject("SELECT count(*) FROM notification_logs WHERE workspace_id=?",Integer.class,WORKSPACE));
        assertEquals("KÊNH_MẪU",db.queryForObject("SELECT destination_key FROM workspace_slack_channel WHERE workspace_id=?",String.class,WORKSPACE));
        UUID beforeRollback = db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?",UUID.class,WORKSPACE);
        db.execute((ConnectionCallback<Void>) connection -> {
            var savepoint = connection.setSavepoint();
            try (var statement = connection.createStatement()) {
                statement.execute("SELECT * FROM hanare_demo.reset_week6()");
            }
            connection.rollback(savepoint);
            return null;
        });
        assertEquals(beforeRollback, db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?", UUID.class, WORKSPACE));
    }
}
