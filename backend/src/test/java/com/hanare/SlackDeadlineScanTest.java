package com.hanare;

import com.hanare.service.DeadlineNotificationService;
import com.hanare.service.SlackClient;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest @ActiveProfiles("test")
class SlackDeadlineScanTest {
    private static final UUID WORKSPACE=UUID.fromString("40000000-0000-4000-8000-000000000001");
    @Autowired JdbcTemplate db;
    @Autowired DeadlineNotificationService deadlines;
    @Autowired SlackClient client;
    @Test void normalScanDeduplicatesAndDemoRunsIndependently() throws Exception {
        db.execute(Files.readString(Path.of("../.scratch/supabase_demo_slack_alert.sql")));
        db.update("UPDATE workspace SET slack_enabled=true,slack_channel_id='C12345678' WHERE id=?",WORKSPACE);
        db.update("UPDATE workspace_member SET slack_user_id='U12345678' WHERE workspace_id=? AND user_id=(SELECT id FROM users WHERE email='member1@hanare.local')",WORKSPACE);
        db.update("UPDATE workspace_member SET slack_user_id=NULL WHERE workspace_id=? AND user_id=(SELECT id FROM users WHERE email='member2@hanare.local')",WORKSPACE);
        db.update("DELETE FROM notification_logs WHERE workspace_id=?",WORKSPACE);
        var calls=new AtomicInteger();
        var channels=new java.util.concurrent.ConcurrentHashMap<String,AtomicInteger>();
        var messages=new java.util.concurrent.CopyOnWriteArrayList<String>();
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        server.createContext("/api",exchange -> {
            calls.incrementAndGet();
            var payload=new com.fasterxml.jackson.databind.ObjectMapper().readTree(exchange.getRequestBody().readAllBytes());
            String channel=payload.path("channel").asText();
            channels.computeIfAbsent(channel,ignored -> new AtomicInteger()).incrementAndGet();
            messages.add(payload.path("text").asText());
            byte[] response="{\"ok\":true}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200,response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        server.start();
        ReflectionTestUtils.setField(client,"enabled",true);
        ReflectionTestUtils.setField(client,"token","xoxb-test");
        ReflectionTestUtils.setField(client,"url","http://127.0.0.1:"+server.getAddress().getPort()+"/api");
        try {
            Instant now=Instant.now();
            var first=deadlines.scan(WORKSPACE,now,"MANUAL",false,UUID.fromString("10000000-0000-4000-8000-000000000001"));
            assertEquals(5,first.get("sent"));
            var repeat=deadlines.scan(WORKSPACE,now,"MANUAL",false,UUID.fromString("10000000-0000-4000-8000-000000000001"));
            assertEquals(5,repeat.get("duplicates"));
            var demo=deadlines.scan(WORKSPACE,now,"MANUAL",true,UUID.fromString("10000000-0000-4000-8000-000000000001"));
            assertEquals(5,demo.get("sent"));
            var demoAgain=deadlines.scan(WORKSPACE,now,"MANUAL",true,UUID.fromString("10000000-0000-4000-8000-000000000001"));
            assertEquals(5,demoAgain.get("sent"));
            assertNotEquals(demo.get("runId"),demoAgain.get("runId"));
            assertEquals(15,calls.get());
            assertEquals(3,channels.get("U12345678").get());
            assertEquals(12,channels.get("C12345678").get());
            assertTrue(messages.stream().anyMatch(message -> message.contains("Công việc quá hạn: Task quá hạn B")));
            assertTrue(messages.stream().anyMatch(message -> message.contains("Kỳ báo cáo")));
            for(String event:new String[]{"TASK_OVERDUE","CHECKPOINT_DUE_SOON","CHECKPOINT_OVERDUE"}) {
                assertTrue(db.queryForObject("SELECT count(*) FROM notification_logs WHERE workspace_id=? AND event_type=? AND status='SENT'",
                    Integer.class,WORKSPACE,event)>0);
            }
        } finally {
            server.stop(0);
            ReflectionTestUtils.setField(client,"enabled",false);
            ReflectionTestUtils.setField(client,"token","");
        }
    }
}
