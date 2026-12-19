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
 private void waitFor(int count) throws Exception {
  long end=System.nanoTime()+java.time.Duration.ofSeconds(8).toNanos();
  while(MESSAGES.size()<count && System.nanoTime()<end) Thread.sleep(25);
  assertEquals(count,MESSAGES.size());
 }
 @Test void postsAfterCommitOnceWithCorrectLinksAndNoPrivateReason() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");MESSAGES.clear();STATUS.set(200);
  String nam=token("nam"),minh=token("minh");UUID namTask=task("Nam"),haiTask=task("Hải");
  db.update("INSERT INTO help_request(id,task_id,requester_id,private_reason,status) VALUES(?,?,?,'RIÊNG_TƯ_KHÔNG_CHIA_SẺ','OPEN')",UUID.randomUUID(),namTask,UUID.fromString("26100000-0000-4000-8000-000000000004"));
  String namPost=publish(namTask,"help-request",nam,"webhook-nam");
  String haiPost=publish(haiTask,"publish-support",minh,"webhook-hai");
  waitFor(2);
  assertTrue(MESSAGES.stream().anyMatch(m->m.contains(namPost) && m.contains("Hoàn thiện trang báo cáo")));
  assertTrue(MESSAGES.stream().anyMatch(m->m.contains(haiPost) && m.contains("Hạn cũ") && m.contains("Hạn xử lý")));
  assertTrue(MESSAGES.stream().allMatch(m->m.contains("+10%") && m.contains("https://demo.example.test/support-workspace?workspaceId=") && !m.contains("RIÊNG_TƯ_KHÔNG_CHIA_SẺ")));
  assertEquals(namPost,publish(namTask,"help-request",nam,"webhook-nam"));
  UUID run=db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?",UUID.class,W);
  assertEquals("DUPLICATE",delivery.supportOpened(W,run,UUID.fromString(namPost),1,"Tên",Instant.now(),Instant.now()));
  assertEquals(2,MESSAGES.size());
  assertEquals(2,db.queryForObject("SELECT count(*) FROM notification_logs WHERE workspace_id=? AND event_type='SUPPORT_POST_OPENED' AND status='SENT' AND source='EVENT'",Integer.class,W));
  UUID otherHai=db.queryForObject("SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id='26100000-0000-4000-8000-000000000005' AND id<>?",UUID.class,W,haiTask);
  tx.executeWithoutResult(status->{
   posts.publishDemo(otherHai,new TaskSupportDirectInput(0L),"rolled-back-support",new UsernamePasswordAuthenticationToken(UUID.fromString("26100000-0000-4000-8000-000000000001"),null),true);
   status.setRollbackOnly();
  });
  Thread.sleep(200);assertEquals(2,MESSAGES.size());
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
