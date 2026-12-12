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

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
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
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@ActiveProfiles("test")
class Phase2FixedClockFixtureTest {
    @Autowired JdbcTemplate db;
    @Autowired Phase2JpaRepository repository;
    @Autowired ObjectMapper json;
    @Autowired org.springframework.transaction.support.TransactionTemplate transactions;
    @Autowired CheckpointController checkpoints;
    @Autowired CheckpointReportController liveReports;
    static final UUID WORKSPACE=UUID.fromString("21000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    static final UUID FIRST=UUID.fromString("51000000-0000-4000-8000-000000000001");
    static final UUID SECOND=UUID.fromString("51000000-0000-4000-8000-000000000002");
    static UsernamePasswordAuthenticationToken member(){return new UsernamePasswordAuthenticationToken(MEMBER,null,List.of());}

    @Test @Transactional
    void weeklyBoundaryAndCloseUseFixedServerClock(){
        var beforeClose=Clock.fixed(Instant.parse("2029-12-31T12:00:00Z"),ZoneOffset.UTC);
        var submissions=new TaskSubmissionController(repository,json,beforeClose);
        assertEquals(FIRST,submissions.checkpointFor(WORKSPACE,Instant.parse("2030-01-01T00:00:00Z")));
        assertEquals(SECOND,submissions.checkpointFor(WORKSPACE,Instant.parse("2030-01-01T00:00:01Z")));
        assertEquals(SECOND,submissions.checkpointFor(WORKSPACE,Instant.parse("2030-01-08T00:00:00Z")));
        var report=new CheckpointReportController(repository,json,beforeClose).report(WORKSPACE,SECOND,member());
        @SuppressWarnings("unchecked") var due=(List<Map<String,Object>>)report.get("items");
        assertEquals(3,due.size());
        assertFalse(due.stream().anyMatch(t->"At previous close".equals(t.get("title"))));
        assertTrue(due.stream().anyMatch(t->"Needs update".equals(t.get("title"))));

        var atClose=Clock.fixed(Instant.parse("2030-01-08T00:00:00Z"),ZoneOffset.UTC);
        var closedReport=new CheckpointReportController(repository,json,atClose);
        var rejected=assertThrows(ResponseStatusException.class,()->closedReport.submit(WORKSPACE,SECOND,
            new CheckpointReportReportInput(0L,List.of()),member()));
        assertEquals(409,rejected.getStatusCode().value());
        var closedSubmission=new TaskSubmissionController(repository,json,atClose);
        var late=assertThrows(ResponseStatusException.class,()->closedSubmission.checkpointFor(WORKSPACE,Instant.parse("2030-01-08T00:00:00Z")));
        assertEquals(409,late.getStatusCode().value());
    }

    @Test @Transactional
    void reportSubmittedBeforeCloseIsSnapshottedOnceAndLockedAtClose(){
        var beforeClose=Clock.fixed(Instant.parse("2030-01-07T23:59:59Z"),ZoneOffset.UTC);
        var controller=new CheckpointReportController(repository,json,beforeClose);
        var items=List.of(
            new CheckpointReportItem(UUID.fromString("61000000-0000-4000-8000-000000000002"),"NOT_FINISHED","Working",null,null),
            new CheckpointReportItem(UUID.fromString("61000000-0000-4000-8000-000000000003"),"NOT_FINISHED","Working",null,null),
            new CheckpointReportItem(UUID.fromString("61000000-0000-4000-8000-000000000004"),"NOT_FINISHED","Updating",null,null));
        var input=new CheckpointReportReportInput(0L,items);
        var saved=controller.submit(WORKSPACE,SECOND,input,member());
        assertEquals("SUBMITTED",saved.get("status"));
        UUID reportId=db.queryForObject("SELECT id FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",UUID.class,SECOND,MEMBER);
        var atClose=Clock.fixed(Instant.parse("2030-01-08T00:00:00Z"),ZoneOffset.UTC);
        var scheduler=new CheckpointScheduler(repository,transactions,checkpoints,liveReports,atClose);
        scheduler.processWorkspace(WORKSPACE);
        scheduler.processWorkspace(WORKSPACE);
        assertEquals("CLOSED",db.queryForObject("SELECT status FROM checkpoint WHERE id=?",String.class,SECOND));
        assertEquals(3,db.queryForObject("SELECT count(*) FROM checkpoint_report_task WHERE report_id=? AND captured_at IS NOT NULL",Integer.class,reportId));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM checkpoint_report WHERE checkpoint_id=? AND user_id=?",Integer.class,SECOND,MEMBER));
        var rejected=assertThrows(ResponseStatusException.class,()->new CheckpointReportController(repository,json,atClose)
            .submit(WORKSPACE,SECOND,new CheckpointReportReportInput(1L,items),member()));
        assertEquals(409,rejected.getStatusCode().value());
    }
}
