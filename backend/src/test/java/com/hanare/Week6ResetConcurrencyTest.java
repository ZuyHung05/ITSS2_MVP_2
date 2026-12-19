package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.util.List;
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
@AutoConfigureMockMvc @ActiveProfiles("test")
class Week6ResetConcurrencyTest {
 private static final String W="26000000-0000-4000-8000-000000000001";
 @Autowired MockMvc mvc; @Autowired JdbcTemplate db; @Autowired ObjectMapper json;
 private String login(String name) throws Exception {
  return json.readTree(mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON)
   .content("{\"accountKey\":\""+name+"\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).path("accessToken").asText();
 }
 private JsonNode send(String url,String token,String body,int expected) throws Exception {
  return json.readTree(mvc.perform(post(url).header("Authorization","Bearer "+token).header("Idempotency-Key",UUID.randomUUID().toString())
   .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().is(expected)).andReturn().getResponse().getContentAsString());
 }
 private UUID task(String name){return db.queryForObject("SELECT t.id FROM task t JOIN users u ON u.id=t.current_assignee_user_id WHERE t.workspace_id=?::uuid AND u.display_name=? AND t.work_status='IN_PROGRESS' ORDER BY t.current_deadline_at LIMIT 1",UUID.class,W,name);}
 private void verifySeed(UUID oldTask){
  assertEquals(0,db.queryForObject("SELECT count(*) FROM task WHERE id=?",Integer.class,oldTask));
  assertEquals(10,db.queryForObject("SELECT count(*) FROM task WHERE workspace_id=?::uuid",Integer.class,W));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM support_post WHERE workspace_id=?::uuid",Integer.class,W));
  assertEquals(6,db.queryForObject("SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?::uuid",Integer.class,W));
  assertEquals(new BigDecimal("60.0000"),db.queryForObject("SELECT sum(l.points_percent) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?::uuid",BigDecimal.class,W));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM task_handoff h JOIN task t ON t.id=h.task_id WHERE t.workspace_id=?::uuid",Integer.class,W));
 }
 private void raceReset(String url,String token,String body,UUID oldTask,int success) throws Exception {
  CountDownLatch start=new CountDownLatch(1);var pool=Executors.newFixedThreadPool(2);
  try {
   var action=pool.submit(()->{start.await();return mvc.perform(post(url).header("Authorization","Bearer "+token).header("Idempotency-Key",UUID.randomUUID().toString()).contentType(MediaType.APPLICATION_JSON).content(body)).andReturn().getResponse().getStatus();});
   var reset=pool.submit(()->{start.await();return db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");});
   start.countDown();int result=action.get();reset.get();
   assertTrue(List.of(success,401,403,404,409).contains(result),"Unexpected action status: "+result);
   verifySeed(oldTask);
  } finally {pool.shutdownNow();}
 }
 @Test void resetRacesWithPublishingClaimingAndReviewingWithoutPartialData() throws Exception {
  for(int round=0;round<3;round++){
   db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");String nam=login("nam");UUID namTask=task("Nam");
   raceReset("/api/tasks/"+namTask+"/help-request",nam,"{\"expectedVersion\":0}",namTask,201);
   db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");nam=login("nam");String lan=login("lan");namTask=task("Nam");
   String request=send("/api/tasks/"+namTask+"/help-request",nam,"{\"expectedVersion\":0}",201).path("requestId").asText();
   raceReset("/api/support-requests/"+request+"/claim",lan,"{\"expectedPostVersion\":0,\"expectedTaskVersion\":0,\"scopeRevision\":1}",namTask,200);
   db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");lan=login("lan");String minh=login("minh");UUID lanTask=task("Lan");
   String submission=send("/api/tasks/"+lanTask+"/submit",lan,"{\"expectedVersion\":0,\"resultText\":\"Đã xong\",\"evidenceImageUrl\":\"https://example.test/anh\"}",200).path("submissionId").asText();
   raceReset("/api/tasks/"+lanTask+"/review",minh,"{\"submissionId\":\""+submission+"\",\"expectedVersion\":1,\"decision\":\"APPROVED\"}",lanTask,200);
  }
 }
}
