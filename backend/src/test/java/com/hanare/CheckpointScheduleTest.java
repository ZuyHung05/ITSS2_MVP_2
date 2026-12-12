package com.hanare;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@ActiveProfiles("test")
class CheckpointScheduleTest {
    @Autowired JdbcTemplate db;
    @Autowired CheckpointController controller;

    @Test @Transactional
    void onlyLeadSetsOneWeeklySchedule() {
        UUID workspace = UUID.randomUUID();
        UUID lead = UUID.fromString("10000000-0000-4000-8000-000000000001");
        UUID member = UUID.fromString("10000000-0000-4000-8000-000000000002");
        db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES (?,?,?)", workspace, "Schedule test", lead);
        db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES (?,?,'MEMBER')", workspace, member);
        var leadAuth = new UsernamePasswordAuthenticationToken(lead, null, List.of());
        var memberAuth = new UsernamePasswordAuthenticationToken(member, null, List.of());
        var input = new CheckpointScheduleInput(5, "23:59", "Asia/Ho_Chi_Minh");
        assertThrows(ResponseStatusException.class, () -> controller.schedule(workspace, input, memberAuth));
        var first = controller.schedule(workspace, input, leadAuth);
        var second = controller.schedule(workspace, input, leadAuth);
        assertEquals(first.get("id"), second.get("id"));
        assertEquals(1, db.queryForObject("SELECT count(*) FROM checkpoint WHERE workspace_id=?", Integer.class, workspace));
        assertThrows(ResponseStatusException.class, () -> controller.schedule(workspace,
            new CheckpointScheduleInput(4, "23:59", "Asia/Ho_Chi_Minh"), leadAuth));
    }
}
