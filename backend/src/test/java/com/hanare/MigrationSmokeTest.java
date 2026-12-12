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


import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class MigrationSmokeTest {
    @Autowired JdbcTemplate jdbc;
    @Autowired ApiService api;
    @Autowired org.springframework.security.crypto.password.PasswordEncoder passwords;

    @Test
    void seedContainsCoreRecords() {
        assertEquals(6, jdbc.queryForObject("SELECT count(*) FROM users WHERE id::text LIKE '10000000-0000-4000-8000-00000000000_'", Integer.class));
        assertEquals(2, jdbc.queryForObject("SELECT count(*) FROM workspace WHERE id::text LIKE '20000000-0000-4000-8000-00000000000_'", Integer.class));
        assertEquals(11, jdbc.queryForObject("SELECT count(*) FROM task WHERE id::text LIKE '60000000-0000-4000-8000-0000000000__'", Integer.class));
        assertEquals(2, jdbc.queryForObject("SELECT count(*) FROM checkpoint WHERE id::text LIKE '50000000-0000-4000-8000-00000000000_'", Integer.class));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM point_ledger WHERE id='f0000000-0000-4000-8000-000000000001'", Integer.class));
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
    @Test
    void seedAccountsAndInvitationsAreUsable() {
        for (int n=1;n<=6;n++) {
            String id="10000000-0000-4000-8000-"+String.format("%012d",n);
            String hash=jdbc.queryForObject("SELECT password_hash FROM users WHERE id=?::uuid",String.class,id);
            org.junit.jupiter.api.Assertions.assertTrue(passwords.matches("Hanare@123",hash));
        }
        assertEquals(1,jdbc.queryForObject("SELECT count(*) FROM workspace_invitation WHERE status='PENDING' AND id='30000000-0000-4000-8000-000000000001'",Integer.class));
        assertEquals(1,jdbc.queryForObject("SELECT count(*) FROM workspace_invitation WHERE status='REVOKED' AND id='30000000-0000-4000-8000-000000000005'",Integer.class));
    }

    @Test
    @Transactional
    void invitationAcceptanceCreatesOneMember() {
        String mail="backend-"+java.util.UUID.randomUUID()+"@example.test";
        var registered=api.register(new ApiCredentials(mail,"Hanare@123","Backend Test"));
        java.util.UUID userId=(java.util.UUID)((java.util.Map<?,?>)registered.get("user")).get("id");
        var lead=new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(java.util.UUID.fromString("10000000-0000-4000-8000-000000000001"),null,java.util.List.of());
        var member=new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(userId,null,java.util.List.of());
        java.util.UUID workspace=java.util.UUID.fromString("20000000-0000-4000-8000-000000000001");
        var invitation=api.invite(workspace,new ApiEmailInput(mail),lead);
        String token=java.net.URI.create((String)invitation.get("inviteLink")).getQuery().substring(6);
        assertEquals(0,jdbc.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=?",Integer.class,workspace,userId));
        api.accept(new ApiTokenInput(token),member);
        assertEquals(1,jdbc.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=? AND role='MEMBER'",Integer.class,workspace,userId));
        assertEquals("ACCEPTED",jdbc.queryForObject("SELECT status FROM workspace_invitation WHERE id=?",String.class,invitation.get("id")));
        org.junit.jupiter.api.Assertions.assertThrows(org.springframework.web.server.ResponseStatusException.class,()->api.accept(new ApiTokenInput(token),member));
    }
}
