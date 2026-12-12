package com.hanare.controller;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import com.hanare.service.SupportWorkspaceService;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.OffsetDateTime;
import org.springframework.http.ResponseEntity;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class SupportWorkspaceController {
    private final SupportWorkspaceService service;
    private final Phase2IdempotencyService idempotency;
    public SupportWorkspaceController(SupportWorkspaceService service, Phase2IdempotencyService idempotency) { this.service=service; this.idempotency=idempotency; }

    public Map<String,Object> list(@PathVariable UUID workspaceId, @RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size, @RequestParam(required=false) String status,
        @RequestParam(required=false) String difficulty,@RequestParam(required=false) UUID taskId, Authentication auth) { return service.list(workspaceId,page,size,status,difficulty,taskId,auth); }

    public Map<String,Object> detail(@PathVariable UUID workspaceId, @PathVariable UUID postId, Authentication auth) { return service.detail(workspaceId,postId,auth); }

    public Map<String,Object> offers(@PathVariable UUID workspaceId, @PathVariable UUID postId,
        @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size, Authentication auth) { return service.offers(workspaceId,postId,page,size,auth); }

    public Map<String,Object> handoffs(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return service.handoffs(workspaceId,taskId,auth); }

    public Map<String,Object> refreshHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceRefreshInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-refresh:"+postId,key,input,200,()->service.refresh(workspaceId,postId,input,auth));
    }

    public Map<String,Object> offerHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceOfferInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-offer:"+postId,key,input,201,()->service.offer(workspaceId,postId,input,auth));
    }

    public Map<String,Object> withdrawHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID offerId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceVersionInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-withdraw:"+offerId,key,input,200,()->service.withdraw(workspaceId,postId,offerId,input,auth));
    }

    public Map<String,Object> notSelectHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID offerId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceVersionInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-not-select:"+offerId,key,input,200,()->service.notSelect(workspaceId,postId,offerId,input,auth));
    }

    public Map<String,Object> proposeHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceProposeInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-propose:"+postId,key,input,200,()->service.propose(workspaceId,postId,input,auth));
    }

    public Map<String,Object> consentHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceConsentInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-consent:"+postId,key,input,201,()->service.consent(workspaceId,postId,input,auth));
    }

    public Map<String,Object> revokeHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID consentId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceVersionInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-consent-revoke:"+consentId,key,input,200,()->service.revoke(workspaceId,postId,consentId,input,auth));
    }

    public Map<String,Object> handoffHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceHandoffInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-handoff:"+postId,key,input,200,()->service.handoff(workspaceId,postId,input,auth));
    }

    public Map<String,Object> cancelHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceCancelInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-cancel:"+postId,key,input,200,()->service.cancel(workspaceId,postId,input,auth));
    }

    public Map<String,Object> reopenHttp(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceReopenInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-reopen:"+postId,key,input,200,()->service.reopen(workspaceId,postId,input,auth));
    }


    @GetMapping("/support-posts")
    public ResponseEntity<Map<String,Object>> listEndpoint(@PathVariable UUID workspaceId, @RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size, @RequestParam(required=false) String status,
        @RequestParam(required=false) String difficulty,@RequestParam(required=false) UUID taskId, Authentication auth) { return ResponseEntity.ok(list(workspaceId,page,size,status,difficulty,taskId,auth)); }
    @GetMapping("/support-posts/{postId}")
    public ResponseEntity<Map<String,Object>> detailEndpoint(@PathVariable UUID workspaceId, @PathVariable UUID postId, Authentication auth) { return ResponseEntity.ok(detail(workspaceId,postId,auth)); }
    @GetMapping("/support-posts/{postId}/offers")
    public ResponseEntity<Map<String,Object>> offersEndpoint(@PathVariable UUID workspaceId, @PathVariable UUID postId,
        @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size, Authentication auth) { return ResponseEntity.ok(offers(workspaceId,postId,page,size,auth)); }
    @GetMapping("/tasks/{taskId}/handoffs")
    public ResponseEntity<Map<String,Object>> handoffsEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return ResponseEntity.ok(handoffs(workspaceId,taskId,auth)); }

    @PostMapping("/support-posts/{postId}/refresh-scope")
    public ResponseEntity<Map<String,Object>> refreshHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceRefreshInput input,Authentication auth) { return ResponseEntity.ok(refreshHttp(workspaceId,postId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/offers") public ResponseEntity<Map<String,Object>> offerHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceOfferInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(offerHttp(workspaceId,postId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/offers/{offerId}/withdraw")
    public ResponseEntity<Map<String,Object>> withdrawHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID offerId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceVersionInput input,Authentication auth) { return ResponseEntity.ok(withdrawHttp(workspaceId,postId,offerId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/offers/{offerId}/not-select")
    public ResponseEntity<Map<String,Object>> notSelectHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID offerId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceVersionInput input,Authentication auth) { return ResponseEntity.ok(notSelectHttp(workspaceId,postId,offerId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/propose")
    public ResponseEntity<Map<String,Object>> proposeHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceProposeInput input,Authentication auth) { return ResponseEntity.ok(proposeHttp(workspaceId,postId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/consents") public ResponseEntity<Map<String,Object>> consentHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceConsentInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(consentHttp(workspaceId,postId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/consents/{consentId}/revoke")
    public ResponseEntity<Map<String,Object>> revokeHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,@PathVariable UUID consentId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceVersionInput input,Authentication auth) { return ResponseEntity.ok(revokeHttp(workspaceId,postId,consentId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/handoffs")
    public ResponseEntity<Map<String,Object>> handoffHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceHandoffInput input,Authentication auth) { return ResponseEntity.ok(handoffHttp(workspaceId,postId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/cancel")
    public ResponseEntity<Map<String,Object>> cancelHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceCancelInput input,Authentication auth) { return ResponseEntity.ok(cancelHttp(workspaceId,postId,key,input,auth)); }
    @PostMapping("/support-posts/{postId}/reopen")
    public ResponseEntity<Map<String,Object>> reopenHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID postId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SupportWorkspaceReopenInput input,Authentication auth) { return ResponseEntity.ok(reopenHttp(workspaceId,postId,key,input,auth)); }
}
