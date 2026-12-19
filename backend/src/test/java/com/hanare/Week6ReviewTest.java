package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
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

@SpringBootTest(properties="DEMO_ENABLED=true")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6ReviewTest {
 @Autowired MockMvc mvc; @Autowired JdbcTemplate db; @Autowired ObjectMapper json;
 static final String W="26000000-0000-4000-8000-000000000001";
 static final String LAN="26100000-0000-4000-8000-000000000002";
 private String token(String key) throws Exception {
  var result=mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON).content("{\"accountKey\":\""+key+"\"}"))
    .andExpect(status().isOk()).andReturn();
  return json.readTree(result.getResponse().getContentAsString()).path("accessToken").asText();
 }
 private UUID lanTask() { return db.queryForObject("SELECT id FROM task WHERE workspace_id=?::uuid AND current_assignee_user_id=?::uuid AND work_status='IN_PROGRESS'",UUID.class,W,LAN); }
 private JsonNode submit(UUID task,String token,long version,String key) throws Exception {
  var response=mvc.perform(post("/api/workspaces/"+W+"/tasks/"+task+"/submissions").header("Authorization","Bearer "+token).header("Idempotency-Key",key)
   .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":"+version+",\"resultText\":\"Đã xong\",\"evidenceUrl\":\"https://example.test/minh-chung\"}"))
   .andExpect(status().isCreated()).andReturn();
  return json.readTree(response.getResponse().getContentAsString());
 }
 private JsonNode dashboard(String token) throws Exception {
  return json.readTree(mvc.perform(get("/api/workspaces/"+W+"/dashboard").header("Authorization","Bearer "+token))
   .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
 }
 @Test void openCheckpointApprovalAwardsOriginalWorkExactlyOnceInARace() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  String lan=token("lan"),minh=token("minh");UUID task=lanTask();
  String sub=submit(task,lan,0,"approve-submit").path("submissionId").asText();
  var before=dashboard(minh); var taskRow=java.util.stream.StreamSupport.stream(before.path("priorityTasks").spliterator(),false)
    .filter(row->task.toString().equals(row.path("id").asText())).findFirst().orElseThrow();
  assertTrue(taskRow.path("canReview").asBoolean());
  var queue=mvc.perform(get("/api/workspaces/"+W+"/dashboard/review-queue").header("Authorization","Bearer "+minh)).andExpect(status().isOk()).andReturn();
  assertTrue(queue.getResponse().getContentAsString().contains(sub));
  String body="{\"submissionId\":\""+sub+"\",\"expectedVersion\":1,\"decision\":\"APPROVED\"}";
  mvc.perform(post("/api/tasks/"+task+"/review").header("Authorization","Bearer "+lan).header("Idempotency-Key","member-review")
    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
  String another=db.queryForObject("SELECT id::text FROM task_submission WHERE task_id<>? LIMIT 1",String.class,task);
  String mismatch="{\"submissionId\":\""+another+"\",\"expectedVersion\":1,\"decision\":\"APPROVED\"}";
  mvc.perform(post("/api/tasks/"+task+"/review").header("Authorization","Bearer "+minh).header("Idempotency-Key","wrong-task")
    .contentType(MediaType.APPLICATION_JSON).content(mismatch)).andExpect(status().isConflict());
  CountDownLatch start=new CountDownLatch(1);var pool=Executors.newFixedThreadPool(2);
  try {
   var futures=java.util.stream.IntStream.range(0,2).mapToObj(i->pool.submit(()->{
    start.await();return mvc.perform(post("/api/tasks/"+task+"/review").header("Authorization","Bearer "+minh).header("Idempotency-Key","race-review-"+i)
      .contentType(MediaType.APPLICATION_JSON).content(body)).andReturn().getResponse().getStatus();
   })).toList();
   start.countDown();var codes=java.util.Set.of(futures.get(0).get(),futures.get(1).get());assertEquals(java.util.Set.of(200,409),codes);
  } finally { pool.shutdownNow(); }
  assertEquals(1,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,task));
  assertEquals(new BigDecimal("70.0000"),db.queryForObject("SELECT sum(l.points_percent) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?::uuid",BigDecimal.class,W));
  assertEquals(new BigDecimal("20.0000"),db.queryForObject("SELECT sum(points_percent) FROM point_ledger WHERE beneficiary_user_id=?::uuid",BigDecimal.class,LAN));
  var after=dashboard(minh);var card=java.util.stream.StreamSupport.stream(after.path("memberCards").spliterator(),false).filter(c->"Lan".equals(c.path("name").asText())).findFirst().orElseThrow();
  assertEquals(0,card.path("thisWeekRemaining").asInt());assertEquals("green",card.path("risk").asText());
 }
 @Test void ledgerFailureRollsBackReviewAndTaskStatus() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  String lan=token("lan"),minh=token("minh");UUID task=lanTask();
  String submission=submit(task,lan,0,"fail-submit").path("submissionId").asText();
  String body="{\"submissionId\":\""+submission+"\",\"expectedVersion\":1,\"decision\":\"APPROVED\"}";
  db.execute("CREATE FUNCTION week6_fail_award() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Lỗi thử nghiệm'; END $$");
  db.execute("CREATE TRIGGER week6_fail_award BEFORE INSERT ON point_ledger FOR EACH ROW EXECUTE FUNCTION week6_fail_award()");
  try {
   assertThrows(Exception.class,()->mvc.perform(post("/api/tasks/"+task+"/review").header("Authorization","Bearer "+minh)
    .header("Idempotency-Key","fail-review").contentType(MediaType.APPLICATION_JSON).content(body)));
   assertEquals("SUBMITTED",db.queryForObject("SELECT work_status FROM task WHERE id=?",String.class,task));
   assertEquals(0,db.queryForObject("SELECT count(*) FROM task_review WHERE submission_id=?::uuid",Integer.class,submission));
   assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,task));
  } finally { db.execute("DROP TRIGGER week6_fail_award ON point_ledger");db.execute("DROP FUNCTION week6_fail_award()"); }
  mvc.perform(post("/api/tasks/"+task+"/review").header("Authorization","Bearer "+minh).header("Idempotency-Key","retry-review")
    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
 }
 @Test void returnRequiresCommentAndAllowsNewSubmissionButRejectsOldOnes() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  String lan=token("lan"),minh=token("minh");UUID task=lanTask();
  String first=submit(task,lan,0,"return-submit").path("submissionId").asText();
  String endpoint="/api/tasks/"+task+"/review";
  String noComment="{\"submissionId\":\""+first+"\",\"expectedVersion\":1,\"decision\":\"FIX_REQUIRED\"}";
  mvc.perform(post(endpoint).header("Authorization","Bearer "+minh).header("Idempotency-Key","no-comment").contentType(MediaType.APPLICATION_JSON).content(noComment)).andExpect(status().isBadRequest());
  String deadline=OffsetDateTime.now().plusDays(1).toString();
  String fix="{\"submissionId\":\""+first+"\",\"expectedVersion\":1,\"decision\":\"FIX_REQUIRED\",\"comment\":\"Bổ sung ảnh\",\"nextDeadlineAt\":\""+deadline+"\"}";
  mvc.perform(post(endpoint).header("Authorization","Bearer "+minh).header("Idempotency-Key","return-review").contentType(MediaType.APPLICATION_JSON).content(fix)).andExpect(status().isOk());
  assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,task));
  String second=submit(task,lan,2,"resubmit").path("submissionId").asText();
  String old="{\"submissionId\":\""+first+"\",\"expectedVersion\":3,\"decision\":\"APPROVED\"}";
  mvc.perform(post(endpoint).header("Authorization","Bearer "+minh).header("Idempotency-Key","old-review").contentType(MediaType.APPLICATION_JSON).content(old)).andExpect(status().isConflict());
  String good="{\"submissionId\":\""+second+"\",\"expectedVersion\":3,\"decision\":\"APPROVED\"}";
  mvc.perform(post(endpoint).header("Authorization","Bearer "+minh).header("Idempotency-Key","new-review").contentType(MediaType.APPLICATION_JSON).content(good)).andExpect(status().isOk());
  assertEquals(1,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,task));
 }
}
