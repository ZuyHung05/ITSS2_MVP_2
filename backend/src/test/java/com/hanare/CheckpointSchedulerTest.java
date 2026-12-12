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

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest
@ActiveProfiles("test")
class CheckpointSchedulerTest {
    @Autowired JdbcTemplate db;
    @Autowired Phase2JpaRepository repository;
    @Autowired TransactionTemplate transactions;
    @Autowired CheckpointController controller;
    @Autowired CheckpointReportController reports;

    @Test @Transactional
    void reminderAndCloseAreDeduplicatedAndReachLead() {
        Instant now=Instant.now();
        UUID workspace=UUID.randomUUID(), checkpoint=UUID.randomUUID(), module=UUID.randomUUID(), task=UUID.randomUUID();
        UUID lead=UUID.fromString("10000000-0000-4000-8000-000000000001");
        UUID member=UUID.fromString("10000000-0000-4000-8000-000000000002");
        db.update("INSERT INTO workspace(id,name,tl_user_id,checkpoint_weekday,checkpoint_local_time) VALUES(?,?,?,5,?)",workspace,"Scheduler test",lead,java.sql.Time.valueOf(LocalTime.NOON));
        db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER')",workspace,member);
        db.update("INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(?,?, 'Reminder module', ?)",module,workspace,member);
        db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,
              difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
            VALUES(?,?,?,'Task due during reminder',?,?,?,'EASY','APPROVED','TODO',?,?)
            """,task,workspace,module,Timestamp.from(now.minusSeconds(1800)),Timestamp.from(now.plusSeconds(3600)),Timestamp.from(now.plusSeconds(3600)),member,member);
        db.update("INSERT INTO workspace_slack_channel(workspace_id,destination_key,enabled) VALUES(?,'scheduler-test',true)",workspace);
        db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?,?,?,?,?,'OPEN')",checkpoint,workspace,Timestamp.from(now.minusSeconds(3600)),Timestamp.from(now.plusSeconds(3*3600)),"Asia/Ho_Chi_Minh");
        var scheduler=new CheckpointScheduler(repository,transactions,controller,reports,Clock.fixed(now,ZoneId.of("UTC")));
        scheduler.processWorkspace(workspace);
        scheduler.processWorkspace(workspace);
        assertEquals(2,db.queryForObject("SELECT count(*) FROM app_notification WHERE workspace_id=? AND type='CHECKPOINT_REMINDER'",Integer.class,workspace));
        assertEquals(0,db.queryForObject("SELECT count(*) FROM app_notification WHERE workspace_id=? AND type LIKE '%DEADLINE%'",Integer.class,workspace));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM notification_delivery WHERE workspace_id=?",Integer.class,workspace));
        var afterClose=new CheckpointScheduler(repository,transactions,controller,reports,Clock.fixed(now.plusSeconds(3*3600+1),ZoneId.of("UTC")));
        afterClose.processWorkspace(workspace);
        afterClose.processWorkspace(workspace);
        assertEquals("CLOSED",db.queryForObject("SELECT status FROM checkpoint WHERE id=?",String.class,checkpoint));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM app_notification WHERE workspace_id=? AND type='CHECKPOINT_CLOSED' AND recipient_user_id=?",Integer.class,workspace,lead));
    }
    @Test @Transactional void restartCreatesMissedWeeklyCheckpointsWithRecoveryMarker(){
        UUID workspace=UUID.randomUUID(),historical=UUID.randomUUID();
        UUID module=UUID.randomUUID(),task=UUID.randomUUID();
        UUID lead=UUID.fromString("10000000-0000-4000-8000-000000000001");
        UUID member=UUID.fromString("10000000-0000-4000-8000-000000000002");
        ZoneId zone=ZoneId.of("Asia/Ho_Chi_Minh");Instant now=Instant.now();
        var local=now.atZone(zone);
        var nextClose=local.toLocalDate().with(java.time.temporal.TemporalAdjusters.nextOrSame(java.time.DayOfWeek.FRIDAY)).atTime(23,59).atZone(zone);
        if(!nextClose.toInstant().isAfter(now))nextClose=nextClose.plusWeeks(1);
        var old=nextClose.minusWeeks(3);
        db.update("INSERT INTO workspace(id,name,tl_user_id,checkpoint_weekday,checkpoint_local_time) VALUES(?,?,?,5,?)",workspace,"Recovery test",lead,java.sql.Time.valueOf(LocalTime.of(23,59)));
        db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER')",workspace,member);
        db.update("INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(?,?, 'Historical module', ?)",module,workspace,member);
        db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,difficulty,
              plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
            VALUES(?,?,?,'Historical task',?,?,?,'EASY','APPROVED','TODO',?,?)
            """,task,workspace,module,Timestamp.from(old.minusDays(1).toInstant()),
            Timestamp.from(old.plusDays(3).toInstant()),Timestamp.from(old.plusDays(3).toInstant()),member,member);
        db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?,?,?,?,?,'CLOSED')",historical,workspace,Timestamp.from(old.minusWeeks(1).toInstant()),Timestamp.from(old.toInstant()),zone.getId());
        var scheduler=new CheckpointScheduler(repository,transactions,controller,reports,Clock.fixed(now,ZoneId.of("UTC")));
        scheduler.processWorkspace(workspace);scheduler.processWorkspace(workspace);
        assertEquals(2,db.queryForObject("SELECT count(*) FROM checkpoint WHERE workspace_id=? AND recovered_late=true",Integer.class,workspace));
        assertEquals(2,db.queryForObject("SELECT count(*) FROM app_notification WHERE workspace_id=? AND type='CHECKPOINT_CLOSED'",Integer.class,workspace));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM checkpoint WHERE workspace_id=? AND status='OPEN'",Integer.class,workspace));
        assertEquals(0,db.queryForObject("SELECT count(*) FROM checkpoint_report_task rt JOIN checkpoint_report r ON r.id=rt.report_id JOIN checkpoint c ON c.id=r.checkpoint_id WHERE c.workspace_id=? AND c.recovered_late=true",Integer.class,workspace));
    }
}
