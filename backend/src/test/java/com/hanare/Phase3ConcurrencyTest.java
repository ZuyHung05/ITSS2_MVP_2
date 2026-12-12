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
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.function.Supplier;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest @ActiveProfiles("test") class Phase3ConcurrencyTest {
  @Autowired SupportWorkspaceService api;
  @Autowired TaskSubmissionService submissions;
  @Autowired CheckpointReportService reports;
  @Autowired org.springframework.transaction.PlatformTransactionManager transactions;
  @Autowired JdbcTemplate db;
  private static final UUID W=UUID.fromString("23000000-0000-4000-8000-000000000001");
  private static final UUID MODULE=UUID.fromString("43000000-0000-4000-8000-000000000001");
  private static final UUID ORIGINAL=UUID.fromString("10000000-0000-4000-8000-000000000002");
  private static final UUID HELPER=UUID.fromString("10000000-0000-4000-8000-000000000003");
  private static final UUID CHECKPOINT=UUID.fromString("53000000-0000-4000-8000-000000000002");
  private static UsernamePasswordAuthenticationToken as(int n){return new UsernamePasswordAuthenticationToken(UUID.fromString("10000000-0000-4000-8000-"+String.format("%012d",n)),null);}
  private record Fixture(UUID task,UUID post,UUID offer,UUID consent) {}
  private Fixture setup(){
    for(var row:db.queryForList("SELECT t.id AS task_id,p.id AS post_id FROM task t JOIN support_post p ON p.task_id=t.id WHERE t.workspace_id=? AND t.title='Race task'",W))
      cleanup(new Fixture((UUID)row.get("task_id"),(UUID)row.get("post_id"),null,null));
    UUID task=UUID.randomUUID(),post=UUID.randomUUID();
    db.update("""
      INSERT INTO task(id,workspace_id,module_id,title,description,expected_output,start_at,deadline_at,current_deadline_at,difficulty,
        plan_status,work_status,original_assignee_user_id,current_assignee_user_id,points_percent)
      VALUES(?,?,?,'Race task','Scope','Evidence','2029-12-26T00:00:00Z','2030-01-06T12:00:00Z','2030-01-06T12:00:00Z',
        'MEDIUM','APPROVED','IN_PROGRESS',?,?,10)
      """,task,W,MODULE,ORIGINAL,ORIGINAL);
    db.update("""
      INSERT INTO support_post(id,task_id,workspace_id,posted_by,public_description,status,scope_snapshot,legacy_incomplete,target_deadline_at)
      SELECT ?,id,workspace_id,?,'Race task public scope','OPEN',
        jsonb_build_object('title',title,'description',description,'expectedOutput',expected_output,'startAt',start_at,
          'taskDeadlineAt',current_deadline_at,'effectiveDeadlineAt',current_deadline_at,'difficulty',difficulty,'pointsPercent',points_percent),
        false,current_deadline_at FROM task WHERE id=?
      """,post,UUID.fromString("10000000-0000-4000-8000-000000000001"),task);
    var offer=api.offer(W,post,new SupportWorkspaceOfferInput(1,0,true),as(3));
    UUID offerId=(UUID)offer.get("offerId");
    api.propose(W,post,new SupportWorkspaceProposeInput(offerId,0,0),as(1));
    var consent=api.consent(W,post,new SupportWorkspaceConsentInput("HANDOFF",offerId,1,1),as(2));
    return new Fixture(task,post,offerId,(UUID)consent.get("consentId"));
  }
  private void cleanup(Fixture f){
    if(f==null)return;
    db.update("DELETE FROM app_notification WHERE workspace_id=? AND payload_json->>'taskId'=?",W,f.task.toString());
    db.update("DELETE FROM api_idempotency WHERE workspace_id=? AND operation=?",W,"submit:"+f.task);
    db.update("DELETE FROM task_submission WHERE task_id=?",f.task);
    db.update("DELETE FROM task_deadline_event WHERE task_id=?",f.task);
    db.update("DELETE FROM support_event WHERE post_id=?",f.post);
    db.update("UPDATE support_post SET proposed_offer_id=NULL WHERE id=?",f.post);
    db.update("DELETE FROM task_handoff WHERE task_id=?",f.task);
    db.update("DELETE FROM support_consent WHERE post_id=?",f.post);
    db.update("DELETE FROM support_offer WHERE post_id=?",f.post);
    db.update("DELETE FROM support_post WHERE id=?",f.post);
    db.update("DELETE FROM task WHERE id=?",f.task);
  }
  private int attempt(Supplier<?> action){try{action.get();return 200;}catch(ResponseStatusException e){return e.getStatusCode().value();}}
  private int[] race(Supplier<?> first,Supplier<?> second)throws Exception{
    ExecutorService pool=Executors.newFixedThreadPool(2);CountDownLatch gate=new CountDownLatch(1);
    try{
      Future<Integer> a=pool.submit(()->{gate.await();return attempt(first);});
      Future<Integer> b=pool.submit(()->{gate.await();return attempt(second);});
      gate.countDown();return new int[]{a.get(10,TimeUnit.SECONDS),b.get(10,TimeUnit.SECONDS)};
    }finally{pool.shutdownNow();}
  }
  @Test void handoffVersusWithdrawHasOneWinner()throws Exception{
    Fixture f=null;try{
      f=setup();Fixture current=f;
      var result=race(()->api.handoff(W,current.post,new SupportWorkspaceHandoffInput(current.offer,current.consent,0,1,0),as(1)),
        ()->api.withdraw(W,current.post,current.offer,new SupportWorkspaceVersionInput(0),as(3)));
      assertEquals(200,Math.min(result[0],result[1]));assertEquals(409,Math.max(result[0],result[1]));
      int handoffs=db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task);
      assertEquals(result[0]==200?1:0,handoffs);
      assertEquals(result[0]==200?HELPER:ORIGINAL,db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,f.task));
      assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,f.task));
    }finally{cleanup(f);}
  }
  @Test void twoLeadProposalsCanSelectOnlyOneCandidate()throws Exception{
    Fixture f=null;try{
      f=setup();
      api.refresh(W,f.post,new SupportWorkspaceRefreshInput(1,0,"Race between two candidates",null),as(1));
      var first=api.offer(W,f.post,new SupportWorkspaceOfferInput(2,2,true),as(3));
      var second=api.offer(W,f.post,new SupportWorkspaceOfferInput(2,2,true),as(4));
      UUID a=(UUID)first.get("offerId"),b=(UUID)second.get("offerId");
      long av=db.queryForObject("SELECT version FROM support_offer WHERE id=?",Long.class,a);
      long bv=db.queryForObject("SELECT version FROM support_offer WHERE id=?",Long.class,b);
      Fixture current=f;
      var result=race(()->api.propose(W,current.post,new SupportWorkspaceProposeInput(a,2,av),as(1)),
        ()->api.propose(W,current.post,new SupportWorkspaceProposeInput(b,2,bv),as(1)));
      assertEquals(200,Math.min(result[0],result[1]));assertEquals(409,Math.max(result[0],result[1]));
      assertEquals(result[0]==200?a:b,db.queryForObject("SELECT proposed_offer_id FROM support_post WHERE id=?",UUID.class,f.post));
      assertEquals(0,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task));
    }finally{cleanup(f);}
  }
  @Test void handoffVersusScopeRefreshHasOneWinner()throws Exception{
    Fixture f=null;try{
      f=setup();Fixture current=f;
      var result=race(()->api.handoff(W,current.post,new SupportWorkspaceHandoffInput(current.offer,current.consent,0,1,0),as(1)),
        ()->api.refresh(W,current.post,new SupportWorkspaceRefreshInput(1,0,"Updated public scope for race",null),as(1)));
      assertEquals(200,Math.min(result[0],result[1]));assertEquals(409,Math.max(result[0],result[1]));
      assertEquals(result[0]==200?1:0,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task));
      assertEquals(result[0]==200?HELPER:ORIGINAL,db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,f.task));
    }finally{cleanup(f);}
  }
  @Test void handoffVersusConsentRevokeHasOneWinner()throws Exception{
    Fixture f=null;try{
      f=setup();Fixture current=f;
      var result=race(()->api.handoff(W,current.post,new SupportWorkspaceHandoffInput(current.offer,current.consent,0,1,0),as(1)),
        ()->api.revoke(W,current.post,current.consent,new SupportWorkspaceVersionInput(1),as(2)));
      assertEquals(200,Math.min(result[0],result[1]));assertEquals(409,Math.max(result[0],result[1]));
      assertEquals(result[0]==200?1:0,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task));
    }finally{cleanup(f);}
  }
  @Test void handoffVersusOriginalSubmissionHasOneWinner()throws Exception{
    Fixture f=null;try{
      f=setup();Fixture current=f;
      var result=race(()->api.handoff(W,current.post,new SupportWorkspaceHandoffInput(current.offer,current.consent,0,1,0),as(1)),
        ()->submissions.submit(W,current.task,"race-submit-"+current.task,
          new TaskSubmissionSubmissionInput(0L,"Original result","https://example.test/race"),as(2)));
      assertEquals(200,Math.min(result[0],result[1]));
      assertTrue(result[0]!=200 || result[1]!=200);
      assertEquals(result[0]==200?1:0,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task));
      assertEquals(result[1]==200?1:0,db.queryForObject("SELECT count(*) FROM task_submission WHERE task_id=?",Integer.class,f.task));
      assertEquals(result[0]==200?HELPER:ORIGINAL,db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,f.task));
    }finally{cleanup(f);}
  }
  @Test void reopenVersusCurrentHelperSubmissionHasConsistentState()throws Exception{
    Fixture f=null;try{
      f=setup();
      api.handoff(W,f.post,new SupportWorkspaceHandoffInput(f.offer,f.consent,0,1,0),as(1));
      var reopenConsent=api.consent(W,f.post,new SupportWorkspaceConsentInput("REOPEN",null,1,2),as(3));
      Fixture current=f;
      var result=race(()->api.reopen(W,current.post,new SupportWorkspaceReopenInput((UUID)reopenConsent.get("consentId"),2,"Helper wants another volunteer"),as(1)),
        ()->submissions.submit(W,current.task,"reopen-submit-"+current.task,
          new TaskSubmissionSubmissionInput(1L,"Current Helper result","https://example.test/reopen-race"),as(3)));
      assertEquals(200,result[1]);
      assertTrue(result[0]==200 || result[0]==409);
      assertEquals("SUBMITTED",db.queryForObject("SELECT work_status FROM task WHERE id=?",String.class,f.task));
      assertEquals(result[0]==200?"OPEN":"ASSIGNED",db.queryForObject("SELECT status FROM support_post WHERE id=?",String.class,f.post));
      assertEquals(1,db.queryForObject("SELECT count(*) FROM task_submission WHERE task_id=?",Integer.class,f.task));
      assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,f.task));
    }finally{cleanup(f);}
  }
  @Test void handoffVersusCheckpointCloseKeepsOneObligation()throws Exception{
    Fixture f=null;try{
      f=setup();Fixture current=f;
      var result=race(()->api.handoff(W,current.post,new SupportWorkspaceHandoffInput(current.offer,current.consent,0,1,0),as(1)),
        ()->{new org.springframework.transaction.support.TransactionTemplate(transactions).executeWithoutResult(status->{
          db.queryForList("SELECT id FROM workspace WHERE id=? FOR UPDATE",UUID.class,W);
          reports.captureAtClose(W,CHECKPOINT,Instant.parse("2030-01-08T00:00:01Z"));
          db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",CHECKPOINT);
        });return "closed";});
      assertEquals(200,result[1]);assertTrue(result[0]==200 || result[0]==409);
      assertEquals(1,db.queryForObject("SELECT count(*) FROM checkpoint_report_task WHERE task_id=?",Integer.class,f.task));
      assertEquals(result[0]==200?HELPER:ORIGINAL,db.queryForObject("SELECT assignee_user_id FROM checkpoint_report_task WHERE task_id=?",UUID.class,f.task));
      assertEquals(result[0]==200?1:0,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task));
    }finally{
      db.update("DELETE FROM checkpoint_report_task WHERE report_id IN (SELECT id FROM checkpoint_report WHERE checkpoint_id=?)",CHECKPOINT);
      db.update("DELETE FROM checkpoint_report WHERE checkpoint_id=?",CHECKPOINT);
      db.update("UPDATE checkpoint SET status='OPEN' WHERE id=?",CHECKPOINT);
      cleanup(f);
    }
  }
  @Test void failureAfterAssigneeChangeRollsBackWholeHandoff(){
    Fixture f=null;
    try{
      f=setup();
      db.execute("DROP TRIGGER IF EXISTS phase3_test_fail_handoff ON app_notification");
      db.execute("DROP FUNCTION IF EXISTS phase3_test_fail_handoff()");
      db.execute("CREATE FUNCTION phase3_test_fail_handoff() RETURNS trigger AS $$ BEGIN IF NEW.type='SUPPORT_HANDOFF' THEN RAISE EXCEPTION 'phase3 injected handoff failure'; END IF; RETURN NEW; END $$ LANGUAGE plpgsql");
      db.execute("CREATE TRIGGER phase3_test_fail_handoff BEFORE INSERT ON app_notification FOR EACH ROW EXECUTE FUNCTION phase3_test_fail_handoff()");
      Fixture current=f;
      assertThrows(Exception.class,()->api.handoff(W,current.post,new SupportWorkspaceHandoffInput(current.offer,current.consent,0,1,0),as(1)));
      assertEquals(ORIGINAL,db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,f.task));
      assertEquals("OPEN",db.queryForObject("SELECT status FROM support_post WHERE id=?",String.class,f.post));
      assertEquals("PENDING",db.queryForObject("SELECT status FROM support_offer WHERE id=?",String.class,f.offer));
      assertEquals(0,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task));
      assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,f.task));
      db.execute("DROP TRIGGER phase3_test_fail_handoff ON app_notification");
      db.execute("DROP FUNCTION phase3_test_fail_handoff()");
      assertEquals("ASSIGNED",api.handoff(W,f.post,new SupportWorkspaceHandoffInput(f.offer,f.consent,0,1,0),as(1)).get("status"));
      assertEquals(1,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,f.task));
    }finally{
      db.execute("DROP TRIGGER IF EXISTS phase3_test_fail_handoff ON app_notification");
      db.execute("DROP FUNCTION IF EXISTS phase3_test_fail_handoff()");
      cleanup(f);
    }
  }
}
