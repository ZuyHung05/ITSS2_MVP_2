package com.hanare;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.net.InetSocketAddress;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties="DEMO_ENABLED=true")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6EvidenceStorageTest {
 static final ConcurrentHashMap<String,byte[]> OBJECTS=new ConcurrentHashMap<>();
 static final AtomicBoolean FAIL=new AtomicBoolean();
 static final HttpServer SERVER;
 static {
  try {
   SERVER=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
   SERVER.createContext("/storage/v1/object/",exchange->{
    if(!"test-secret".equals(exchange.getRequestHeaders().getFirst("apikey")) || !"Bearer test-secret".equals(exchange.getRequestHeaders().getFirst("Authorization"))) {
     exchange.sendResponseHeaders(403,-1);exchange.close();return;
    }
    String path=exchange.getRequestURI().getPath().replace("/authenticated/","/");
    if("POST".equals(exchange.getRequestMethod())) {
     byte[] bytes=exchange.getRequestBody().readAllBytes();
     if(FAIL.get()) exchange.sendResponseHeaders(500,-1);
     else { OBJECTS.put(path,bytes);exchange.sendResponseHeaders(200,-1); }
    } else if("GET".equals(exchange.getRequestMethod()) && OBJECTS.containsKey(path)) {
     byte[] bytes=OBJECTS.get(path);exchange.sendResponseHeaders(200,bytes.length);exchange.getResponseBody().write(bytes);
    } else if("DELETE".equals(exchange.getRequestMethod())) { OBJECTS.remove(path);exchange.sendResponseHeaders(200,-1); }
    else exchange.sendResponseHeaders(404,-1);
    exchange.close();
   });
   SERVER.start();
  } catch(Exception e) { throw new ExceptionInInitializerError(e); }
 }
 @DynamicPropertySource static void storage(DynamicPropertyRegistry registry) {
  registry.add("SUPABASE_URL",()->"http://127.0.0.1:"+SERVER.getAddress().getPort());
  registry.add("SUPABASE_SERVICE_ROLE_KEY",()->"test-secret");registry.add("SUPABASE_STORAGE_BUCKET",()->"anh-rieng");
 }
 @AfterAll static void stop() { SERVER.stop(0); }
 @Autowired MockMvc mvc; @Autowired JdbcTemplate db; @Autowired ObjectMapper json;
 @Test void privateStorageIsReadThroughAuthorizedProxyAndFailuresDoNotSubmit() throws Exception {
  db.queryForMap("SELECT * FROM hanare_demo.reset_week6()"); OBJECTS.clear(); FAIL.set(false);
  String token=json.readTree(mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON)
    .content("{\"accountKey\":\"lan\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).path("accessToken").asText();
  UUID task=db.queryForObject("SELECT id FROM task WHERE workspace_id='26000000-0000-4000-8000-000000000001' AND current_assignee_user_id='26100000-0000-4000-8000-000000000002' AND work_status='IN_PROGRESS'",UUID.class);
  var out=new ByteArrayOutputStream();ImageIO.write(new BufferedImage(2,2,BufferedImage.TYPE_INT_RGB),"png",out);byte[] bytes=out.toByteArray();
  var file=new MockMultipartFile("file","anh.png","image/png",bytes);
  FAIL.set(true);
  mvc.perform(multipart("/api/tasks/"+task+"/evidence-image").file(file).header("Authorization","Bearer "+token).header("Idempotency-Key","storage-error"))
    .andExpect(status().isServiceUnavailable());
  assertEquals("IN_PROGRESS",db.queryForObject("SELECT work_status FROM task WHERE id=?",String.class,task));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM task_evidence_image WHERE task_id=?",Integer.class,task));
  FAIL.set(false);
  var response=mvc.perform(multipart("/api/tasks/"+task+"/evidence-image").file(file).header("Authorization","Bearer "+token).header("Idempotency-Key","storage-ok"))
    .andExpect(status().isCreated()).andReturn();
  String url=json.readTree(response.getResponse().getContentAsString()).path("evidenceImageUrl").asText();
  assertEquals(1,OBJECTS.size());
  assertArrayEquals(bytes,mvc.perform(get(url).header("Authorization","Bearer "+token)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray());
  db.execute("CREATE FUNCTION week6_fail_evidence_insert() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Lỗi thử nghiệm'; END $$");
  db.execute("CREATE TRIGGER week6_fail_evidence_insert BEFORE INSERT ON task_evidence_image FOR EACH ROW EXECUTE FUNCTION week6_fail_evidence_insert()");
  try {
   assertThrows(Exception.class,()->mvc.perform(multipart("/api/tasks/"+task+"/evidence-image").file(file)
      .header("Authorization","Bearer "+token).header("Idempotency-Key","storage-rollback")));
   assertEquals(1,OBJECTS.size());
   assertEquals(1,db.queryForObject("SELECT count(*) FROM task_evidence_image WHERE task_id=?",Integer.class,task));
  } finally {
   db.execute("DROP TRIGGER week6_fail_evidence_insert ON task_evidence_image");
   db.execute("DROP FUNCTION week6_fail_evidence_insert()");
  }
 }
}
