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
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.core.env.Environment;

@SpringBootTest
@ActiveProfiles("test")
class SlackDeliveryTest {
    @Autowired SlackChannelController channels;@Autowired SlackDeliveryWorker worker;@Autowired JdbcTemplate db;@Autowired Phase2JpaRepository repository;
    @Autowired TransactionTemplate transactions;@Autowired Environment environment;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    @Test @Transactional void fakeAdapterSendsOneDeliveryWithoutWebhookSecret(){
        channels.put(W,new SlackChannelSlackInput("test-channel",true),new UsernamePasswordAuthenticationToken(TL,null,List.of()));
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO notification_delivery(id,workspace_id,event_key,channel,destination_key,status) VALUES(?,?,?,'SLACK','test-channel','PENDING')",id,W,"checkpoint:50000000-0000-4000-8000-000000000002:reminder");
        worker.deliver(id);worker.deliver(id);
        assertEquals("SENT",db.queryForObject("SELECT status FROM notification_delivery WHERE id=?",String.class,id));
        assertEquals(1,db.queryForObject("SELECT attempt_count FROM notification_delivery WHERE id=?",Integer.class,id));
    }
    @Test @Transactional void failedDeliveryRetriesAndUnknownDoesNotAutoRetry(){
        UUID failed=UUID.randomUUID(),unknown=UUID.randomUUID();
        String event="checkpoint:50000000-0000-4000-8000-000000000002:reminder";
        db.update("INSERT INTO notification_delivery(id,workspace_id,event_key,channel,destination_key,status) VALUES(?,?,?,'SLACK',?,'PENDING')",failed,W,event,"fail-"+failed);
        db.update("INSERT INTO notification_delivery(id,workspace_id,event_key,channel,destination_key,status) VALUES(?,?,?,'SLACK',?,'PENDING')",unknown,W,event,"unknown-"+unknown);
        var failure=new SlackDeliveryWorker(repository,transactions,environment){@Override protected int send(UUID w,String destination){return 503;}};
        var success=new SlackDeliveryWorker(repository,transactions,environment){@Override protected int send(UUID w,String destination){return 200;}};
        var ambiguous=new SlackDeliveryWorker(repository,transactions,environment){@Override protected int send(UUID w,String destination) throws Exception{throw new java.net.http.HttpTimeoutException("timeout");}};
        failure.deliver(failed);
        assertEquals("FAILED",db.queryForObject("SELECT status FROM notification_delivery WHERE id=?",String.class,failed));
        db.update("UPDATE notification_delivery SET next_attempt_at=now()-interval '1 second' WHERE id=?",failed);
        success.deliver(failed);
        assertEquals("SENT",db.queryForObject("SELECT status FROM notification_delivery WHERE id=?",String.class,failed));
        assertEquals(2,db.queryForObject("SELECT attempt_count FROM notification_delivery WHERE id=?",Integer.class,failed));
        ambiguous.deliver(unknown);
        assertEquals("UNKNOWN",db.queryForObject("SELECT status FROM notification_delivery WHERE id=?",String.class,unknown));
        success.deliver(unknown);
        assertEquals(1,db.queryForObject("SELECT attempt_count FROM notification_delivery WHERE id=?",Integer.class,unknown));
    }
}
