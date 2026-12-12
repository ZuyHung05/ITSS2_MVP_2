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
import java.time.Instant;
import java.sql.Timestamp;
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
class TaskSubmissionTest {
    @Autowired TaskSubmissionController api;
    @Autowired JdbcTemplate db;
    static final UUID WORKSPACE=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static UsernamePasswordAuthenticationToken as(UUID user) { return new UsernamePasswordAuthenticationToken(user,null,List.of()); }

    @Test @Transactional
    void earlySubmissionIsImmutableAndIdempotent() {
        UUID task=UUID.fromString("60000000-0000-4000-8000-000000000005");
        var input=new TaskSubmissionSubmissionInput(0L,"Completed output","https://example.test/pr/5");
        String key=UUID.randomUUID().toString();
        var first=api.submit(WORKSPACE,task,key,input,as(MEMBER));
        var replay=api.submit(WORKSPACE,task,key,input,as(MEMBER));
        assertEquals("SUBMITTED",first.get("workStatus"));
        assertEquals("SUBMITTED",replay.get("workStatus"));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM task_submission WHERE task_id=?",Integer.class,task));
        assertEquals(1,api.submissions(WORKSPACE,task,as(MEMBER)).size());
        assertEquals(1,db.queryForObject("SELECT count(*) FROM task_submission WHERE task_id=? AND plan_snapshot IS NOT NULL AND deadline_at_submission IS NOT NULL",Integer.class,task));
        assertThrows(ResponseStatusException.class,()->api.submit(WORKSPACE,task,UUID.randomUUID().toString(),input,as(MEMBER)));
        assertThrows(ResponseStatusException.class,()->api.submit(WORKSPACE,task,UUID.randomUUID().toString(),input,as(TL)));
    }

    @Test @Transactional
    void helperCanSubmitExistingHandoffButDoneIsLocked() {
        UUID helper=UUID.fromString("10000000-0000-4000-8000-000000000003");
        UUID task=UUID.fromString("60000000-0000-4000-8000-000000000006");
        var result=api.submit(WORKSPACE,task,UUID.randomUUID().toString(),
            new TaskSubmissionSubmissionInput(0L,"Helper result","https://example.test/helper"),as(helper));
        assertEquals("SUBMITTED",result.get("workStatus"));
        UUID done=UUID.fromString("60000000-0000-4000-8000-000000000009");
        assertThrows(ResponseStatusException.class,()->api.submit(WORKSPACE,done,UUID.randomUUID().toString(),
            new TaskSubmissionSubmissionInput(0L,"Again","https://example.test/again"),as(helper)));
        UUID submitted=UUID.fromString("60000000-0000-4000-8000-000000000007");
        assertEquals(409,assertThrows(ResponseStatusException.class,()->api.submit(WORKSPACE,submitted,UUID.randomUUID().toString(),
            new TaskSubmissionSubmissionInput(0L,"Again","https://example.test/again"),as(UUID.fromString("10000000-0000-4000-8000-000000000004")))).getStatusCode().value());
        assertEquals(403,assertThrows(ResponseStatusException.class,()->api.submit(WORKSPACE,task,UUID.randomUUID().toString(),
            new TaskSubmissionSubmissionInput(0L,"Wrong assignee","https://example.test/wrong"),as(MEMBER))).getStatusCode().value());
        UUID otherWorkspace=UUID.fromString("20000000-0000-4000-8000-000000000002");
        assertEquals(404,assertThrows(ResponseStatusException.class,()->api.submit(otherWorkspace,task,UUID.randomUUID().toString(),
            new TaskSubmissionSubmissionInput(0L,"Wrong Workspace","https://example.test/wrong"),as(helper))).getStatusCode().value());
    }
    @Test @Transactional void exactCloseBelongsToEarlierCheckpoint(){
        UUID w=UUID.randomUUID(),first=UUID.randomUUID(),second=UUID.randomUUID();
        Instant boundary=Instant.now().plusSeconds(86400).truncatedTo(java.time.temporal.ChronoUnit.MILLIS);
        db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES(?, 'Boundary test', ?)",w,TL);
        db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?,?,?,?,?,'OPEN')",first,w,Timestamp.from(boundary.minusSeconds(7*86400)),Timestamp.from(boundary),"Asia/Ho_Chi_Minh");
        db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?,?,?,?,?,'OPEN')",second,w,Timestamp.from(boundary),Timestamp.from(boundary.plusSeconds(7*86400)),"Asia/Ho_Chi_Minh");
        assertEquals(first,api.checkpointFor(w,boundary));
        assertEquals(second,api.checkpointFor(w,boundary.plusMillis(1)));
    }
}
