package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties="DEMO_ENABLED=true")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6EvidenceImageTest {
 @Autowired MockMvc mvc;
 @Autowired JdbcTemplate db;
 @Autowired ObjectMapper json;
 private static final UUID W=UUID.fromString("26000000-0000-4000-8000-000000000001");
 private String token(String key) throws Exception {
  var result=mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON)
    .content("{\"accountKey\":\""+key+"\"}")).andExpect(status().isOk()).andReturn();
  return json.readTree(result.getResponse().getContentAsString()).path("accessToken").asText();
 }
 private byte[] png(int color) throws Exception {
  var image=new BufferedImage(2,2,BufferedImage.TYPE_INT_RGB); image.setRGB(0,0,color);
  var out=new ByteArrayOutputStream(); ImageIO.write(image,"png",out); return out.toByteArray();
 }
 @Test void imageIsValidatedOwnedDurableAndSubmissionIsIdempotent() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  String lan=token("lan"),minh=token("minh"),nam=token("nam");
  UUID lanId=UUID.fromString("26100000-0000-4000-8000-000000000002"),namId=UUID.fromString("26100000-0000-4000-8000-000000000004");
  UUID task=db.queryForObject("SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id=? AND work_status='IN_PROGRESS'",UUID.class,W,lanId);
  UUID otherTask=db.queryForObject("SELECT id FROM task WHERE workspace_id=? AND current_assignee_user_id=? AND work_status='IN_PROGRESS'",UUID.class,W,namId);
  String endpoint="/api/tasks/"+task+"/evidence-image";
  byte[] bytes=png(0x123456);
  var valid=new MockMultipartFile("file","anh.png","image/png",bytes);
  mvc.perform(multipart(endpoint).file(new MockMultipartFile("file","gia.png","image/png","không phải ảnh".getBytes()))
    .header("Authorization","Bearer "+lan).header("Idempotency-Key","invalid-image")).andExpect(status().isBadRequest());
  mvc.perform(multipart(endpoint).file(new MockMultipartFile("file","anh.jpg","image/jpeg",bytes))
    .header("Authorization","Bearer "+lan).header("Idempotency-Key","wrong-type")).andExpect(status().isBadRequest());
  mvc.perform(multipart(endpoint).file(new MockMultipartFile("file","lon.png","image/png",new byte[5*1024*1024+1]))
    .header("Authorization","Bearer "+lan).header("Idempotency-Key","too-large")).andExpect(status().isBadRequest());
  mvc.perform(multipart(endpoint).file(valid).header("Authorization","Bearer "+nam).header("Idempotency-Key","wrong-owner")).andExpect(status().isForbidden());
  var first=mvc.perform(multipart(endpoint).file(valid).header("Authorization","Bearer "+lan).header("Idempotency-Key","upload-once"))
    .andExpect(status().isCreated()).andReturn();
  String url=json.readTree(first.getResponse().getContentAsString()).path("evidenceImageUrl").asText();
  var retry=mvc.perform(multipart(endpoint).file(valid).header("Authorization","Bearer "+lan).header("Idempotency-Key","upload-once"))
    .andExpect(status().isCreated()).andReturn();
  assertEquals(url,json.readTree(retry.getResponse().getContentAsString()).path("evidenceImageUrl").asText());
  mvc.perform(multipart(endpoint).file(new MockMultipartFile("file","anh.png","image/png",png(0x654321)))
    .header("Authorization","Bearer "+lan).header("Idempotency-Key","upload-once")).andExpect(status().isConflict());
  assertArrayEquals(bytes,mvc.perform(get(url).header("Authorization","Bearer "+minh)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray());
  mvc.perform(get(url).header("Authorization","Bearer "+nam)).andExpect(status().isNotFound());
  mvc.perform(post("/api/tasks/"+otherTask+"/submit").header("Authorization","Bearer "+nam).header("Idempotency-Key","foreign-image")
    .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":0,\"evidenceImageUrl\":\""+url+"\"}")).andExpect(status().isBadRequest());
  mvc.perform(post("/api/tasks/"+task+"/submit").header("Authorization","Bearer "+lan).header("Idempotency-Key","external-image")
    .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":0,\"evidenceImageUrl\":\"https://example.org/image.png\"}")).andExpect(status().isBadRequest());
  mvc.perform(post("/api/tasks/"+task+"/submit").header("Authorization","Bearer "+lan).header("Idempotency-Key","legacy-field-on-image-route")
    .contentType(MediaType.APPLICATION_JSON).content("{\"expectedVersion\":0,\"resultText\":\"Xong\",\"evidenceUrl\":\"https://example.org/image.png\"}")).andExpect(status().isBadRequest());
  String body="{\"expectedVersion\":0,\"evidenceImageUrl\":\""+url+"\"}";
  var submit=mvc.perform(post("/api/tasks/"+task+"/submit").header("Authorization","Bearer "+lan).header("Idempotency-Key","submit-once")
    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk()).andReturn();
  var again=mvc.perform(post("/api/tasks/"+task+"/submit").header("Authorization","Bearer "+lan).header("Idempotency-Key","submit-once")
    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk()).andReturn();
  assertEquals(json.readTree(submit.getResponse().getContentAsString()),json.readTree(again.getResponse().getContentAsString()));
  assertEquals("",db.queryForObject("SELECT result_text FROM task_submission WHERE task_id=?",String.class,task));
  assertEquals(6,db.queryForObject("SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=?",Integer.class,W));
  var submissions=mvc.perform(get("/api/workspaces/"+W+"/tasks/"+task+"/submissions").header("Authorization","Bearer "+minh))
    .andExpect(status().isOk()).andReturn();
  assertEquals(url,json.readTree(submissions.getResponse().getContentAsString()).path("items").get(0).path("evidenceImageUrl").asText());
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
  mvc.perform(get(url).header("Authorization","Bearer "+lan)).andExpect(status().isUnauthorized());
  assertEquals(0,db.queryForObject("SELECT count(*) FROM task_evidence_image WHERE workspace_id=?",Integer.class,W));
 }
}
