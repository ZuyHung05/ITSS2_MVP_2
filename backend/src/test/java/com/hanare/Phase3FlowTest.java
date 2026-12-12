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
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest @ActiveProfiles("test") class Phase3FlowTest {
 @Autowired SupportWorkspaceService api; @Autowired JdbcTemplate db;
 @Autowired TaskSubmissionService submissions; @Autowired TaskReviewController reviews;
 @Autowired CheckpointReportService reports;
 @Autowired TaskSupportPostController supportPosts;
 @Autowired TaskDeadlineController deadlines;
 static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001"),P=UUID.fromString("c0000000-0000-4000-8000-000000000001"),T=UUID.fromString("60000000-0000-4000-8000-000000000005");
 static UsernamePasswordAuthenticationToken as(int n){return new UsernamePasswordAuthenticationToken(UUID.fromString("10000000-0000-4000-8000-"+String.format("%012d",n)),null);}
 @Test @Transactional void offerConsentHandoffKeepsOneTaskAndLedger(){
  var p=api.detail(W,P,as(1));
  var refreshed=api.refresh(W,P,new SupportWorkspaceRefreshInput(((Number)p.get("version")).longValue(),((Number)p.get("taskVersion")).longValue(),(String)p.get("publicDescription"),null),as(1));
  long version=((Number)refreshed.get("version")).longValue(),scope=((Number)refreshed.get("scopeRevision")).longValue(),taskVersion=((Number)p.get("taskVersion")).longValue();
  var offered=api.offer(W,P,new SupportWorkspaceOfferInput(scope,version,true),as(3));
  UUID offerId=(UUID)offered.get("offerId");
  long pendingVersion=db.queryForObject("SELECT version FROM support_offer WHERE id=?",Long.class,offerId);
  var proposed=api.propose(W,P,new SupportWorkspaceProposeInput(offerId,version,pendingVersion),as(1));
  version=((Number)proposed.get("version")).longValue();
  var consent=api.consent(W,P,new SupportWorkspaceConsentInput("HANDOFF",offerId,scope,version),as(2));
  long offerVersion=db.queryForObject("SELECT version FROM support_offer WHERE id=?",Long.class,offerId);
  int before=db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,T);
  var result=api.handoff(W,P,new SupportWorkspaceHandoffInput(offerId,(UUID)consent.get("consentId"),taskVersion,version,offerVersion),as(1));
  assertEquals("ASSIGNED",result.get("status"));
  assertTrue(result.containsKey("award"));assertNull(result.get("award"));
  assertEquals(UUID.fromString("10000000-0000-4000-8000-000000000003"),db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,T));
  assertEquals(before,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,T));
  assertEquals("STALE",db.queryForObject("SELECT status FROM support_offer WHERE id='d0000000-0000-4000-8000-000000000002'",String.class));
  assertEquals(1,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,T));
  assertEquals(2,db.queryForObject("SELECT count(*) FROM app_notification WHERE type='SUPPORT_HANDOFF' AND payload_json->>'taskId'=?",Integer.class,T.toString()));
  UUID checkpoint=(UUID)result.get("checkpointId");
  var helperItems=(java.util.List<?>)reports.report(W,checkpoint,as(3)).get("items");
  assertTrue(helperItems.stream().anyMatch(item->T.equals(((java.util.Map<?,?>)item).get("id"))));
  var originalItems=(java.util.List<?>)reports.report(W,checkpoint,as(2)).get("items");
  assertFalse(originalItems.stream().anyMatch(item->T.equals(((java.util.Map<?,?>)item).get("id"))));
  assertThrows(org.springframework.web.server.ResponseStatusException.class,()->submissions.submit(W,T,"old-assignee-after-handoff",new TaskSubmissionSubmissionInput(1L,"Old assignee result","https://example.test/old"),as(2)));
 }

 @Test @Transactional void refreshRejectsOldScopeAndReofferRequiresConfirmation(){
  var p=api.detail(W,P,as(1));
  assertEquals(true,p.get("staleScope"));
  var refreshed=api.refresh(W,P,new SupportWorkspaceRefreshInput(((Number)p.get("version")).longValue(),((Number)p.get("taskVersion")).longValue(),"Public scope refreshed for E2E",null),as(1));
  assertEquals("STALE",db.queryForObject("SELECT status FROM support_offer WHERE id='d0000000-0000-4000-8000-000000000001'",String.class));
  assertThrows(org.springframework.web.server.ResponseStatusException.class,()->api.offer(W,P,new SupportWorkspaceOfferInput(1,0,true),as(3)));
  var current=api.detail(W,P,as(3));assertEquals(false,current.get("staleScope"));
  var accepted=api.offer(W,P,new SupportWorkspaceOfferInput(((Number)refreshed.get("scopeRevision")).longValue(),((Number)refreshed.get("version")).longValue(),true),as(3));
  assertEquals("PENDING",accepted.get("status"));
 }
 @Test @Transactional void cancelKeepsAssigneeAndPoints(){
  var p=api.detail(W,P,as(1));
  var old=db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,T);
  var result=api.cancel(W,P,new SupportWorkspaceCancelInput(((Number)p.get("version")).longValue(),"Private TL decision"),as(1));
  assertEquals("CANCELLED",result.get("status"));
  assertEquals(old,db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,T));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,T));
  assertEquals(3,db.queryForObject("SELECT count(*) FROM app_notification WHERE type='SUPPORT_CANCELLED' AND payload_json->>'postId'=?",Integer.class,P.toString()));
  assertEquals("Private TL decision",db.queryForObject("SELECT reason FROM support_event WHERE post_id=? AND kind='CANCELLED'",String.class,P));
 }
 @Test @Transactional void withdrawCanReofferButNotSelectedEndsTheRound(){
  var p=api.detail(W,P,as(1));
  var refreshed=api.refresh(W,P,new SupportWorkspaceRefreshInput(((Number)p.get("version")).longValue(),((Number)p.get("taskVersion")).longValue(),"Public scope for another Helper",null),as(1));
  long version=((Number)refreshed.get("version")).longValue(),scope=((Number)refreshed.get("scopeRevision")).longValue();
  var first=api.offer(W,P,new SupportWorkspaceOfferInput(scope,version,true),as(4));
  UUID offerId=(UUID)first.get("offerId");
  long offerVersion=db.queryForObject("SELECT version FROM support_offer WHERE id=?",Long.class,offerId);
  assertEquals("WITHDRAWN",api.withdraw(W,P,offerId,new SupportWorkspaceVersionInput(offerVersion),as(4)).get("status"));
  assertEquals(offerId,api.offer(W,P,new SupportWorkspaceOfferInput(scope,version,true),as(4)).get("offerId"));
  offerVersion=db.queryForObject("SELECT version FROM support_offer WHERE id=?",Long.class,offerId);
  assertEquals("NOT_SELECTED",api.notSelect(W,P,offerId,new SupportWorkspaceVersionInput(offerVersion),as(1)).get("status"));
  assertThrows(org.springframework.web.server.ResponseStatusException.class,()->api.offer(W,P,new SupportWorkspaceOfferInput(scope,version,true),as(4)));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,T));
 }
 @Test @Transactional void changedTaskDescriptionMakesOldScopeStale(){
  UUID freshPost=UUID.fromString("c3000000-0000-4000-8000-000000000001");
  UUID freshTask=UUID.fromString("63000000-0000-4000-8000-000000000001");
  var p=api.detail(UUID.fromString("23000000-0000-4000-8000-000000000001"),freshPost,as(3));
  db.update("UPDATE task SET description='Changed scope' WHERE id=?",freshTask);
  assertThrows(org.springframework.web.server.ResponseStatusException.class,
    ()->api.offer(UUID.fromString("23000000-0000-4000-8000-000000000001"),freshPost,new SupportWorkspaceOfferInput(1,0,true),as(3)));
  assertEquals(true,api.detail(UUID.fromString("23000000-0000-4000-8000-000000000001"),freshPost,as(3)).get("staleScope"));
 }
 @Test @Transactional void taskVersionWithoutScopeChangeKeepsOfferableScope(){
  UUID workspace=UUID.fromString("23000000-0000-4000-8000-000000000001");
  UUID post=UUID.fromString("c3000000-0000-4000-8000-000000000001");
  UUID task=UUID.fromString("63000000-0000-4000-8000-000000000001");
  db.update("UPDATE task SET version=version+1 WHERE id=?",task);
  assertEquals(false,api.detail(workspace,post,as(3)).get("staleScope"));
  assertEquals("PENDING",api.offer(workspace,post,new SupportWorkspaceOfferInput(1,0,true),as(3)).get("status"));
 }
 @Test @Transactional void reopenAndReturnToOriginalKeepOneTask(){
  UUID assignedPost=UUID.fromString("c0000000-0000-4000-8000-000000000002");
  UUID assignedTask=UUID.fromString("60000000-0000-4000-8000-000000000006");
  var p=api.detail(W,assignedPost,as(3));
  var consent=api.consent(W,assignedPost,new SupportWorkspaceConsentInput("REOPEN",null,((Number)p.get("scopeRevision")).longValue(),((Number)p.get("version")).longValue()),as(3));
  var reopened=api.reopen(W,assignedPost,new SupportWorkspaceReopenInput((UUID)consent.get("consentId"),((Number)p.get("version")).longValue(),"Helper cannot continue"),as(1));
  assertEquals(2,((Number)reopened.get("roundNo")).intValue());
  assertEquals("Helper cannot continue",db.queryForObject("SELECT reason FROM support_event WHERE post_id=? AND kind='REOPENED'",String.class,assignedPost));
  assertEquals(UUID.fromString("10000000-0000-4000-8000-000000000003"),db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,assignedTask));
  p=api.detail(W,assignedPost,as(1));
  var refreshed=api.refresh(W,assignedPost,new SupportWorkspaceRefreshInput(((Number)p.get("version")).longValue(),((Number)p.get("taskVersion")).longValue(),"Return entire task to original",null),as(1));
  var offer=api.offer(W,assignedPost,new SupportWorkspaceOfferInput(((Number)refreshed.get("scopeRevision")).longValue(),((Number)refreshed.get("version")).longValue(),true),as(2));
  var proposed=api.propose(W,assignedPost,new SupportWorkspaceProposeInput((UUID)offer.get("offerId"),((Number)refreshed.get("version")).longValue(),0),as(1));
  var confirmed=api.consent(W,assignedPost,new SupportWorkspaceConsentInput("HANDOFF",(UUID)offer.get("offerId"),((Number)refreshed.get("scopeRevision")).longValue(),((Number)proposed.get("version")).longValue()),as(3));
  var changed=api.handoff(W,assignedPost,new SupportWorkspaceHandoffInput((UUID)offer.get("offerId"),(UUID)confirmed.get("consentId"),((Number)p.get("taskVersion")).longValue(),((Number)proposed.get("version")).longValue(),0),as(1));
  assertEquals("ASSIGNED",changed.get("status"));
  assertEquals(UUID.fromString("10000000-0000-4000-8000-000000000002"),db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,assignedTask));
  assertEquals(2,db.queryForObject("SELECT count(*) FROM task_handoff WHERE task_id=?",Integer.class,assignedTask));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,assignedTask));
  var submitted=submissions.submit(W,assignedTask,"phase3-return-submit",new TaskSubmissionSubmissionInput(1L,"Original finished after voluntary return","https://example.test/return"),as(2));
  db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",submitted.get("checkpointId"));
  reviews.review(W,(UUID)submitted.get("submissionId"),"phase3-return-review",new TaskReviewReviewInput(2L,"ACCEPTED",null,null),as(1));
  assertEquals(1,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=? AND beneficiary_user_id=? AND points_percent=10",Integer.class,assignedTask,UUID.fromString("10000000-0000-4000-8000-000000000002")));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=? AND beneficiary_user_id=?",Integer.class,assignedTask,UUID.fromString("10000000-0000-4000-8000-000000000003")));
 }
 @Test @Transactional void currentHelperCanFinishAfterReopenAndPostCompletes(){
  UUID assignedPost=UUID.fromString("c0000000-0000-4000-8000-000000000002");
  UUID assignedTask=UUID.fromString("60000000-0000-4000-8000-000000000006");
  var p=api.detail(W,assignedPost,as(3));
  var consent=api.consent(W,assignedPost,new SupportWorkspaceConsentInput("REOPEN",null,((Number)p.get("scopeRevision")).longValue(),((Number)p.get("version")).longValue()),as(3));
  api.reopen(W,assignedPost,new SupportWorkspaceReopenInput((UUID)consent.get("consentId"),((Number)p.get("version")).longValue(),"Search while current Helper continues"),as(1));
  var submitted=submissions.submit(W,assignedTask,"phase3-reopen-submit",new TaskSubmissionSubmissionInput(0L,"Finished before replacement","https://example.test/reopen"),as(3));
  db.update("UPDATE checkpoint SET status='CLOSED' WHERE id=?",submitted.get("checkpointId"));
  var reviewed=reviews.review(W,(UUID)submitted.get("submissionId"),"phase3-reopen-review",new TaskReviewReviewInput(1L,"ACCEPTED",null,null),as(1));
  assertEquals("DONE",reviewed.get("workStatus"));
  assertEquals("COMPLETED",db.queryForObject("SELECT status FROM support_post WHERE id=?",String.class,assignedPost));
  assertEquals(1,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,assignedTask));
 }
 @Test @Transactional void overdueHandoffPreservesOriginalDeadlineAndRecordsEvent(){
  UUID task=UUID.fromString("60000000-0000-4000-8000-000000000004");
  java.sql.Timestamp original=db.queryForObject("SELECT deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,task);
  java.sql.Timestamp target=db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,T);
  var created=supportPosts.publish(W,task,new TaskSupportPostPostInput(0L,"Public task takeover for overdue work"),as(1));
  UUID post=(UUID)created.get("postId");
  java.sql.Timestamp handoffTarget=java.sql.Timestamp.from(target.toInstant().plusSeconds(3600));
  assertThrows(org.springframework.web.server.ResponseStatusException.class,()->api.refresh(W,post,new SupportWorkspaceRefreshInput(0,0,"Overdue scope and new checkpoint deadline",handoffTarget.toInstant().atOffset(java.time.ZoneOffset.UTC)),as(1)));
  deadlines.followUp(W,task,new TaskDeadlineFollowUpInput(0L,target.toInstant().atOffset(java.time.ZoneOffset.UTC),"Closed checkpoint follow-up before handoff"),as(1));
  var refreshed=api.refresh(W,post,new SupportWorkspaceRefreshInput(0,1,"Overdue scope and new checkpoint deadline",handoffTarget.toInstant().atOffset(java.time.ZoneOffset.UTC)),as(1));
  long revision=((Number)refreshed.get("scopeRevision")).longValue(),version=((Number)refreshed.get("version")).longValue();
  var offered=api.offer(W,post,new SupportWorkspaceOfferInput(revision,version,true),as(3));
  UUID offer=(UUID)offered.get("offerId");
  var proposed=api.propose(W,post,new SupportWorkspaceProposeInput(offer,version,0),as(1));
  version=((Number)proposed.get("version")).longValue();
  var consent=api.consent(W,post,new SupportWorkspaceConsentInput("HANDOFF",offer,revision,version),as(2));
  var handoff=api.handoff(W,post,new SupportWorkspaceHandoffInput(offer,(UUID)consent.get("consentId"),1,version,0),as(1));
  assertEquals(original,db.queryForObject("SELECT deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,task));
  assertEquals(handoffTarget,db.queryForObject("SELECT current_deadline_at FROM task WHERE id=?",java.sql.Timestamp.class,task));
  assertEquals(1,db.queryForObject("SELECT count(*) FROM task_deadline_event WHERE task_id=? AND kind='HANDOFF' AND source_handoff_id=?",Integer.class,task,handoff.get("handoffId")));
 }
}
