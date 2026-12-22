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
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
class TeamDashboardTest {
    @Autowired TeamDashboardController api;
    @Autowired TaskSubmissionController submissions;
    @Autowired TaskReviewController reviews;
    @Autowired JdbcTemplate db;
    static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    static UsernamePasswordAuthenticationToken as(UUID id) { return new UsernamePasswordAuthenticationToken(id,null,List.of()); }
    @Test @Transactional void week6CardsUseCurrentAssigneeAndConsecutiveMissingReports() {
        db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
        UUID demo=UUID.fromString("26000000-0000-4000-8000-000000000001");
        UUID minh=UUID.fromString("26100000-0000-4000-8000-000000000001");
        UUID lan=UUID.fromString("26100000-0000-4000-8000-000000000002");
        UUID hai=UUID.fromString("26100000-0000-4000-8000-000000000005");
        var data=api.dashboard(demo,null,null,as(minh));
        assertEquals(6L,data.get("week")); assertEquals(10,data.get("totalWeeks"));
        assertEquals("SLIGHT_DELAY",data.get("teamHealth"));
        var cards=(List<Map<String,Object>>)data.get("memberCards");
        assertEquals(5,cards.size());
        var expected=Map.of("Minh",List.of("green",0L,0,0),"Lan",List.of("yellow",1L,0,0),
            "Hoàng",List.of("green",0L,0,0),"Nam",List.of("yellow",1L,0,0),"Hải",List.of("red",0L,2,2));
        for(var card:cards) {
            var values=expected.get(card.get("name"));assertNotNull(values);
            assertEquals(values,List.of(card.get("risk"),card.get("thisWeekRemaining"),card.get("overdueCount"),card.get("missedCheckpoints")));
        }
        var memberView=api.dashboard(demo,null,null,as(lan));
        assertEquals(5,((List<?>)memberView.get("memberCards")).size());
        assertThrows(ResponseStatusException.class,()->api.memberTasks(demo,hai,as(lan)));
        assertEquals(2,api.memberTasks(demo,hai,as(minh)).stream().filter(t->Boolean.TRUE.equals(t.get("overdue"))).count());
        UUID task=db.queryForObject("SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id=? AND work_status='IN_PROGRESS'",UUID.class,demo,lan);
        UUID current=db.queryForObject("SELECT id FROM checkpoint WHERE workspace_id=? AND status='OPEN'",UUID.class,demo);
        db.update("UPDATE task SET work_status='SUBMITTED' WHERE id=?",task);
        db.update("INSERT INTO task_submission(id,task_id,checkpoint_id,submitted_by,result_text,submitted_at,deadline_at_submission) SELECT ?,t.id,?,?,'Đã nộp',now(),t.current_deadline_at FROM task t WHERE t.id=?",UUID.randomUUID(),current,lan,task);
        var submitted=(List<Map<String,Object>>)api.dashboard(demo,null,null,as(minh)).get("memberCards");
        var lanCard=submitted.stream().filter(c->lan.equals(c.get("id"))).findFirst().orElseThrow();
        assertEquals(1L,lanCard.get("thisWeekRemaining"));assertEquals(1L,lanCard.get("pendingReviewCount"));
        db.update("UPDATE task SET work_status='DONE' WHERE id=?",task);
        var approved=(List<Map<String,Object>>)api.dashboard(demo,null,null,as(minh)).get("memberCards");
        assertEquals(0L,approved.stream().filter(c->lan.equals(c.get("id"))).findFirst().orElseThrow().get("thisWeekRemaining"));
        db.update("UPDATE checkpoint_report SET status='SUBMITTED' WHERE user_id=? AND checkpoint_id=(SELECT id FROM checkpoint WHERE workspace_id=? AND status='CLOSED' ORDER BY closes_at DESC OFFSET 1 LIMIT 1)",hai,demo);
        db.update("INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status) SELECT ?,id,?,'MISSING' FROM checkpoint WHERE workspace_id=? AND status='CLOSED' ORDER BY closes_at DESC OFFSET 2 LIMIT 1",UUID.randomUUID(),hai,demo);
        var nonConsecutive=(List<Map<String,Object>>)api.dashboard(demo,null,null,as(minh)).get("memberCards");
        assertEquals(1,nonConsecutive.stream().filter(c->hai.equals(c.get("id"))).findFirst().orElseThrow().get("missedCheckpoints"));
        db.update("UPDATE checkpoint_report SET status='MISSING' WHERE user_id=? AND checkpoint_id=(SELECT id FROM checkpoint WHERE workspace_id=? AND status='CLOSED' ORDER BY closes_at DESC OFFSET 1 LIMIT 1)",hai,demo);
        db.update("INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status) SELECT gen_random_uuid(),id,?,'MISSING' FROM checkpoint WHERE workspace_id=? AND status='CLOSED' ORDER BY closes_at DESC LIMIT 2",lan,demo);
        assertEquals("CRITICAL",api.dashboard(demo,null,null,as(minh)).get("teamHealth"));
        db.update("UPDATE checkpoint_report SET status='SUBMITTED' WHERE checkpoint_id IN (SELECT id FROM checkpoint WHERE workspace_id=?)",demo);
        db.update("UPDATE task SET current_deadline_at=(SELECT opens_at FROM checkpoint WHERE id=?) WHERE id=(SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id=? ORDER BY id LIMIT 1)",current,demo,hai);
        db.update("UPDATE task SET current_deadline_at=(SELECT closes_at FROM checkpoint WHERE id=?) WHERE id=(SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id=? ORDER BY id OFFSET 1 LIMIT 1)",current,demo,hai);
        var boundary=(List<Map<String,Object>>)api.dashboard(demo,null,null,as(minh)).get("memberCards");
        var haiCard=boundary.stream().filter(c->hai.equals(c.get("id"))).findFirst().orElseThrow();
        assertEquals(1L,haiCard.get("thisWeekRemaining"));assertEquals(1,haiCard.get("overdueCount"));assertEquals("yellow",haiCard.get("risk"));
        db.update("UPDATE task SET current_deadline_at=(SELECT closes_at FROM checkpoint WHERE id=?) WHERE workspace_id=? AND current_assignee_user_id=?",current,demo,hai);
        assertEquals("ON_TRACK",api.dashboard(demo,null,null,as(minh)).get("teamHealth"));
    }
    @Test @Transactional void futureCheckpointsDoNotAdvanceCurrentWeek() {
        var week = api.dashboard(W,null,null,as(MEMBER)).get("week");
        UUID next = UUID.randomUUID();
        db.update("""
            INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,status,timezone_id)
            VALUES(?,?,now()+interval '7 days',now()+interval '14 days','OPEN','Asia/Ho_Chi_Minh')
            """,next,W);
        assertEquals(week,api.dashboard(W,null,null,as(MEMBER)).get("week"));
        assertEquals(((Number)week).longValue()+1,api.dashboard(W,next,null,as(MEMBER)).get("week"));
    }
    @Test void countsOnlyApprovedAndKeepsOverdueHelpAsOneTask() {
        var result=api.dashboard(W,null,null,as(TL));
        assertTrue(((Number)result.get("week")).longValue() > 0);
        assertFalse(result.containsKey("totalWeeks"));
        var progress=(Map<?,?>)result.get("progress");
        assertEquals(7,progress.get("total"));
        assertEquals(1,progress.get("done"));
        assertEquals(1,result.get("overdueCount"));
        assertEquals(1,result.get("helpCount"));
        var tasks=(List<Map<String,Object>>)result.get("priorityTasks");
        assertEquals("Overdue and needs help",tasks.get(0).get("title"));
        assertEquals(true,tasks.get(0).get("hasHelp"));
        assertTrue(tasks.indexOf(tasks.stream().filter(t->"Helper needs revision".equals(t.get("title"))).findFirst().orElseThrow())
            < tasks.indexOf(tasks.stream().filter(t->"Helper submitted".equals(t.get("title"))).findFirst().orElseThrow()));
        assertTrue(tasks.indexOf(tasks.stream().filter(t->"Helper submitted".equals(t.get("title"))).findFirst().orElseThrow())
            < tasks.indexOf(tasks.stream().filter(t->"Open support task".equals(t.get("title"))).findFirst().orElseThrow()));
        assertEquals("Helper accepted",tasks.get(tasks.size()-1).get("title"));
        var members=(List<Map<String,Object>>)result.get("memberCards");
        assertEquals("yellow",members.stream().filter(m->MEMBER.equals(m.get("id"))).findFirst().orElseThrow().get("risk"));
    }
    @Test void memberCannotSelectAnotherMembersTasks() {
        UUID other=UUID.fromString("10000000-0000-4000-8000-000000000003");
        assertThrows(ResponseStatusException.class,()->api.dashboard(W,null,other,as(MEMBER)));
        var own=api.dashboard(W,null,null,as(MEMBER));
        var leaderView=api.dashboard(W,null,null,as(TL));
        assertEquals(leaderView.get("memberCards"),own.get("memberCards"));
        assertEquals(leaderView.get("teamHealth"),own.get("teamHealth"));
        assertEquals(leaderView.get("progress"),own.get("progress"));
        assertTrue(((List<Map<String,Object>>)own.get("memberCards")).stream().anyMatch(c->TL.equals(c.get("id"))));
        for(var task:(List<Map<String,Object>>)own.get("priorityTasks")) {
            assertEquals(MEMBER,task.get("assigneeUserId"));
            assertEquals(false,task.get("canReview"));
        }
        assertThrows(ResponseStatusException.class,()->api.dashboard(W,null,null,as(UUID.randomUUID())));
        assertThrows(ResponseStatusException.class,()->api.reviewQueue(W,as(MEMBER)));
        assertTrue(api.reviewQueue(W,as(TL)).stream().anyMatch(t->"Helper submitted".equals(t.get("title"))));
        assertTrue(api.memberTasks(W,MEMBER,as(TL)).stream().anyMatch(t->"Draft task".equals(t.get("title"))));
    }
    @Test @Transactional void allMembersSeeConsecutiveReportAlertsEvenWithoutTaskDelays() {
        UUID w=UUID.randomUUID(),other=UUID.fromString("10000000-0000-4000-8000-000000000003");
        db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES(?, 'Progress', ?)",w,TL);
        db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER'),(?,?,'MEMBER')",w,MEMBER,w,other);
        db.update("""
            INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,status,timezone_id)
            SELECT gen_random_uuid(),?,now()-(i+1)*interval '7 days',now()-i*interval '7 days','CLOSED','Asia/Ho_Chi_Minh'
            FROM generate_series(1,2) i
            """,w);
        db.update("""
            INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status)
            SELECT gen_random_uuid(),id,?,'MISSING' FROM checkpoint WHERE workspace_id=?
            """,other,w);
        for(UUID actor:List.of(MEMBER,other,TL)){
            var dashboard=api.dashboard(w,null,null,as(actor));
            assertEquals("SLIGHT_DELAY",dashboard.get("teamHealth"));
            var cards=(List<Map<String,Object>>)dashboard.get("memberCards");
            assertEquals(3,cards.size());
            var alert=cards.stream().filter(c->other.equals(c.get("id"))).findFirst().orElseThrow();
            assertEquals("red",alert.get("risk"));
            assertEquals(2,alert.get("missedCheckpoints"));
            assertEquals(0,alert.get("overdueCount"));
        }
    }
    @Test @Transactional void emptyWorkspaceDoesNotClaimFullProgress(){
        UUID fresh=UUID.randomUUID();
        db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES(?, 'Empty dashboard test', ?)",fresh,TL);
        var result=api.dashboard(fresh,null,null,as(TL));
        var progress=(Map<?,?>)result.get("progress");
        assertEquals(0,progress.get("done"));assertEquals(0,progress.get("total"));assertNull(progress.get("percent"));
        assertTrue(((List<?>)result.get("priorityTasks")).isEmpty());
    }
    @Test @Transactional void missingReportDoesNotTurnGreenCardYellow(){
        UUID checkpoint=UUID.fromString("50000000-0000-4000-8000-000000000002");
        UUID member=UUID.fromString("10000000-0000-4000-8000-000000000003");
        db.update("INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status) VALUES(?,?,?,'MISSING')",UUID.randomUUID(),checkpoint,member);
        var cards=(List<Map<String,Object>>)api.dashboard(W,checkpoint,null,as(TL)).get("memberCards");
        var card=cards.stream().filter(c->member.equals(c.get("id"))).findFirst().orElseThrow();
        assertEquals("green",card.get("risk"));assertEquals(true,card.get("missingReport"));
    }
    @Test @Transactional void threeOverdueTasksTurnMemberCardRed(){
        UUID module=UUID.fromString("40000000-0000-4000-8000-000000000001");
        for(int i=0;i<2;i++)db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,
              difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
            VALUES(?,?,?, 'Additional overdue',now()-interval '10 days',now()-interval '1 day',now()-interval '1 day',
              'EASY','APPROVED','TODO',?,?)
            """,UUID.randomUUID(),W,module,MEMBER,MEMBER);
        var cards=(List<Map<String,Object>>)api.dashboard(W,null,null,as(TL)).get("memberCards");
        var card=cards.stream().filter(c->MEMBER.equals(c.get("id"))).findFirst().orElseThrow();
        assertEquals("red",card.get("risk"));assertEquals(3,card.get("overdueCount"));
    }
    @Test @Transactional void progressWeightsApprovedTasksEquallyAndExcludesDrafts(){
        UUID w=UUID.randomUUID(),module=UUID.randomUUID();
        db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES(?, 'KPI fixture', ?)",w,TL);
        db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER')",w,MEMBER);
        db.update("INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(?,?, 'KPI module', ?)",module,w,MEMBER);
        String[] plans={"APPROVED","APPROVED","APPROVED","APPROVED","DRAFT","DRAFT"};
        String[] works={"DONE","DONE","SUBMITTED","TODO","TODO","TODO"};
        String[] difficulties={"HARD","EASY","MEDIUM","HARD","EASY","MEDIUM"};
        for(int i=0;i<6;i++)db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,
              difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
            VALUES(?,?,?, ?,now(),now()+interval '2 days',now()+interval '2 days',?,?,?, ?,?)
            """,UUID.randomUUID(),w,module,"KPI task "+i,difficulties[i],plans[i],works[i],MEMBER,MEMBER);
        var data=api.dashboard(w,null,null,as(TL));
        assertEquals(Map.of("done",2,"total",4,"percent",50),data.get("progress"));
        assertEquals(1,data.get("pendingReviewCount"));
    }

    @Test @Transactional void legacySubmittedTaskStaysInItsSubmissionCheckpointWithoutDuplicateAggregateRows(){
        UUID current=UUID.fromString("50000000-0000-4000-8000-000000000002");
        UUID overdue=UUID.fromString("60000000-0000-4000-8000-000000000004");
        UUID anotherMember=UUID.fromString("10000000-0000-4000-8000-000000000003");
        db.update("INSERT INTO help_request(id,task_id,requester_id,private_reason,status) VALUES(?,?,?,'Another private reason','OPEN')",
            UUID.randomUUID(),overdue,anotherMember);
        var all=api.dashboard(W,null,null,as(TL));
        assertEquals(7,((Map<?,?>)all.get("progress")).get("total"));
        assertEquals(1,all.get("overdueCount"));
        assertEquals(1,all.get("helpCount"));
        assertEquals(2,all.get("pendingReviewCount"));
        var filtered=api.dashboard(W,current,null,as(TL));
        @SuppressWarnings("unchecked") var rows=(List<Map<String,Object>>)filtered.get("priorityTasks");
        assertFalse(rows.stream().anyMatch(t->"Ordinary submitted".equals(t.get("title"))));
        assertFalse(rows.stream().anyMatch(t->"Helper submitted".equals(t.get("title"))));
        assertEquals(rows.size(),rows.stream().map(t->t.get("id")).distinct().count());
    }

    @Test @Transactional void lateSubmissionKeepsItsLateBadgeAfterLaterReview(){
        UUID task=UUID.randomUUID(),module=UUID.fromString("40000000-0000-4000-8000-000000000001");
        UUID checkpoint=UUID.fromString("50000000-0000-4000-8000-000000000002");
        db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,
              difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
            VALUES(?,?,?,'Late submission fixture',now()-interval '10 days',now()-interval '1 day',
              now()-interval '1 day','EASY','APPROVED','IN_PROGRESS',?,?)
            """,task,W,module,MEMBER,MEMBER);
        var submitted=submissions.submit(W,task,UUID.randomUUID().toString(),
            new TaskSubmissionSubmissionInput(0L,"Late evidence","https://example.test/late"),as(MEMBER));
        var before=(List<Map<String,Object>>)api.dashboard(W,null,null,as(TL)).get("priorityTasks");
        var row=before.stream().filter(t->task.equals(t.get("id"))).findFirst().orElseThrow();
        assertEquals(true,row.get("submittedLate"));assertEquals(false,row.get("overdue"));
        db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",checkpoint);
        reviews.review(W,(UUID)submitted.get("submissionId"),UUID.randomUUID().toString(),
            new TaskReviewReviewInput(1L,"ACCEPTED",null,null),as(TL));
        var after=(List<Map<String,Object>>)api.dashboard(W,null,null,as(TL)).get("priorityTasks");
        var accepted=after.stream().filter(t->task.equals(t.get("id"))).findFirst().orElseThrow();
        assertEquals("DONE",accepted.get("workStatus"));assertEquals(true,accepted.get("submittedLate"));
        assertEquals(false,accepted.get("overdue"));
    }
}
