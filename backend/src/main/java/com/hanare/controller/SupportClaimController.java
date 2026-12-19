package com.hanare.controller;

import com.hanare.dto.request.SupportClaimInput;
import com.hanare.service.SupportWorkspaceService;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/support-requests")
public class SupportClaimController {
    private final SupportWorkspaceService service;
    public SupportClaimController(SupportWorkspaceService service) { this.service=service; }
    @PostMapping("/{requestId}/claim")
    public Map<String,Object> claim(@PathVariable UUID requestId,@RequestHeader("Idempotency-Key") String key,
        @RequestBody SupportClaimInput input,Authentication auth) {
        return service.claimDemo(requestId,input,key,auth);
    }
}
