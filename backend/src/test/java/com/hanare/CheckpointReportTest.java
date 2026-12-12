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

import java.time.Instant;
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
class CheckpointReportTest {
    @Autowired CheckpointReportController api;
    @Autowired TaskSubmissionController submissions;
    @Autowired TaskReviewController reviews;
    @Autowired JdbcTemplate db;
    static final UUID WORKSPACE=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID CHECKPOINT=UUID.fromString("50000000-0000-4000-8000-000000000002");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static UsernamePasswordAuthenticationToken as(UUID user) { return new UsernamePasswordAuthenticationToken(user,null,List.of()); }

    @Test @Transactional
    void reportAndSnapshotPreserveMissingVersusEvidence() {
        var before=api.report(WORKSPACE,CHECKPOINT,as(MEMBER));
        assertFalse((Boolean)before.get("notRequired"));
        @SuppressWarnings("unchecked") var tasks=(List<java.util.Map<String,Object>>)before.get("items");
        assertTrue(tasks.stream().anyMatch(t->t.get("title").equals("Open support task")));
        var entry=new CheckpointReportItem(UUID.fromString("60000000-0000-4000-8000-000000000005"),"NOT_FINISHED","Work in progress",null,null);
        var saved=api.submit(WORKSPACE,CHECKPOINT,new CheckpointReportReportInput(0L,List.of(entry)),as(MEMBER));
        assertEquals("SUBMITTED",saved.get("status"));
        assertEquals(true,saved.get("complete"));
        db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,
              difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
            VALUES(?,?,?,'Task added after report',now(),now()+interval '4 days',now()+interval '4 days',
              'EASY','APPROVED','TODO',?,?)
            """,UUID.randomUUID(),WORKSPACE,UUID.fromString("40000000-0000-4000-8000-000000000001"),MEMBER,MEMBER);
        assertEquals(false,api.report(WORKSPACE,CHECKPOINT,as(MEMBER)).get("complete"));
        assertThrows(ResponseStatusException.class,()->api.submit(WORKSPACE,CHECKPOINT,new CheckpointReportReportInput(0L,List.of(entry)),as(MEMBER)));
        api.captureAtClose(WORKSPACE,CHECKPOINT,Instant.now().plusSeconds(8*86400));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM checkpoint_report_task WHERE task_id=? AND plan_snapshot IS NOT NULL AND captured_at IS NOT NULL",Integer.class,entry.taskId()));
        assertEquals("SUBMITTED",db.queryForObject("SELECT status FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",String.class,CHECKPOINT,MEMBER));
        db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",CHECKPOINT);
        db.update("UPDATE task SET title='Changed after close' WHERE id=?",entry.taskId());
        var historical=api.report(WORKSPACE,CHECKPOINT,as(MEMBER));
        @SuppressWarnings("unchecked") var snapshot=(List<java.util.Map<String,Object>>)historical.get("items");
        assertTrue(snapshot.stream().anyMatch(t->"Open support task".equals(t.get("title"))));
        assertEquals(1,api.reports(WORKSPACE,CHECKPOINT,as(TL)).stream().filter(r->MEMBER.equals(r.get("userId"))).count());
        assertTrue((Boolean)api.report(WORKSPACE,CHECKPOINT,as(TL)).get("notRequired"));
    }
    @Test @Transactional void submissionReplayKeepsOneLogicalReport(){
        var entry=new CheckpointReportItem(UUID.fromString("60000000-0000-4000-8000-000000000005"),"NOT_FINISHED","In progress",null,null);
        var input=new CheckpointReportReportInput(0L,List.of(entry));
        String key=UUID.randomUUID().toString();
        var first=api.submitHttp(WORKSPACE,CHECKPOINT,key,input,as(MEMBER));
        var again=api.submitHttp(WORKSPACE,CHECKPOINT,key,input,as(MEMBER));
        assertEquals("SUBMITTED",first.get("status"));assertEquals("SUBMITTED",again.get("status"));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",Integer.class,CHECKPOINT,MEMBER));
        assertThrows(ResponseStatusException.class,()->api.submitHttp(WORKSPACE,CHECKPOINT,key,new CheckpointReportReportInput(0L,List.of()),as(MEMBER)));
    }

    @Test void legacyCheckpointDoesNotInventMissingPlanSnapshot(){
        UUID oldCheckpoint=UUID.fromString("50000000-0000-4000-8000-000000000001");
        var historical=api.report(WORKSPACE,oldCheckpoint,as(MEMBER));
        @SuppressWarnings("unchecked") var items=(List<java.util.Map<String,Object>>)historical.get("items");
        assertTrue(items.stream().anyMatch(item->Boolean.TRUE.equals(item.get("legacyIncomplete"))));
        assertTrue(items.stream().anyMatch(item->item.get("title")==null));
    }

    @Test @Transactional void missingReportDoesNotBlockReviewOfRealEvidence(){
        UUID task=UUID.fromString("60000000-0000-4000-8000-000000000005");
        var submitted=submissions.submit(WORKSPACE,task,UUID.randomUUID().toString(),
            new TaskSubmissionSubmissionInput(0L,"Result exists","https://example.test/result"),as(MEMBER));
        UUID submission=(UUID)submitted.get("submissionId");
        api.captureAtClose(WORKSPACE,CHECKPOINT,Instant.now().plusSeconds(8*86400));
        db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",CHECKPOINT);
        assertEquals("MISSING",db.queryForObject("SELECT status FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",String.class,CHECKPOINT,MEMBER));
        assertEquals(submission,db.queryForObject("""
            SELECT rt.submission_id FROM checkpoint_report_task rt JOIN checkpoint_report r ON r.id=rt.report_id
            WHERE r.checkpoint_id=? AND r.user_id=? AND rt.task_id=?
            """,UUID.class,CHECKPOINT,MEMBER,task));
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,task);
        var accepted=reviews.review(WORKSPACE,submission,UUID.randomUUID().toString(),
            new TaskReviewReviewInput(version,"ACCEPTED",null,null),as(TL));
        assertEquals("DONE",accepted.get("workStatus"));
        assertEquals("MISSING",db.queryForObject("SELECT status FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",String.class,CHECKPOINT,MEMBER));
    }
    @Test @Transactional void emptyMemberCheckpointIsNotRequiredAndHandoffUsesCurrentAssignee(){
        UUID empty=UUID.randomUUID(),checkpoint=UUID.randomUUID();
        db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES(?, 'Empty report workspace', ?)",empty,TL);
        db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER')",empty,MEMBER);
        db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?, ?,now()-interval '1 day',now()+interval '6 days','UTC','OPEN')",checkpoint,empty);
        assertEquals(true,api.report(empty,checkpoint,as(MEMBER)).get("notRequired"));
        UUID helper=UUID.fromString("10000000-0000-4000-8000-000000000003");
        var helperReport=api.report(WORKSPACE,CHECKPOINT,as(helper));
        @SuppressWarnings("unchecked") var helperTasks=(List<java.util.Map<String,Object>>)helperReport.get("items");
        assertTrue(helperTasks.stream().anyMatch(t->"Transferred to helper".equals(t.get("title"))));
        var originalReport=api.report(WORKSPACE,CHECKPOINT,as(MEMBER));
        @SuppressWarnings("unchecked") var originalTasks=(List<java.util.Map<String,Object>>)originalReport.get("items");
        assertFalse(originalTasks.stream().anyMatch(t->"Transferred to helper".equals(t.get("title"))));
    }
}
