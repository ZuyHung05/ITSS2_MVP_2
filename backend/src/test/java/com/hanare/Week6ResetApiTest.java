package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.concurrent.Executors;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties={"DEMO_ENABLED=true","DEMO_SESSION_CODE=week6-test-one-time-code-0123456789"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6ResetApiTest {
 @Autowired MockMvc mvc;
 @Autowired JdbcTemplate db;
 @Autowired ObjectMapper json;
 @BeforeEach void clearAccess() {
  db.update("DELETE FROM week6_demo_reset_request");
  db.update("DELETE FROM week6_demo_session");
  db.update("DELETE FROM week6_demo_used_code");
 }
 @Test void sessionIsOneUseAndConcurrentResetReplaysTheSameResult() throws Exception {
  mvc.perform(post("/api/demo/reset").header("Idempotency-Key","missing")).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/demo/session").contentType(MediaType.APPLICATION_JSON).content("{\"code\":\"sai\"}")).andExpect(status().isUnauthorized());
  var issued=mvc.perform(post("/api/demo/session").contentType(MediaType.APPLICATION_JSON)
      .content("{\"code\":\"week6-test-one-time-code-0123456789\"}")).andExpect(status().isOk()).andReturn();
  String token=json.readTree(issued.getResponse().getContentAsString()).path("sessionToken").asText();
  assertFalse(token.isBlank());
  var accounts=mvc.perform(get("/api/demo/accounts").header("X-Demo-Session",token)).andExpect(status().isOk()).andReturn();
  assertTrue(json.readTree(accounts.getResponse().getContentAsString()).path("canReset").asBoolean());
  mvc.perform(post("/api/demo/session").contentType(MediaType.APPLICATION_JSON)
      .content("{\"code\":\"week6-test-one-time-code-0123456789\"}")).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/demo/reset").header("X-Demo-Session",token).header("Idempotency-Key","bad-body")
      .contentType(MediaType.APPLICATION_JSON).content("{\"workspaceId\":\"khac\"}")).andExpect(status().isBadRequest());
  CountDownLatch start=new CountDownLatch(1);
  var executor=Executors.newFixedThreadPool(2);
  try {
   var futures=java.util.stream.IntStream.range(0,2).mapToObj(i->executor.submit(()->{
    start.await();
    return mvc.perform(post("/api/demo/reset").header("X-Demo-Session",token).header("Idempotency-Key","same-reset"))
      .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
   })).toList();
   start.countDown();
   var first=json.readTree(futures.get(0).get()); var second=json.readTree(futures.get(1).get());
   assertEquals(first,second);
   assertEquals(6,first.path("week").asInt());
   assertEquals(60,first.path("confirmedPoints").asInt());
   assertEquals(first.path("runId").asText(),db.queryForObject("SELECT run_id::text FROM week6_demo_state",String.class));
   assertEquals(1,db.queryForObject("SELECT count(*) FROM week6_demo_reset_request WHERE request_key='same-reset'",Integer.class));
  } finally { executor.shutdownNow(); }
  db.update("UPDATE week6_demo_session SET expires_at=now()-interval '1 second'");
  mvc.perform(post("/api/demo/reset").header("X-Demo-Session",token).header("Idempotency-Key","expired")).andExpect(status().isUnauthorized());
 }
}
