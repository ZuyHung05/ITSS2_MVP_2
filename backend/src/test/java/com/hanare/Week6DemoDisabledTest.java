package com.hanare;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties="DEMO_ENABLED=false")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Week6DemoDisabledTest {
 @Autowired MockMvc mvc;
 @Test void disabledEndpointsReturnNotFound() throws Exception {
  mvc.perform(post("/api/demo/session").contentType(MediaType.APPLICATION_JSON).content("{\"code\":\"abc\"}")).andExpect(status().isNotFound());
  mvc.perform(post("/api/demo/reset").contentType(MediaType.APPLICATION_JSON).content("{\"workspaceId\":\"khac\"}")).andExpect(status().isNotFound());
  mvc.perform(get("/api/demo/accounts")).andExpect(status().isNotFound());
  mvc.perform(post("/api/demo/login").contentType(MediaType.APPLICATION_JSON).content("{\"accountKey\":\"minh\"}")).andExpect(status().isNotFound());
 }
}
