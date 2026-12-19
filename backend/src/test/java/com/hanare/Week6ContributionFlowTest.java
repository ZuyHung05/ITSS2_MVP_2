package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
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
class Week6ContributionFlowTest {
 @Autowired MockMvc mvc; @Autowired JdbcTemplate db; @Autowired ObjectMapper json;
 static final String W="26000000-0000-4000-8000-000000000001";
 String login(String key) throws Exception { return json.readTree(mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON).content("{\"accountKey\":\""+key+"\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).path("accessToken").asText(); }
 JsonNode read(String path,String token) throws Exception { return json.readTree(mvc.perform(get(path).header("Authorization","Bearer "+token)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()); }
 JsonNode send(String path,String token,String key,String body,int expected) throws Exception { var result=mvc.perform(post(path).header("Authorization","Bearer "+token).header("Idempotency-Key",key).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().is(expected)).andReturn();return json.readTree(result.getResponse().getContentAsString()); }
 void points(String token,int confirmed,int pending) throws Exception { var p=read("/api/workspaces/"+W+"/contributions/me",token);assertEquals(confirmed,p.path("confirmedPoints").asInt());assertEquals(pending,p.path("pendingPoints").asInt()); }
 UUID task(String name) { return db.queryForObject("SELECT t.id FROM task t JOIN users u ON u.id=t.current_assignee_user_id WHERE t.workspace_id=?::uuid AND u.display_name=? AND t.work_status='IN_PROGRESS' ORDER BY t.current_deadline_at LIMIT 1",UUID.class,W,name); }
 void submitAndApprove(UUID task,String member,String lead,int version,String suffix) throws Exception {
  var submission=send("/api/tasks/"+task+"/submit",member,"submit-"+suffix,"{\"expectedVersion\":"+version+",\"resultText\":\"Đã xong\",\"evidenceImageUrl\":\"https://example.test/anh\"}",200);
  send("/api/tasks/"+task+"/review",lead,"review-"+suffix,"{\"submissionId\":\""+submission.path("submissionId").asText()+"\",\"expectedVersion\":"+(version+1)+",\"decision\":\"APPROVED\"}",200);
 }
 @Test void originalAndTransferredWorkFollowTheSameLedger() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");String lan=login("lan"),nam=login("nam"),minh=login("minh");UUID lanTask=task("Lan"),namTask=task("Nam");
  points(lan,10,10);points(nam,10,10);
  assertTrue(read("/api/workspaces/"+W+"/contributions/me/history",lan).toString().contains("PENDING"));
  submitAndApprove(lanTask,lan,minh,0,"lan");points(lan,20,0);
  String post=send("/api/tasks/"+namTask+"/help-request",nam,"post-nam","{\"expectedVersion\":0}",201).path("requestId").asText();
  var claim=send("/api/support-requests/"+post+"/claim",lan,"claim-nam","{\"expectedPostVersion\":0,\"expectedTaskVersion\":0,\"scopeRevision\":1}",200);
  assertEquals(namTask.toString(),claim.path("taskId").asText());points(lan,20,10);points(nam,10,0);
  assertEquals(70,read("/api/workspaces/"+W+"/contributions/me",lan).path("confirmedBudget").asInt());
  submitAndApprove(namTask,lan,minh,1,"support");points(lan,30,0);points(nam,10,0);
  assertEquals(80,read("/api/workspaces/"+W+"/contributions/me",lan).path("confirmedBudget").asInt());
  var history=read("/api/workspaces/"+W+"/contributions/me/history",lan).toString();
  assertTrue(history.contains("RECEIVED"));assertTrue(history.contains("AWARDED"));assertTrue(history.contains("workStatus"));
  assertEquals(10,db.queryForObject("SELECT count(*) FROM task WHERE workspace_id=?::uuid",Integer.class,W));
  assertEquals(8,db.queryForObject("SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?::uuid",Integer.class,W));
 }
}
