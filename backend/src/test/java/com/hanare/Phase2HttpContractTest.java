package com.hanare;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Phase2HttpContractTest {
    private static final UUID WORKSPACE=UUID.fromString("20000000-0000-4000-8000-000000000001");
    private static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    private static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    @Autowired MockMvc mvc;
    @Autowired SecurityConfig security;
    @Autowired JdbcTemplate db;

    @Test @Transactional
    void listPaginationAndCreatedStatusFollowHttpContract() throws Exception {
        String modules="/api/workspaces/"+WORKSPACE+"/modules";
        mvc.perform(get(modules+"?page=0&size=1").header("Authorization","Bearer "+security.token(TL)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1))
            .andExpect(jsonPath("$.total").value(2)).andExpect(jsonPath("$.page").value(0))
            .andExpect(jsonPath("$.size").value(1));
        mvc.perform(get(modules+"?page=1&size=1").header("Authorization","Bearer "+security.token(TL)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1))
            .andExpect(jsonPath("$.total").value(2)).andExpect(jsonPath("$.page").value(1));
        mvc.perform(get(modules+"?size=101").header("Authorization","Bearer "+security.token(TL)))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_PAGE"));
        var created=mvc.perform(post(modules).header("Authorization","Bearer "+security.token(TL))
            .header("Idempotency-Key","http-contract-create-module")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"HTTP contract module\",\"assigneeUserId\":\""+MEMBER+"\"}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.id").exists()).andReturn();
        mvc.perform(post(modules).header("Authorization","Bearer "+security.token(TL))
            .header("Idempotency-Key","http-contract-create-module")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"HTTP contract module\",\"assigneeUserId\":\""+MEMBER+"\"}"))
            .andExpect(status().isCreated()).andExpect(content().json(created.getResponse().getContentAsString()));
        org.junit.jupiter.api.Assertions.assertEquals(1,db.queryForObject(
            "SELECT count(*) FROM module WHERE workspace_id=? AND title='HTTP contract module'",Integer.class,WORKSPACE));
        mvc.perform(post(modules).header("Authorization","Bearer "+security.token(TL))
            .header("Idempotency-Key","http-contract-create-module")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"Different module\",\"assigneeUserId\":\""+MEMBER+"\"}"))
            .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("IDEMPOTENCY_KEY_REUSED"));
        mvc.perform(post(modules).header("Authorization","Bearer "+security.token(TL))
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"No key\",\"assigneeUserId\":\""+MEMBER+"\"}"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void domainErrorsHaveCodeDetailAndFieldErrors() throws Exception {
        mvc.perform(get("/api/workspaces/"+WORKSPACE+"/tasks?size=0")
            .header("Authorization","Bearer "+security.token(TL)))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_PAGE"))
            .andExpect(jsonPath("$.detail").value("INVALID_PAGE"))
            .andExpect(jsonPath("$.fieldErrors").isArray());
    }

    @Test
    void unauthenticatedErrorUsesSameShape() throws Exception {
        mvc.perform(get("/api/workspaces/"+WORKSPACE+"/modules"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"))
            .andExpect(jsonPath("$.detail").value("UNAUTHENTICATED"))
            .andExpect(jsonPath("$.fieldErrors").isArray());
    }

    @Test
    void incompleteReportIdentifiesTheMissingTask() throws Exception {
        String checkpoint="50000000-0000-4000-8000-000000000002";
        mvc.perform(post("/api/workspaces/"+WORKSPACE+"/checkpoints/"+checkpoint+"/report/submit")
            .header("Authorization","Bearer "+security.token(MEMBER))
            .header("Idempotency-Key","http-contract-incomplete-report")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"expectedVersion\":0,\"items\":[]}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("REPORT_INCOMPLETE"))
            .andExpect(jsonPath("$.fieldErrors[0].field").value("items"))
            .andExpect(jsonPath("$.fieldErrors[0].taskId").exists());
    }
}
