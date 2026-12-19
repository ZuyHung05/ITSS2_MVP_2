package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties={"DEMO_ENABLED=true","SLACK_WEBHOOK_26000000000040008000000000000001=","DEMO_EVIDENCE_IMAGE_URL=https://example.test/anh"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6SupportPostTest {
 @Autowired MockMvc mvc; @Autowired JdbcTemplate db; @Autowired ObjectMapper json;
 @Autowired com.hanare.service.SlackNotificationDelivery delivery;
 static final String W="26000000-0000-4000-8000-000000000001", PRIVATE="LY_DO_RIENG_TU_KHONG_CHIA_SE";
 private String token(String key) throws Exception {
  return json.readTree(mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON)
    .content("{\"accountKey\":\""+key+"\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).path("accessToken").asText();
 }
 private UUID task(String person) {
  return db.queryForObject("SELECT t.id FROM task t JOIN users u ON u.id=t.current_assignee_user_id WHERE t.workspace_id=?::uuid AND u.display_name=? AND t.work_status='IN_PROGRESS' ORDER BY t.current_deadline_at LIMIT 1",UUID.class,W,person);
 }
 private org.springframework.test.web.servlet.ResultActions send(UUID task,String action,String token,String key) throws Exception {
  return mvc.perform(post("/api/tasks/"+task+"/"+action).header("Authorization","Bearer "+token).header("Idempotency-Key",key)
    .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":0}"));
 }
 @Test void memberAndLeadPublishSeparatePostsWithoutPrivateReasons() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  String nam=token("nam"),minh=token("minh"),lan=token("lan");UUID namTask=task("Nam"),haiTask=task("Hải");
  UUID namId=UUID.fromString("26100000-0000-4000-8000-000000000004");
  db.update("INSERT INTO help_request(id,task_id,requester_id,private_reason,status) VALUES(?,?,?,?,'OPEN')",UUID.randomUUID(),namTask,namId,PRIVATE);
  mvc.perform(post("/api/tasks/"+namTask+"/help-request").header("Authorization","Bearer "+lan).header("Idempotency-Key","not-owner")
   .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":0}")).andExpect(status().isForbidden());
  send(namTask,"publish-support",minh,"not-overdue").andExpect(status().isConflict());
  send(haiTask,"publish-support",nam,"not-lead").andExpect(status().isForbidden());
  var first=send(namTask,"help-request",nam,"nam-post").andExpect(status().isCreated()).andReturn();
  var repeated=send(namTask,"help-request",nam,"nam-post").andExpect(status().isCreated()).andReturn();
  assertEquals(json.readTree(first.getResponse().getContentAsString()),json.readTree(repeated.getResponse().getContentAsString()));
  send(namTask,"help-request",nam,"duplicate").andExpect(status().isConflict());
  var second=send(haiTask,"publish-support",minh,"hai-post").andExpect(status().isCreated()).andReturn();
  String post=json.readTree(second.getResponse().getContentAsString()).path("requestId").asText();
  assertNotEquals(json.readTree(first.getResponse().getContentAsString()).path("requestId").asText(),post);
  assertEquals(2,db.queryForObject("SELECT count(*) FROM support_post WHERE workspace_id=?::uuid AND status='OPEN'",Integer.class,W));
  assertEquals(2,db.queryForObject("SELECT count(*) FROM support_event e JOIN support_post p ON p.id=e.post_id WHERE p.workspace_id=?::uuid AND e.kind='OPENED'",Integer.class,W));
  assertTrue(db.queryForObject("SELECT target_deadline_at>t.current_deadline_at FROM support_post p JOIN task t ON t.id=p.task_id WHERE p.id=?::uuid",Boolean.class,post));
  var list=mvc.perform(get("/api/workspaces/"+W+"/support-posts").header("Authorization","Bearer "+lan)).andExpect(status().isOk()).andReturn();
  var detail=mvc.perform(get("/api/workspaces/"+W+"/support-posts/"+post).header("Authorization","Bearer "+lan)).andExpect(status().isOk()).andReturn();
  String namPost=json.readTree(first.getResponse().getContentAsString()).path("requestId").asText();
  var namDetail=mvc.perform(get("/api/workspaces/"+W+"/support-posts/"+namPost).header("Authorization","Bearer "+lan)).andExpect(status().isOk()).andReturn();
  assertFalse(list.getResponse().getContentAsString().contains(PRIVATE));assertFalse(detail.getResponse().getContentAsString().contains(PRIVATE));
  assertFalse(namDetail.getResponse().getContentAsString().contains(PRIVATE));
  assertFalse(db.queryForObject("SELECT string_agg(coalesce(reason,''),' ') FROM support_event",String.class).contains(PRIVATE));
 }
 @Test void simultaneousPublishingProducesOnePost() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");String minh=token("minh");UUID task=task("Hải");
  CountDownLatch start=new CountDownLatch(1);var pool=Executors.newFixedThreadPool(2);
  try {
   var results=java.util.stream.IntStream.range(0,2).mapToObj(i->pool.submit(()->{start.await();return send(task,"publish-support",minh,"publish-race-"+i).andReturn().getResponse().getStatus();})).toList();
   start.countDown();assertEquals(java.util.Set.of(201,409),java.util.Set.of(results.get(0).get(),results.get(1).get()));
  } finally { pool.shutdownNow(); }
  assertEquals(1,db.queryForObject("SELECT count(*) FROM support_post WHERE task_id=?",Integer.class,task));
 }
 @Test void submittedAndFinishedTasksCannotBePublished() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");String nam=token("nam");UUID task=task("Nam");
  db.update("UPDATE task SET work_status='SUBMITTED' WHERE id=?",task);
  send(task,"help-request",nam,"submitted-post").andExpect(status().isConflict());
  db.update("UPDATE task SET work_status='DONE' WHERE id=?",task);
  send(task,"help-request",nam,"done-post").andExpect(status().isConflict());
 }
 @Test void missingWebhookIsRecordedAndDoesNotCauseAnErrorOrRetry() {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  UUID workspace=UUID.fromString(W),run=db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?",UUID.class,workspace),post=UUID.randomUUID();
  assertEquals("SKIPPED",delivery.supportOpened(workspace,run,post,1,"Việc mẫu",java.time.Instant.now(),java.time.Instant.now()));
  assertEquals("DUPLICATE",delivery.supportOpened(workspace,run,post,1,"Việc mẫu",java.time.Instant.now(),java.time.Instant.now()));
  assertEquals(1,db.queryForObject("SELECT count(*) FROM notification_logs WHERE workspace_id=? AND event_type='SUPPORT_POST_OPENED' AND status='SKIPPED'",Integer.class,workspace));
 }
 @Test void twoHelpersRaceForTheSameOriginalTask() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  String nam=token("nam"),lan=token("lan"),hoang=token("hoang"),minh=token("minh");UUID task=task("Nam");
  String post=json.readTree(send(task,"help-request",nam,"claim-post").andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()).path("requestId").asText();
  String body="{\"expectedPostVersion\":0,\"expectedTaskVersion\":0,\"scopeRevision\":1}";
  mvc.perform(post("/api/support-requests/"+post+"/claim").header("Authorization","Bearer "+nam).header("Idempotency-Key","self")
    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
  mvc.perform(post("/api/support-requests/"+post+"/claim").header("Authorization","Bearer "+minh).header("Idempotency-Key","lead")
    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
  CountDownLatch start=new CountDownLatch(1);var pool=Executors.newFixedThreadPool(2);
  try {
   var results=java.util.stream.IntStream.range(0,2).mapToObj(i->pool.submit(()->{start.await();return mvc.perform(post("/api/support-requests/"+post+"/claim")
      .header("Authorization","Bearer "+(i==0?lan:hoang)).header("Idempotency-Key","claim-"+i).contentType(MediaType.APPLICATION_JSON).content(body)).andReturn().getResponse().getStatus();})).toList();
   start.countDown();assertEquals(java.util.Set.of(200,409),java.util.Set.of(results.get(0).get(),results.get(1).get()));
  } finally { pool.shutdownNow(); }
  assertEquals(10,db.queryForObject("SELECT count(*) FROM task WHERE workspace_id=?::uuid",Integer.class,W));
  assertEquals(6,db.queryForObject("SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?::uuid",Integer.class,W));
  assertEquals("26100000-0000-4000-8000-000000000004",db.queryForObject("SELECT original_assignee_user_id::text FROM task WHERE id=?",String.class,task));
  assertEquals(1,db.queryForObject("SELECT count(*) FROM task_handoff h JOIN support_offer o ON o.id=h.offer_id WHERE h.task_id=? AND o.status='SELECTED' AND h.confirmed_by=h.to_user_id AND h.consent_id IS NULL",Integer.class,task));
 }
 @Test void overdueTaskGetsNewDeadlineWithoutChangingPastReports() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");String minh=token("minh"),lan=token("lan");UUID task=task("Hải");
  String post=json.readTree(send(task,"publish-support",minh,"overdue-post").andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()).path("requestId").asText();
  String body="{\"expectedPostVersion\":0,\"expectedTaskVersion\":0,\"scopeRevision\":1}";
  mvc.perform(post("/api/support-requests/"+post+"/claim").header("Authorization","Bearer "+lan).header("Idempotency-Key","overdue-claim")
    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
  assertEquals(1,db.queryForObject("SELECT count(*) FROM task_deadline_event WHERE task_id=? AND kind='HANDOFF'",Integer.class,task));
  assertEquals(2,db.queryForObject("SELECT count(*) FROM checkpoint_report r JOIN checkpoint c ON c.id=r.checkpoint_id WHERE c.workspace_id=?::uuid AND r.status='MISSING'",Integer.class,W));
  mvc.perform(post("/api/tasks/"+task+"/submit").header("Authorization","Bearer "+lan).header("Idempotency-Key","overdue-submit")
    .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":1,\"resultText\":\"Đã xong\",\"evidenceImageUrl\":\"https://example.test/anh\"}"))
    .andExpect(status().isOk());
 }
}
