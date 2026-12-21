package com.hanare;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.hanare.repository.DashboardRepository;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
class OptionalShowcaseSeedTest {
    @Autowired JdbcTemplate db;
    @Autowired DashboardRepository dashboard;

    @Test @Transactional
    void createsUsableMemberWorkAndReviewHistoryWithoutDuplicatingData() throws Exception {
        UUID lead = UUID.randomUUID(), member = UUID.randomUUID(), workspace = UUID.randomUUID();
        db.update("INSERT INTO users(id,email,display_name,password_hash) VALUES (?,?,?,?)",
            lead, lead + "@example.test", "Lead", "fixture");
        db.update("INSERT INTO users(id,email,display_name,password_hash) VALUES (?,?,?,?)",
            member, member + "@example.test", "Member", "fixture");
        var resource = new ClassPathResource("db/demo/R__optional_showcase_workspace.sql");
        String sql = resource.getContentAsString(StandardCharsets.UTF_8)
            .replace("${demoownerid}", lead.toString())
            .replace("${demomemberid}", member.toString())
            .replace("b097ec35-fc59-4ffb-a627-80d53b060001", workspace.toString());
        db.execute(sql);
        db.execute(sql);

        assertEquals(1, db.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=? AND role='LEAD'", Integer.class, workspace, lead));
        assertEquals(1, db.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=? AND role='MEMBER'", Integer.class, workspace, member));
        assertEquals(4, db.queryForObject("SELECT count(*) FROM module WHERE workspace_id=? AND assignee_user_id=?", Integer.class, workspace, member));
        assertEquals(20, db.queryForObject("SELECT count(*) FROM task WHERE workspace_id=? AND current_assignee_user_id=?", Integer.class, workspace, member));
        assertEquals(0, new BigDecimal("100").compareTo(db.queryForObject("SELECT sum(points_percent) FROM task WHERE workspace_id=?", BigDecimal.class, workspace)));
        assertEquals(3, db.queryForObject("SELECT count(*) FROM task WHERE workspace_id=? AND work_status='DONE'", Integer.class, workspace));
        assertEquals(2, dashboard.reviewQueue(workspace).size());
        assertEquals(4, db.queryForObject("SELECT count(*) FROM task_review r JOIN task_submission s ON s.id=r.submission_id JOIN task t ON t.id=s.task_id WHERE t.workspace_id=?", Integer.class, workspace));
        assertEquals(0, db.queryForObject("SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?", Integer.class, workspace));
    }
}
