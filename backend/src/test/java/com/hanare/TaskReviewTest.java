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
class TaskReviewTest {
    @Autowired TaskReviewController api;
    @Autowired JdbcTemplate db;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static final UUID HELPER_SUBMISSION=UUID.fromString("90000000-0000-4000-8000-000000000001");
    static final UUID HELPER_TASK=UUID.fromString("60000000-0000-4000-8000-000000000007");
    static UsernamePasswordAuthenticationToken as(UUID id) { return new UsernamePasswordAuthenticationToken(id,null,List.of()); }

    @Test @Transactional
    void acceptanceRecordsHelperPointsExactlyOnce() {
        String key=UUID.randomUUID().toString();
        var input=new TaskReviewReviewInput(0L,"ACCEPTED",null,null);
        var first=api.review(W,HELPER_SUBMISSION,key,input,as(TL));
        var replay=api.review(W,HELPER_SUBMISSION,key,input,as(TL));
        assertEquals("DONE",first.get("workStatus"));
        assertEquals("DONE",replay.get("workStatus"));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,HELPER_TASK));
        assertEquals("COMPLETED",db.queryForObject("SELECT status FROM support_post WHERE task_id=?",String.class,HELPER_TASK));
        var changed=new TaskReviewReviewInput(0L,"FIX_REQUIRED","Changed decision",OffsetDateTime.now().plusDays(5));
        var reused=assertThrows(ResponseStatusException.class,()->api.review(W,HELPER_SUBMISSION,key,changed,as(TL)));
        assertEquals(409,reused.getStatusCode().value());
        assertThrows(ResponseStatusException.class,()->api.review(W,HELPER_SUBMISSION,UUID.randomUUID().toString(),input,as(TL)));
    }

    @Test @Transactional
    void rejectionRequiresCommentAndMovesEffectiveDeadline() {
        var invalid=new TaskReviewReviewInput(0L,"FIX_REQUIRED","",OffsetDateTime.now().plusDays(5));
        assertThrows(ResponseStatusException.class,()->api.review(W,HELPER_SUBMISSION,UUID.randomUUID().toString(),invalid,as(TL)));
        var valid=new TaskReviewReviewInput(0L,"FIX_REQUIRED","Fix evidence",OffsetDateTime.now().plusDays(5));
        var result=api.review(W,HELPER_SUBMISSION,UUID.randomUUID().toString(),valid,as(TL));
        assertEquals("FIX_REQUIRED",result.get("workStatus"));
        assertEquals(1,db.queryForObject("SELECT count(*) FROM task_deadline_event WHERE task_id=? AND kind='FOLLOW_UP'",Integer.class,HELPER_TASK));
        assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,HELPER_TASK));
    }

    @Test @Transactional
    void leadCannotReviewLegacySubmissionWhenTheyAreTheAssignee() {
        db.update("UPDATE task SET current_assignee_user_id=? WHERE id=?",TL,HELPER_TASK);
        var input=new TaskReviewReviewInput(0L,"ACCEPTED",null,null);
        var error=assertThrows(ResponseStatusException.class,()->api.review(W,HELPER_SUBMISSION,UUID.randomUUID().toString(),input,as(TL)));
        assertEquals(403,error.getStatusCode().value());
    }

    @Test @Transactional
    void leadCannotReviewLegacySubmissionWhenTheySubmittedIt() {
        db.update("UPDATE task_submission SET submitted_by=? WHERE id=?",TL,HELPER_SUBMISSION);
        var input=new TaskReviewReviewInput(0L,"ACCEPTED",null,null);
        var error=assertThrows(ResponseStatusException.class,()->api.review(W,HELPER_SUBMISSION,UUID.randomUUID().toString(),input,as(TL)));
        assertEquals(403,error.getStatusCode().value());
    }

    @Test void memberAndOtherWorkspaceCannotReviewSubmission(){
        UUID member=UUID.fromString("10000000-0000-4000-8000-000000000002");
        UUID otherWorkspace=UUID.fromString("20000000-0000-4000-8000-000000000002");
        var input=new TaskReviewReviewInput(0L,"ACCEPTED",null,null);
        assertEquals(403,assertThrows(ResponseStatusException.class,()->api.review(W,HELPER_SUBMISSION,UUID.randomUUID().toString(),input,as(member))).getStatusCode().value());
        assertEquals(404,assertThrows(ResponseStatusException.class,()->api.review(otherWorkspace,HELPER_SUBMISSION,UUID.randomUUID().toString(),input,as(member))).getStatusCode().value());
    }
    @Test @Transactional void ordinaryWorkspaceStillRequiresClosedCheckpoint() {
        db.update("UPDATE checkpoint SET status='OPEN' WHERE id=(SELECT checkpoint_id FROM task_submission WHERE id=?)",HELPER_SUBMISSION);
        var input=new TaskReviewReviewInput(0L,"ACCEPTED",null,null);
        var error=assertThrows(ResponseStatusException.class,()->api.review(W,HELPER_SUBMISSION,UUID.randomUUID().toString(),input,as(TL)));
        assertEquals(409,error.getStatusCode().value());
    }
}
