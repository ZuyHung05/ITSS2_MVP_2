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


import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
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

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test") class Phase3HttpContractTest {
 @Autowired MockMvc mvc; @Autowired SecurityConfig security; @Autowired JdbcTemplate db; @Autowired SupportWorkspaceService api;
 static final String W="23000000-0000-4000-8000-000000000001",P="c3000000-0000-4000-8000-000000000001";
 static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001"),ORIGINAL=UUID.fromString("10000000-0000-4000-8000-000000000002"),HELPER=UUID.fromString("10000000-0000-4000-8000-000000000003"),OTHER=UUID.fromString("10000000-0000-4000-8000-000000000004");
 private String bearer(UUID user){return "Bearer "+security.token(user);}
 @Test @Transactional void paginationPrivacyAndIdempotency()throws Exception{
  String base="/api/workspaces/"+W+"/support-posts";
  mvc.perform(get(base+"?page=0&size=1").header("Authorization",bearer(HELPER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(1)).andExpect(jsonPath("$.total").value(1))
   .andExpect(jsonPath("$.items[0].staleScope").value(false))
   .andExpect(jsonPath("$.items[0].scopeSnapshot").doesNotExist());
  mvc.perform(get(base+"?difficulty=HARD").header("Authorization",bearer(HELPER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
  mvc.perform(get(base+"?taskId=63000000-0000-4000-8000-000000000001").header("Authorization",bearer(HELPER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1));
  mvc.perform(get(base+"?size=101").header("Authorization",bearer(HELPER)))
   .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_PAGE"));
  mvc.perform(get(base+"/"+P+"/offers").header("Authorization",bearer(OTHER)))
   .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("OFFERS_FORBIDDEN"));
  mvc.perform(get(base+"/"+P).header("Authorization",bearer(HELPER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.scopeSnapshot").doesNotExist())
   .andExpect(jsonPath("$.privateReason").doesNotExist())
   .andExpect(jsonPath("$.originalAssigneeName").value("Seed Member 1"))
   .andExpect(jsonPath("$.allowedActions.offer").value(true));
  String endpoint=base+"/"+P+"/offers",body="{\"scopeRevision\":1,\"expectedPostVersion\":0,\"confirmedScope\":true}";
  var first=mvc.perform(post(endpoint).header("Authorization",bearer(HELPER)).header("Idempotency-Key","phase3-http-offer")
   .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated())
   .andExpect(jsonPath("$.status").value("PENDING"))
   .andExpect(jsonPath("$.version").value(0)).andReturn();
  mvc.perform(post(endpoint).header("Authorization",bearer(HELPER)).header("Idempotency-Key","phase3-http-offer")
   .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated())
   .andExpect(content().json(first.getResponse().getContentAsString()));
  mvc.perform(post(endpoint).header("Authorization",bearer(HELPER)).header("Idempotency-Key","phase3-http-offer")
   .contentType(MediaType.APPLICATION_JSON).content("{\"scopeRevision\":1,\"expectedPostVersion\":0,\"confirmedScope\":false}"))
   .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("IDEMPOTENCY_KEY_REUSED"));
  mvc.perform(post(endpoint).header("Authorization",bearer(HELPER)).header("Idempotency-Key","phase3-http-offer-new")
   .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isConflict())
   .andExpect(jsonPath("$.code").value("OFFER_EXISTS"));
  mvc.perform(post(endpoint).header("Authorization",bearer(TL)).header("Idempotency-Key","phase3-http-tl")
   .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
  mvc.perform(post(endpoint).header("Authorization",bearer(ORIGINAL)).header("Idempotency-Key","phase3-http-original")
   .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isConflict());
  assertEquals(1,db.queryForObject("SELECT count(*) FROM support_offer WHERE post_id=?::uuid",Integer.class,P));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id='63000000-0000-4000-8000-000000000001'",Integer.class));
 }
 @Test void crossWorkspaceAndLegacyPrivacy()throws Exception{
  mvc.perform(get("/api/workspaces/20000000-0000-4000-8000-000000000002/support-posts/"+P).header("Authorization",bearer(HELPER)))
   .andExpect(status().isNotFound());
  mvc.perform(get("/api/workspaces/20000000-0000-4000-8000-000000000001/support-posts/c0000000-0000-4000-8000-000000000001")
   .header("Authorization",bearer(HELPER))).andExpect(status().isOk())
   .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("Private blocker for TL"))));
  mvc.perform(get("/api/workspaces/20000000-0000-4000-8000-000000000001/support-posts?status=OPEN")
   .header("Authorization",bearer(HELPER))).andExpect(status().isOk())
   .andExpect(jsonPath("$.items[0].ownOfferStatus").value("PENDING"))
   .andExpect(jsonPath("$.items[0].staleScope").value(true));
 }
 @Test void contributionHistoryFiltersStayPrivate()throws Exception{
  String base="/api/workspaces/20000000-0000-4000-8000-000000000001/contributions/me/history";
  mvc.perform(get(base+"?direction=AWARDED&query=Helper&page=0&size=10").header("Authorization",bearer(OTHER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1))
   .andExpect(jsonPath("$.items[0].kind").value("AWARDED"));
  mvc.perform(get(base+"?direction=AWARDED&query=Helper&page=0&size=10").header("Authorization",bearer(HELPER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
  mvc.perform(get(base+"?direction=INVALID").header("Authorization",bearer(HELPER)))
   .andExpect(status().isBadRequest());
 }
 @Test void contributionSummarySeparatesBaselineLedgerAndPotential()throws Exception{
  String base="/api/workspaces/20000000-0000-4000-8000-000000000001/contributions/me";
  mvc.perform(get(base).header("Authorization",bearer(HELPER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.baseline.participantCount").value(5))
   .andExpect(jsonPath("$.baseline.initialShare").value(20))
   .andExpect(jsonPath("$.allocatedBudget").value(100))
   .andExpect(jsonPath("$.unallocatedBudget").value(0))
   .andExpect(jsonPath("$.confirmedPoints").value(0));
  mvc.perform(get(base).header("Authorization",bearer(OTHER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.confirmedPoints").value(10));
 }
 @Test @Transactional void onlyLeadGetsCandidateListAndCurrentAssigneeSeesProposal()throws Exception{
  UUID workspace=UUID.fromString(W),post=UUID.fromString(P);
  var helperAuth=new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(HELPER,null);
  var leadAuth=new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(TL,null);
  var offered=api.offer(workspace,post,new SupportWorkspaceOfferInput(1,0,true),helperAuth);
  api.propose(workspace,post,new SupportWorkspaceProposeInput((UUID)offered.get("offerId"),0,0),leadAuth);
  String base="/api/workspaces/"+W+"/support-posts/"+P;
  mvc.perform(get(base+"/offers").header("Authorization",bearer(ORIGINAL)))
   .andExpect(status().isForbidden());
  mvc.perform(get(base).header("Authorization",bearer(ORIGINAL)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.proposedOffer.helperId").value(HELPER.toString()));
  mvc.perform(get(base).header("Authorization",bearer(OTHER)))
   .andExpect(status().isOk()).andExpect(jsonPath("$.proposedOffer").doesNotExist());
 }
}
