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
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@ActiveProfiles("test")
class NotificationServiceTest {
    @Autowired NotificationService notifications;
    @Autowired JdbcTemplate db;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID OTHER=UUID.fromString("20000000-0000-4000-8000-000000009999");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");

    @Test @Transactional void recipientCanReadOnlyOwnNotification(){
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'TEST',?,?::jsonb)",
            id,W,MEMBER,"test:"+id,"{\"taskId\":\"example\"}");
        var rows=notifications.list(W,MEMBER);
        assertTrue(rows.stream().anyMatch(n->id.equals(n.get("id"))&&String.valueOf(n.get("payload")).contains("taskId")));
        assertFalse(notifications.list(W,TL).stream().anyMatch(n->id.equals(n.get("id"))));
        assertEquals(404,assertThrows(ResponseStatusException.class,()->notifications.read(W,id,TL)).getStatusCode().value());
        notifications.read(W,id,MEMBER);
        assertNotNull(db.queryForObject("SELECT read_at FROM app_notification WHERE id=?",java.sql.Timestamp.class,id));
        assertEquals(HttpStatus.NOT_FOUND,assertThrows(ResponseStatusException.class,()->notifications.list(OTHER,MEMBER)).getStatusCode());
    }

    @Test @Transactional void onlyLeadCanConfigureWorkspaceSlackChannel(){
        String key="phase2-test-"+UUID.randomUUID();
        assertEquals(403,assertThrows(ResponseStatusException.class,()->notifications.configureSlackChannel(W,new SlackChannelSlackInput(key,true),MEMBER)).getStatusCode().value());
        var result=notifications.configureSlackChannel(W,new SlackChannelSlackInput(key,true),TL);
        assertEquals(key,result.get("destinationKey"));
        assertEquals(key,notifications.slackChannel(W,TL).get("destinationKey"));
        assertEquals(403,assertThrows(ResponseStatusException.class,()->notifications.slackChannel(W,MEMBER)).getStatusCode().value());
    }
}
