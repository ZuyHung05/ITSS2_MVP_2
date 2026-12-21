package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hanare.dto.request.TaskSupportDirectInput;
import com.hanare.service.SlackNotificationDelivery;
import com.hanare.service.TaskSupportPostService;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest(properties={"DEMO_ENABLED=true","APP_BASE_URL=https://demo.example.test"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6SupportWebhookTest {
 static final UUID W=UUID.fromString("26000000-0000-4000-8000-000000000001");
 static final CopyOnWriteArrayList<String> MESSAGES=new CopyOnWriteArrayList<>();
 static final AtomicInteger STATUS=new AtomicInteger(200);
 static final AtomicInteger DELAY_MS=new AtomicInteger();
 static final HttpServer SERVER;
 static {
  try {
   SERVER=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
   SERVER.createContext("/webhook",exchange->{
    MESSAGES.add(new String(exchange.getRequestBody().readAllBytes(),StandardCharsets.UTF_8));
    try { Thread.sleep(DELAY_MS.get()); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    exchange.sendResponseHeaders(STATUS.get(),-1);exchange.close();
   });
   SERVER.start();
  } catch(Exception e) { throw new ExceptionInInitializerError(e); }
 }
 @DynamicPropertySource static void props(DynamicPropertyRegistry registry) {
  registry.add("SLACK_WEBHOOK_26000000000040008000000000000001",()->"http://127.0.0.1:"+SERVER.getAddress().getPort()+"/webhook");
 }
 @AfterAll static void stop() { SERVER.stop(0); }
 @Autowired MockMvc mvc; @Autowired JdbcTemplate db; @Autowired ObjectMapper json;
 @Autowired SlackNotificationDelivery delivery; @Autowired TaskSupportPostService posts; @Autowired TransactionTemplate tx;
 private String token(String key) throws Exception {
  return json.readTree(mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON).content("{\"accountKey\":\""+key+"\"}"))
    .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).path("accessToken").asText();
 }
 private UUID task(String person) {
  return db.queryForObject("SELECT t.id FROM task t JOIN users u ON u.id=t.current_assignee_user_id WHERE t.workspace_id=? AND u.display_name=? AND t.work_status='IN_PROGRESS' ORDER BY t.current_deadline_at LIMIT 1",UUID.class,W,person);
 }
 private String publish(UUID task,String action,String token,String key) throws Exception {
  var result=mvc.perform(post("/api/tasks/"+task+"/"+action).header("Authorization","Bearer "+token).header("Idempotency-Key",key)
    .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":0}")).andExpect(status().isCreated()).andReturn();
  return json.readTree(result.getResponse().getContentAsString()).path("requestId").asText();
 }
 @Test void notifiesEligibleMembersInAppOnceWithoutPrivateReasonOrWebhook() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");MESSAGES.clear();STATUS.set(200);
  String nam=token("nam"),minh=token("minh"),lan=token("lan");
  UUID namTask=task("Nam"),haiTask=task("Hải");
  db.update("INSERT INTO help_request(id,task_id,requester_id,private_reason,status) VALUES(?,?,?,'RIÊNG_TƯ_KHÔNG_CHIA_SẺ','OPEN')",UUID.randomUUID(),namTask,UUID.fromString("26100000-0000-4000-8000-000000000004"));
  String namPost=publish(namTask,"help-request",nam,"notify-nam");
  String haiPost=publish(haiTask,"publish-support",minh,"notify-hai");
  assertEquals(namPost,publish(namTask,"help-request",nam,"notify-nam"));
  String url="/api/workspaces/"+W+"/notifications";
  var inbox=json.readTree(mvc.perform(get(url).header("Authorization","Bearer "+lan))
    .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8)).path("items");
  assertEquals(2,inbox.size());
  assertTrue(inbox.toString().contains(namPost) && inbox.toString().contains(haiPost));
  assertTrue(inbox.toString().contains("Hoàn thiện trang báo cáo"));
  assertFalse(inbox.toString().contains("RIÊNG_TƯ_KHÔNG_CHIA_SẺ"));
  for(var item:inbox) {
    assertEquals("SUPPORT_POST_OPENED",item.get("type").asText());
    var payload=json.readTree(item.get("payload").asText());
    assertEquals(10,payload.get("pointsPercent").asInt());
    assertTrue(Instant.parse(payload.get("deadlineAt").asText()).isAfter(Instant.now()));
  }
  var read=url+"/"+inbox.get(0).get("id").asText()+"/read";
  mvc.perform(post(read).header("Authorization","Bearer "+nam).header("Idempotency-Key","wrong-reader"))
    .andExpect(status().isNotFound());
  mvc.perform(post(read).header("Authorization","Bearer "+lan).header("Idempotency-Key","read-one"))
    .andExpect(status().isOk());
  assertEquals(1,db.queryForObject("SELECT count(*) FROM app_notification WHERE workspace_id=? AND read_at IS NOT NULL",Integer.class,W));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM app_notification a JOIN task t ON a.payload_json->>'taskId'=t.id::text WHERE a.workspace_id=? AND a.recipient_user_id=t.current_assignee_user_id",Integer.class,W));
  UUID otherHai=db.queryForObject("SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id='26100000-0000-4000-8000-000000000005' AND id<>?",UUID.class,W,haiTask);
  tx.executeWithoutResult(status->{
   posts.publishDemo(otherHai,new TaskSupportDirectInput(0L),"rolled-back-support",new UsernamePasswordAuthenticationToken(UUID.fromString("26100000-0000-4000-8000-000000000001"),null),true);
   status.setRollbackOnly();
  });
  assertEquals(6,db.queryForObject("SELECT count(*) FROM app_notification WHERE workspace_id=? AND type='SUPPORT_POST_OPENED'",Integer.class,W));
  assertTrue(MESSAGES.isEmpty());
 }
 @Test void errorsHaveDistinctResultsAndAreNotAutomaticallyRetried() {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");MESSAGES.clear();
  UUID run=db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?",UUID.class,W);
  UUID a=UUID.randomUUID(),b=UUID.randomUUID();
  STATUS.set(400);assertEquals("FAILED",delivery.supportOpened(W,run,a,1,"Việc",Instant.now(),Instant.now()));
  STATUS.set(500);assertEquals("UNKNOWN",delivery.supportOpened(W,run,b,1,"Việc",Instant.now(),Instant.now()));
  STATUS.set(200);assertEquals("DUPLICATE",delivery.supportOpened(W,run,a,1,"Việc",Instant.now(),Instant.now()));
  assertEquals("DUPLICATE",delivery.supportOpened(W,run,b,1,"Việc",Instant.now(),Instant.now()));
  assertEquals(2,MESSAGES.size());
 }
 @Test void timeoutHasUnknownOutcomeAndIsNotRetried() {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");MESSAGES.clear();STATUS.set(200);DELAY_MS.set(6000);
  try {
   UUID run=db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?",UUID.class,W);
   UUID post=UUID.randomUUID();
   assertEquals("UNKNOWN",delivery.supportOpened(W,run,post,1,"Việc",Instant.now(),Instant.now()));
   assertEquals("DUPLICATE",delivery.supportOpened(W,run,post,1,"Việc",Instant.now(),Instant.now()));
   assertEquals(1,MESSAGES.size());
   assertEquals("DELIVERY_OUTCOME_UNKNOWN",db.queryForObject("SELECT error_message FROM notification_logs WHERE workspace_id=? AND event_type='SUPPORT_POST_OPENED' AND status='UNKNOWN'",String.class,W));
  } finally { DELAY_MS.set(0); }
 }
}
