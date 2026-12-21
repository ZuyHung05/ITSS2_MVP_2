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
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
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
class Phase2DeadlineAndSupportTest {
    @Autowired TaskPlanController plans;@Autowired TaskSupportPostController posts;@Autowired TaskDeadlineController deadlines;@Autowired JdbcTemplate db;
    @Autowired TaskSubmissionController submissions;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    static final UUID TASK=UUID.fromString("60000000-0000-4000-8000-000000000004");
    static UsernamePasswordAuthenticationToken as(UUID id){return new UsernamePasswordAuthenticationToken(id,null,List.of());}
    @Test @Transactional void pendingDeadlineLeavesEffectiveValueUntilLeadApproval(){
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,TASK);
        var before=db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,TASK);
        var proposed=OffsetDateTime.now().truncatedTo(ChronoUnit.MICROS).plusDays(6);
        var r=plans.proposeDeadline(W,TASK,new TaskPlanDeadlineProposalInput(version,proposed),as(MEMBER));
        assertEquals(409,assertThrows(ResponseStatusException.class,()->plans.proposeDeadline(W,TASK,
            new TaskPlanDeadlineProposalInput(version,proposed.plusDays(1)),as(MEMBER))).getStatusCode().value());
        assertEquals(409,assertThrows(ResponseStatusException.class,()->plans.proposeDeadline(W,TASK,
            new TaskPlanDeadlineProposalInput(version+100,proposed),as(MEMBER))).getStatusCode().value());
        assertEquals(before,db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,TASK));
        plans.approve(W,(UUID)r.get("revisionId"),as(TL));
        assertEquals(proposed.toInstant(),db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,TASK).toInstant());
        assertEquals(1,db.queryForObject("SELECT count(*) FROM task_deadline_event WHERE task_id=? AND kind='PLAN_APPROVED'",Integer.class,TASK));
    }
    @Test @Transactional void publicPostDoesNotCopyPrivateReason(){
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,TASK);
        var before=db.queryForMap("SELECT current_assignee_user_id,current_deadline_at,points_percent FROM task WHERE id=?",TASK);
        var r=posts.publish(W,TASK,new TaskSupportPostPostInput(version,"Public request for task support"),as(TL));
        assertEquals("OPEN",r.get("status"));
        assertEquals(0,r.get("version"));
        assertEquals(1,r.get("scopeRevision"));
        assertEquals("Public request for task support",db.queryForObject("SELECT public_description FROM support_post WHERE task_id=?",String.class,TASK));
        var after=db.queryForMap("SELECT current_assignee_user_id,current_deadline_at,points_percent FROM task WHERE id=?",TASK);
        assertEquals(before,after);
        assertThrows(ResponseStatusException.class,()->posts.publish(W,TASK,new TaskSupportPostPostInput(version,"Another public request"),as(TL)));
    }
    @Test @Transactional void followUpUsesClosedCheckpointAndPreservesDeadlineHistory(){
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,TASK);
        var oldDeadline=db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,TASK);
        var next=OffsetDateTime.now().truncatedTo(ChronoUnit.MICROS).plusDays(2);
        var result=deadlines.followUp(W,TASK,new TaskDeadlineFollowUpInput(version,next,"Confirmed unfinished task"),as(TL));
        assertEquals(TASK,result.get("taskId"));
        assertEquals(next.toInstant(),db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,TASK).toInstant());
        assertEquals(oldDeadline.toInstant(),db.queryForObject("SELECT old_deadline_at FROM task_deadline_event WHERE id=?",java.sql.Timestamp.class,result.get("deadlineEvent")).toInstant());
        assertEquals(result.get("deadlineEvent"),deadlines.history(W,TASK,as(TL)).get(0).get("id"));
    }
    @Test @Transactional void fullPlanProposalDoesNotChangeApprovedBaselineBeforeDecision(){
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,TASK);
        var start=OffsetDateTime.now().minusDays(2);
        var deadline=OffsetDateTime.now().plusDays(5);
        var proposal=new TaskPlanPlanProposalInput(version,"Updated title","Updated description","Updated criteria",start,deadline,"HARD");
        var r=plans.proposePlan(W,TASK,proposal,as(MEMBER));
        assertNotNull(db.queryForObject("SELECT baseline_json::text FROM task_plan_revision WHERE id=?",String.class,r.get("revisionId")));
        assertEquals("Overdue and needs help",db.queryForObject("SELECT title FROM task WHERE id=?",String.class,TASK));
        assertEquals("APPROVED",db.queryForObject("SELECT plan_status FROM task WHERE id=?",String.class,TASK));
        plans.approve(W,(UUID)r.get("revisionId"),as(TL));
        assertEquals("Updated title",db.queryForObject("SELECT title FROM task WHERE id=?",String.class,TASK));
        assertEquals("APPROVED",db.queryForObject("SELECT plan_status FROM task WHERE id=?",String.class,TASK));
    }
    @Test void submittedAndDoneTasksCannotProposeDeadline(){
        var input=new TaskPlanDeadlineProposalInput(0L,OffsetDateTime.now().plusDays(4));
        UUID submitted=UUID.fromString("60000000-0000-4000-8000-000000000007");
        UUID done=UUID.fromString("60000000-0000-4000-8000-000000000009");
        UUID helper=UUID.fromString("10000000-0000-4000-8000-000000000004");
        assertEquals(409,assertThrows(ResponseStatusException.class,()->plans.proposeDeadline(W,submitted,input,as(helper))).getStatusCode().value());
        assertEquals(409,assertThrows(ResponseStatusException.class,()->plans.proposeDeadline(W,done,input,as(helper))).getStatusCode().value());
    }
    @Test @Transactional void pendingDeadlineProposalDoesNotChangeSubmissionSnapshot(){
        UUID task=UUID.fromString("60000000-0000-4000-8000-000000000005");
        var original=db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,task);
        var pending=plans.proposeDeadline(W,task,new TaskPlanDeadlineProposalInput(0L,OffsetDateTime.now().plusDays(6)),as(MEMBER));
        var sent=submissions.submit(W,task,UUID.randomUUID().toString(),new TaskSubmissionSubmissionInput(
            0L,"Evidence under approved deadline","https://example.test/pending-plan"),as(MEMBER));
        assertEquals(original,db.queryForObject("SELECT deadline_at_submission FROM task_submission WHERE id=?",java.sql.Timestamp.class,sent.get("submissionId")));
        assertEquals("PENDING_APPROVAL",db.queryForObject("SELECT status FROM task_plan_revision WHERE id=?",String.class,pending.get("revisionId")));
    }
}
