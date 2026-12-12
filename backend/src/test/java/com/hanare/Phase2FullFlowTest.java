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
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
class Phase2FullFlowTest {
    @Autowired TaskPlanController plans;@Autowired TaskSubmissionController submissions;
    @Autowired CheckpointReportController reports;@Autowired TaskReviewController reviews;@Autowired JdbcTemplate db;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID MODULE=UUID.fromString("40000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static UsernamePasswordAuthenticationToken as(UUID id){return new UsernamePasswordAuthenticationToken(id,null,List.of());}
    @Test @Transactional void oneTaskIdSurvivesTwoCheckpointsAndReviews(){
        db.update("UPDATE workspace SET checkpoint_weekday=5,checkpoint_local_time='23:59',timezone_id='Asia/Ho_Chi_Minh' WHERE id=?",W);
        var now=OffsetDateTime.now(ZoneOffset.UTC);
        var task=plans.createTask(W,new TaskPlanTaskInput(MODULE,"Full flow task","Detailed work","Evidence",now.minusDays(1),now.plusDays(2),"MEDIUM"),as(MEMBER));
        UUID taskId=(UUID)task.get("id");
        UUID revision=(UUID)plans.submitPlan(W,taskId,as(MEMBER)).get("revisionId");
        plans.approve(W,revision,as(TL));
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,taskId);
        plans.startWork(W,taskId,new TaskPlanWorkStatusInput(version,"IN_PROGRESS"),as(MEMBER));
        version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,taskId);
        var first=submissions.submit(W,taskId,"flow-first-"+taskId,new TaskSubmissionSubmissionInput(version,"First result","https://example.test/first"),as(MEMBER));
        UUID firstSubmission=(UUID)first.get("submissionId"),firstCheckpoint=(UUID)first.get("checkpointId");
        var report=reports.report(W,firstCheckpoint,as(MEMBER));
        @SuppressWarnings("unchecked") var due=(List<Map<String,Object>>)report.get("items");
        var items=new ArrayList<CheckpointReportItem>();
        for(var item:due){UUID id=(UUID)item.get("id");items.add(id.equals(taskId)
            ?new CheckpointReportItem(id,"HAS_RESULT",null,null,firstSubmission)
            :new CheckpointReportItem(id,"NOT_FINISHED","In progress",null,null));}
        reports.submit(W,firstCheckpoint,new CheckpointReportReportInput(((Number)report.get("version")).longValue(),items),as(MEMBER));
        reports.captureAtClose(W,firstCheckpoint,Instant.now().plusSeconds(8*86400));
        db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",firstCheckpoint);
        version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,taskId);
        var rejected=reviews.review(W,firstSubmission,"flow-reject-"+taskId,new TaskReviewReviewInput(version,"FIX_REQUIRED","Fix criteria",now.plusDays(22)),as(TL));
        assertEquals("FIX_REQUIRED",rejected.get("workStatus"));
        version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,taskId);
        var second=submissions.submit(W,taskId,"flow-second-"+taskId,new TaskSubmissionSubmissionInput(version,"Fixed result","https://example.test/fixed"),as(MEMBER));
        UUID secondSubmission=(UUID)second.get("submissionId"),secondCheckpoint=(UUID)second.get("checkpointId");
        assertNotEquals(firstCheckpoint,secondCheckpoint);
        var firstClose=db.queryForObject("SELECT closes_at FROM checkpoint WHERE id=?",java.sql.Timestamp.class,firstCheckpoint).toInstant();
        var secondClose=db.queryForObject("SELECT closes_at FROM checkpoint WHERE id=?",java.sql.Timestamp.class,secondCheckpoint).toInstant();
        assertTrue(secondClose.isAfter(firstClose.plusSeconds(14*86400)));
        reports.captureAtClose(W,secondCheckpoint,Instant.now().plusSeconds(29*86400));
        db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",secondCheckpoint);
        version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,taskId);
        var accepted=reviews.review(W,secondSubmission,"flow-accept-"+taskId,new TaskReviewReviewInput(version,"ACCEPTED",null,null),as(TL));
        assertEquals("DONE",accepted.get("workStatus"));
        assertEquals(2,db.queryForObject("SELECT count(*) FROM task_submission WHERE task_id=?",Integer.class,taskId));
        assertEquals(2,db.queryForObject("SELECT count(*) FROM task_review r JOIN task_submission s ON s.id=r.submission_id WHERE s.task_id=?",Integer.class,taskId));
        assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,taskId));
    }
}
