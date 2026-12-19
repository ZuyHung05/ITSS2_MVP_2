package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties={"DEMO_ENABLED=true","DEMO_SESSION_CODE=week6-test-login-code-01234567890"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6DemoLoginTest {
 @Autowired MockMvc mvc;
 @Autowired JdbcTemplate db;
 @Autowired ObjectMapper json;
 @Autowired com.hanare.security.SecurityConfig security;
 private static final String W="26000000-0000-4000-8000-000000000001";
 @Test void quickAccountsAreScopedAndResetInvalidatesTheirTokens() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  var response=mvc.perform(get("/api/demo/accounts")).andExpect(status().isOk()).andReturn().getResponse();
  var accounts=json.readTree(response.getContentAsString());
  assertFalse(accounts.path("canReset").asBoolean());
  assertEquals(List.of("Minh","Lan","Hoàng","Nam","Hải"),
    java.util.stream.StreamSupport.stream(accounts.path("accounts").spliterator(),false).map(x->x.path("displayName").asText()).toList());
  assertEquals("LEAD",accounts.path("accounts").get(0).path("role").asText());
  assertEquals(1,java.util.stream.StreamSupport.stream(accounts.path("accounts").spliterator(),false).filter(x->x.path("role").asText().equals("LEAD")).count());
  mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON).content("{\"accountKey\":\"khac\"}")).andExpect(status().isNotFound());
  List<String> tokens=new ArrayList<>();
  for(String key:List.of("minh","lan","nam")) {
   var login=mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON)
     .content("{\"accountKey\":\""+key+"\"}")).andExpect(status().isOk()).andReturn();
   tokens.add(json.readTree(login.getResponse().getContentAsString()).path("accessToken").asText());
  }
  for(int i=0;i<tokens.size();i++) {
   var me=mvc.perform(get("/api/auth/me").header("Authorization","Bearer "+tokens.get(i))).andExpect(status().isOk()).andReturn();
   assertEquals(List.of("Minh","Lan","Nam").get(i),json.readTree(me.getResponse().getContentAsString()).path("displayName").asText());
  }
  String token=tokens.get(0);
  mvc.perform(get("/api/workspaces/"+W+"/dashboard").header("Authorization","Bearer "+token)).andExpect(status().isOk());
  UUID namTask=db.queryForObject("SELECT id FROM task WHERE workspace_id=?::uuid AND current_assignee_user_id='26100000-0000-4000-8000-000000000004'::uuid AND work_status='IN_PROGRESS'",UUID.class,W);
  UUID lanTask=db.queryForObject("SELECT id FROM task WHERE workspace_id=?::uuid AND current_assignee_user_id='26100000-0000-4000-8000-000000000002'::uuid AND work_status='IN_PROGRESS'",UUID.class,W);
  String lan=tokens.get(1);
  mvc.perform(get("/api/workspaces/"+W+"/tasks/"+namTask).header("Authorization","Bearer "+lan)).andExpect(status().isNotFound());
  mvc.perform(get("/api/workspaces/"+W+"/tasks/"+namTask+"/deadline-history").header("Authorization","Bearer "+lan)).andExpect(status().isNotFound());
  mvc.perform(get("/api/workspaces/"+W+"/tasks/"+lanTask).header("Authorization","Bearer "+lan)).andExpect(status().isOk());
  mvc.perform(get("/api/workspaces/"+W+"/tasks/"+lanTask+"/deadline-history").header("Authorization","Bearer "+lan)).andExpect(status().isOk());
  mvc.perform(get("/api/workspaces/"+W+"/tasks/"+namTask).header("Authorization","Bearer "+token)).andExpect(status().isOk());
  mvc.perform(get("/api/workspaces/"+W+"/dashboard?memberId=26100000-0000-4000-8000-000000000004").header("Authorization","Bearer "+lan)).andExpect(status().isForbidden());
  String normal=security.token(UUID.fromString("10000000-0000-4000-8000-000000000001"));
  mvc.perform(get("/api/workspaces/20000000-0000-4000-8000-000000000001/dashboard").header("Authorization","Bearer "+normal)).andExpect(status().isOk());
  String normalMember=security.token(UUID.fromString("10000000-0000-4000-8000-000000000002"));
  mvc.perform(get("/api/workspaces/20000000-0000-4000-8000-000000000001/tasks/60000000-0000-4000-8000-000000000010").header("Authorization","Bearer "+normalMember)).andExpect(status().isOk());
  mvc.perform(get("/api/workspaces/20000000-0000-4000-8000-000000000001/dashboard").header("Authorization","Bearer "+token)).andExpect(status().isForbidden());
  mvc.perform(post("/api/workspaces").header("Authorization","Bearer "+token).contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Khác\"}")).andExpect(status().isForbidden());
  mvc.perform(put("/api/workspaces/"+W+"/notifications/settings").header("Authorization","Bearer "+token).contentType(MediaType.APPLICATION_JSON).content("{}" )).andExpect(status().isForbidden());
  mvc.perform(post("/api/workspaces/"+W+"/invitations").header("Authorization","Bearer "+token).contentType(MediaType.APPLICATION_JSON).content("{}" )).andExpect(status().isForbidden());
  UUID sample=UUID.fromString("26100000-0000-4000-8000-000000000001");
  UUID other=UUID.fromString("20000000-0000-4000-8000-000000000001");
  db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES (?,?,'MEMBER')",other,sample);
  try {
   var listed=mvc.perform(get("/api/workspaces").header("Authorization","Bearer "+token)).andExpect(status().isOk()).andReturn();
   var groups=json.readTree(listed.getResponse().getContentAsString());
   assertEquals(1,groups.size()); assertEquals(W,groups.get(0).path("id").asText());
  } finally { db.update("DELETE FROM workspace_member WHERE workspace_id=? AND user_id=?",other,sample); }
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  mvc.perform(get("/api/auth/me").header("Authorization","Bearer "+token)).andExpect(status().isUnauthorized());
 }
}
