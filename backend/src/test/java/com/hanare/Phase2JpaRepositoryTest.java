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
import java.sql.Timestamp;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
class Phase2JpaRepositoryTest {
    @Autowired Phase2JpaRepository repository;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");

    @Test @Transactional void nativeProjectionsAndJsonWritesKeepJdbcContract(){
        assertTrue(repository.queryForObject("SELECT count(*) FROM task WHERE workspace_id=?",Integer.class,W)>0);
        var task=repository.queryForMap("SELECT id,current_deadline_at AS \"currentDeadlineAt\" FROM task WHERE workspace_id=? ORDER BY id LIMIT 1",W);
        assertInstanceOf(UUID.class,task.get("id"));
        assertInstanceOf(Timestamp.class,task.get("currentDeadlineAt"));
        assertFalse(repository.queryForList("SELECT id FROM task WHERE workspace_id=? ORDER BY id LIMIT 2",UUID.class,W).isEmpty());
        UUID id=UUID.randomUUID();
        repository.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'TEST',?,?::jsonb)",
            id,W,TL,"jpa-test:"+id,"{\"taskId\":\"example\"}");
        assertEquals("example",repository.queryForObject("SELECT payload_json->>'taskId' FROM app_notification WHERE id=?",String.class,id));
    }
}
