package com.hanare;

import com.hanare.dto.request.TaskReviewReviewInput;
import com.hanare.dto.request.TaskSubmissionSubmissionInput;
import com.hanare.service.SlackClient;
import com.hanare.service.SlackBusinessEvents;
import com.hanare.service.SubmissionReviewService;
import com.hanare.service.TaskSubmissionService;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.support.TransactionTemplate;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest @ActiveProfiles("test")
class SlackBusinessEventTest {
    private static final UUID WORKSPACE=UUID.fromString("40000000-0000-4000-8000-000000000001");
    private static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    private static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    @Autowired JdbcTemplate db;
    @Autowired TaskSubmissionService submissions;
    @Autowired SubmissionReviewService reviews;
    @Autowired SlackClient client;
    @Autowired SlackBusinessEvents events;
    @Autowired TransactionTemplate transactions;
    @Test void sendsSubmittedAndReviewFeedbackAfterCommit() throws Exception {
        db.execute(Files.readString(Path.of("../.scratch/supabase_demo_slack_alert.sql")));
        db.update("DELETE FROM notification_logs WHERE workspace_id=?",WORKSPACE);
        db.update("UPDATE workspace SET slack_enabled=true,slack_channel_id='C12345678' WHERE id=?",WORKSPACE);
        db.update("UPDATE workspace_member SET slack_user_id='U12345678' WHERE workspace_id=? AND user_id=?",WORKSPACE,MEMBER);
        db.update("UPDATE workspace_member SET slack_user_id='U87654321' WHERE workspace_id=? AND user_id=?",WORKSPACE,TL);
        var calls=new AtomicInteger();
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        server.createContext("/api",exchange -> {
            calls.incrementAndGet();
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
            UUID task=UUID.fromString(db.queryForObject("SELECT id::text FROM task WHERE workspace_id=? AND title='Member nộp bài Slack'",String.class,WORKSPACE));
            Long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,task);
            submissions.submit(WORKSPACE,task,UUID.randomUUID().toString(),
                new TaskSubmissionSubmissionInput(version,"Đã hoàn thành","https://example.com/evidence"),
                new UsernamePasswordAuthenticationToken(MEMBER,null));
            UUID reviewTask=UUID.fromString(db.queryForObject("SELECT id::text FROM task WHERE workspace_id=? AND title='Duyệt kết quả Slack'",String.class,WORKSPACE));
            UUID reviewSubmission=UUID.fromString(db.queryForObject("SELECT id::text FROM task_submission WHERE task_id=?",String.class,reviewTask));
            Long reviewVersion=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,reviewTask);
            reviews.review(WORKSPACE,reviewSubmission,UUID.randomUUID().toString(),
                new TaskReviewReviewInput(reviewVersion,"ACCEPTED","Đạt yêu cầu",null),
                new UsernamePasswordAuthenticationToken(TL,null));
            for(int i=0;i<50&&calls.get()<2;i++) Thread.sleep(100);
            assertEquals(2,calls.get());
            assertEquals(1,db.queryForObject("SELECT count(*) FROM notification_logs WHERE workspace_id=? AND event_type='TASK_SUBMITTED' AND status='SENT'",Integer.class,WORKSPACE));
            assertEquals(1,db.queryForObject("SELECT count(*) FROM notification_logs WHERE workspace_id=? AND event_type='TASK_REVIEW_FEEDBACK' AND status='SENT'",Integer.class,WORKSPACE));
            UUID memberB=UUID.fromString("10000000-0000-4000-8000-000000000003");
            db.update("UPDATE workspace_member SET slack_user_id=NULL WHERE workspace_id=? AND user_id=?",WORKSPACE,memberB);
            transactions.executeWithoutResult(status ->
                events.publish(WORKSPACE,memberB,"SUPPORT_HANDOFF","demo-offer","Đề nghị hỗ trợ task"));
            for(int i=0;i<50&&calls.get()<3;i++) Thread.sleep(100);
            assertEquals(3,calls.get());
            assertEquals("C12345678",db.queryForObject("""
                SELECT target_channel FROM notification_logs WHERE workspace_id=? AND event_type='SUPPORT_HANDOFF'
                ORDER BY created_at DESC LIMIT 1
                """,String.class,WORKSPACE));
            transactions.executeWithoutResult(status -> {
                events.publish(WORKSPACE,memberB,"SUPPORT_HANDOFF","rolled-back-offer","Không được gửi");
                status.setRollbackOnly();
            });
            Thread.sleep(200);
            assertEquals(3,calls.get());
        } finally {
            server.stop(0);
            ReflectionTestUtils.setField(client,"enabled",false);
            ReflectionTestUtils.setField(client,"token","");
        }
    }
}
