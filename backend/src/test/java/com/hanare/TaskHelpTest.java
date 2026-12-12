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
class TaskHelpTest {
    @Autowired TaskHelpController api;@Autowired JdbcTemplate db;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000003");
    static final UUID HELPER=UUID.fromString("10000000-0000-4000-8000-000000000004");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static final UUID TASK=UUID.fromString("60000000-0000-4000-8000-000000000006");
    static UsernamePasswordAuthenticationToken as(UUID id){return new UsernamePasswordAuthenticationToken(id,null,List.of());}
    @Test @Transactional void privateReasonStaysWithRequesterAndLead(){
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,TASK);
        var r=api.ask(W,TASK,new TaskHelpHelpInput(version,"Private blocker","Pair programming"),as(MEMBER));
        assertEquals("OPEN",r.get("status"));
        assertEquals(1,api.forTask(W,TASK,as(MEMBER)).size());
        assertEquals(0,api.forTask(W,TASK,as(HELPER)).size());
        assertEquals(1,api.forTask(W,TASK,as(TL)).size());
        assertTrue(api.own(W,as(MEMBER)).stream().anyMatch(h->r.get("helpRequestId").equals(h.get("id"))));
        assertFalse(api.own(W,as(HELPER)).stream().anyMatch(h->r.get("helpRequestId").equals(h.get("id"))));
        assertTrue(api.own(W,as(TL)).stream().anyMatch(h->r.get("helpRequestId").equals(h.get("id"))));
        assertThrows(ResponseStatusException.class,()->api.ask(W,TASK,new TaskHelpHelpInput(version,"Again","Pair"),as(MEMBER)));
        assertEquals("RESOLVED",api.resolve(W,(UUID)r.get("helpRequestId"),as(TL)).get("status"));
        assertEquals("RESOLVED",db.queryForObject("SELECT status FROM help_request WHERE id=?",String.class,r.get("helpRequestId")));
    }
    @Test void submittedAndDoneCannotAskHelp(){
        UUID submitted=UUID.fromString("60000000-0000-4000-8000-000000000007");
        UUID done=UUID.fromString("60000000-0000-4000-8000-000000000009");
        var input=new TaskHelpHelpInput(0L,"Private","Help");
        assertThrows(ResponseStatusException.class,()->api.ask(W,submitted,input,as(HELPER)));
        assertThrows(ResponseStatusException.class,()->api.ask(W,done,input,as(HELPER)));
    }
    @Test @Transactional void sameKeyReturnsSameHelpWithoutDuplicate(){
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,TASK);
        var input=new TaskHelpHelpInput(version,"Private blocker","Pair programming");
        String key=UUID.randomUUID().toString();
        var first=api.askHttp(W,TASK,key,input,as(MEMBER));
        var again=api.askHttp(W,TASK,key,input,as(MEMBER));
        assertEquals(first.get("helpRequestId").toString(),again.get("helpRequestId").toString());
        assertEquals(1,db.queryForObject("SELECT count(*) FROM help_request WHERE task_id=? AND requester_id=?",Integer.class,TASK,MEMBER));
        assertThrows(ResponseStatusException.class,()->api.askHttp(W,TASK,key,new TaskHelpHelpInput(version,"Changed","Pair"),as(MEMBER)));
    }
}
