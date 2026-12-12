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


import org.springframework.http.ResponseEntity;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class NotificationController {
    private final NotificationService service;
    private final Phase2IdempotencyService idempotency;
    public NotificationController(NotificationService service,Phase2IdempotencyService idempotency) { this.service=service;this.idempotency=idempotency; }

    public List<Map<String,Object>> list(@PathVariable UUID workspaceId,Authentication auth) {
        return service.list(workspaceId,(UUID)auth.getPrincipal());
    }

    public Map<String,Object> readHttp(@PathVariable UUID workspaceId,@PathVariable UUID notificationId,@RequestHeader("Idempotency-Key") String key,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();
        return idempotency.run(workspaceId,actor,"notification-read:"+notificationId,key,Map.of(),200,()->service.read(workspaceId,notificationId,actor));
    }
    public Map<String,Object> read(UUID workspaceId,UUID notificationId,Authentication auth) { return service.read(workspaceId,notificationId,(UUID)auth.getPrincipal()); }


    @GetMapping("/notifications")
    public ResponseEntity<List<Map<String,Object>>> listEndpoint(@PathVariable UUID workspaceId,Authentication auth) { return ResponseEntity.ok(list(workspaceId,auth)); }

    @PostMapping("/notifications/{notificationId}/read")
    public ResponseEntity<Map<String,Object>> readHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID notificationId,@RequestHeader("Idempotency-Key") String key,Authentication auth) { return ResponseEntity.ok(readHttp(workspaceId,notificationId,key,auth)); }
}
