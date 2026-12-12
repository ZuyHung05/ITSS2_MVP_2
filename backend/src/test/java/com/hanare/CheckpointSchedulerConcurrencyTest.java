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
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.server.ResponseStatusException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest
@ActiveProfiles("test")
class CheckpointSchedulerConcurrencyTest {
    @Autowired JdbcTemplate db;
    @Autowired Phase2JpaRepository repository;
    @Autowired TransactionTemplate transactions;
    @Autowired CheckpointController checkpoints;
    @Autowired CheckpointReportController reports;
    @Autowired ObjectMapper json;

    @Test
    void concurrentTicksCloseOnceAndCreateOneSummary() throws Exception {
        UUID workspace=UUID.randomUUID(),expired=UUID.randomUUID();
        UUID lead=UUID.fromString("10000000-0000-4000-8000-000000000001");
        Instant now=Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MILLIS);
        transactions.executeWithoutResult(status->{
            db.update("INSERT INTO workspace(id,name,tl_user_id,timezone_id,checkpoint_weekday,checkpoint_local_time) VALUES(?,?,?,'UTC',5,'23:59:00')",workspace,"Concurrent scheduler",lead);
            db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?,?,?,?, 'UTC','OPEN')",expired,workspace,Timestamp.from(now.minusSeconds(7*86400)),Timestamp.from(now.minusSeconds(1)));
        });
        var scheduler=new CheckpointScheduler(repository,transactions,checkpoints,reports,Clock.fixed(now,ZoneOffset.UTC));
        var workers=Executors.newFixedThreadPool(2);
        var start=new CountDownLatch(1);
        try {
            var a=workers.submit(()->{start.await();transactions.executeWithoutResult(s->scheduler.processWorkspace(workspace));return null;});
            var b=workers.submit(()->{start.await();transactions.executeWithoutResult(s->scheduler.processWorkspace(workspace));return null;});
            start.countDown();a.get(10,TimeUnit.SECONDS);b.get(10,TimeUnit.SECONDS);
            assertEquals("CLOSED",db.queryForObject("SELECT status FROM checkpoint WHERE id=?",String.class,expired));
            assertEquals(1,db.queryForObject("SELECT count(*) FROM app_notification WHERE workspace_id=? AND type='CHECKPOINT_CLOSED'",Integer.class,workspace));
            assertEquals(1,db.queryForObject("SELECT count(*) FROM checkpoint WHERE workspace_id=? AND status='OPEN'",Integer.class,workspace));
        } finally {
            workers.shutdownNow();
            transactions.executeWithoutResult(s->{
                db.update("DELETE FROM app_notification WHERE workspace_id=?",workspace);
                db.update("DELETE FROM notification_delivery WHERE workspace_id=?",workspace);
                db.update("DELETE FROM checkpoint WHERE workspace_id=?",workspace);
                db.update("DELETE FROM workspace WHERE id=?",workspace);
            });
        }
    }

    @Test
    void reportAndCloseRaceProducesOneConsistentSnapshot() throws Exception {
        UUID workspace=UUID.randomUUID(),checkpoint=UUID.randomUUID(),module=UUID.randomUUID(),task=UUID.randomUUID();
        UUID lead=UUID.fromString("10000000-0000-4000-8000-000000000001");
        UUID member=UUID.fromString("10000000-0000-4000-8000-000000000002");
        Instant close=Instant.now().plusSeconds(86400).truncatedTo(java.time.temporal.ChronoUnit.MILLIS);
        transactions.executeWithoutResult(s->{
            db.update("INSERT INTO workspace(id,name,tl_user_id,timezone_id,checkpoint_weekday,checkpoint_local_time) VALUES(?,?,?,'UTC',5,'23:59:00')",workspace,"Report close race",lead);
            db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER')",workspace,member);
            db.update("INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(?,?, 'Race module', ?)",module,workspace,member);
            db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?,?,?,?, 'UTC','OPEN')",checkpoint,workspace,Timestamp.from(close.minusSeconds(7*86400)),Timestamp.from(close));
            db.update("""
                INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,
                  difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
                VALUES(?,?,?,'Race task',?,?,?,'EASY','APPROVED','TODO',?,?)
                """,task,workspace,module,Timestamp.from(close.minusSeconds(6*86400)),Timestamp.from(close.minusSeconds(3600)),Timestamp.from(close.minusSeconds(3600)),member,member);
        });
        var report=new CheckpointReportController(repository,json,Clock.fixed(close.minusSeconds(1),ZoneOffset.UTC));
        var scheduler=new CheckpointScheduler(repository,transactions,checkpoints,reports,Clock.fixed(close,ZoneOffset.UTC));
        var memberAuth=new UsernamePasswordAuthenticationToken(member,null,List.of());
        var input=new CheckpointReportReportInput(0L,List.of(new CheckpointReportItem(task,"NOT_FINISHED","In progress",null,null)));
        var workers=Executors.newFixedThreadPool(2);
        var start=new CountDownLatch(1);
        try {
            var submitted=workers.submit(()->{start.await();try{return transactions.execute(s->report.submit(workspace,checkpoint,input,memberAuth)).get("status").toString();}
                catch(ResponseStatusException ex){if(ex.getStatusCode().value()==409)return "CONFLICT";throw ex;}});
            var closed=workers.submit(()->{start.await();transactions.executeWithoutResult(s->scheduler.processWorkspace(workspace));return null;});
            start.countDown();String outcome=submitted.get(10,TimeUnit.SECONDS);closed.get(10,TimeUnit.SECONDS);
            assertTrue(List.of("SUBMITTED","CONFLICT").contains(outcome));
            assertEquals("CLOSED",db.queryForObject("SELECT status FROM checkpoint WHERE id=?",String.class,checkpoint));
            assertEquals(1,db.queryForObject("SELECT count(*) FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",Integer.class,checkpoint,member));
            assertEquals(outcome.equals("SUBMITTED")?"SUBMITTED":"MISSING",
                db.queryForObject("SELECT status FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",String.class,checkpoint,member));
            assertEquals(1,db.queryForObject("""
                SELECT count(*) FROM checkpoint_report_task rt JOIN checkpoint_report r ON r.id=rt.report_id
                WHERE r.checkpoint_id=? AND rt.task_id=? AND rt.plan_snapshot IS NOT NULL AND rt.captured_at IS NOT NULL
                """,Integer.class,checkpoint,task));
        } finally {
            workers.shutdownNow();
            transactions.executeWithoutResult(s->{
                db.update("DELETE FROM app_notification WHERE workspace_id=?",workspace);
                db.update("DELETE FROM checkpoint_report WHERE checkpoint_id IN (SELECT id FROM checkpoint WHERE workspace_id=?)",workspace);
                db.update("DELETE FROM task WHERE workspace_id=?",workspace);
                db.update("DELETE FROM module WHERE workspace_id=?",workspace);
                db.update("DELETE FROM checkpoint WHERE workspace_id=?",workspace);
                db.update("DELETE FROM workspace WHERE id=?",workspace);
            });
        }
    }
}
