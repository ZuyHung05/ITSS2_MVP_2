package com.hanare;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
class MigrationSmokeTest {
    @Autowired JdbcTemplate jdbc;

    @Test
    void seedContainsCoreRecords() {
        assertEquals(2, jdbc.queryForObject("SELECT count(*) FROM workspace", Integer.class));
        assertEquals(11, jdbc.queryForObject("SELECT count(*) FROM task", Integer.class));
        assertEquals(2, jdbc.queryForObject("SELECT count(*) FROM checkpoint", Integer.class));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM point_ledger", Integer.class));
        assertEquals(100, jdbc.queryForObject("""
            SELECT sum(points_percent) FROM task
            WHERE workspace_id = '20000000-0000-4000-8000-000000000001'
            """, java.math.BigDecimal.class).intValueExact());
    }

    @Test
    @Transactional
    void workspaceCreatorBecomesLeadInThatWorkspace() {
        jdbc.update("""
            INSERT INTO workspace (id, name, tl_user_id)
            VALUES ('66666666-6666-4666-8666-666666666666', 'New', '10000000-0000-4000-8000-000000000003')
            """);
        assertEquals(1, jdbc.queryForObject("""
            SELECT count(*) FROM workspace_member
            WHERE workspace_id = '66666666-6666-4666-8666-666666666666' AND role = 'LEAD'
            """, Integer.class));
    }

    @Test
    void onlyAcceptedHelperTaskHasConfirmedPoints() {
        assertEquals(0, jdbc.queryForObject("""
            SELECT count(*) FROM point_ledger
            WHERE task_id IN (
              '60000000-0000-4000-8000-000000000006',
              '60000000-0000-4000-8000-000000000007',
              '60000000-0000-4000-8000-000000000008')
            """, Integer.class));
        assertEquals(1, jdbc.queryForObject("""
            SELECT count(*) FROM point_ledger
            WHERE task_id = '60000000-0000-4000-8000-000000000009'
              AND beneficiary_user_id = '10000000-0000-4000-8000-000000000004'
              AND points_percent = 10
            """, Integer.class));
    }
}
