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


import java.time.OffsetDateTime;
import org.springframework.http.ResponseEntity;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class TaskDeadlineController {
    private final TaskDeadlineService service;
    private final Phase2IdempotencyService idempotency;
    public TaskDeadlineController(TaskDeadlineService service,Phase2IdempotencyService idempotency) { this.service=service;this.idempotency=idempotency; }

    public List<Map<String,Object>> history(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) {
        return service.history(workspaceId,taskId,auth);
    }

    public Map<String,Object> followUpHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskDeadlineFollowUpInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"follow-up:"+taskId,key,input,200,()->service.followUp(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> followUp(UUID workspaceId,UUID taskId,TaskDeadlineFollowUpInput input,Authentication auth) { return service.followUp(workspaceId,taskId,input,auth); }



    @GetMapping("/tasks/{taskId}/deadline-history")
    public ResponseEntity<List<Map<String,Object>>> historyEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return ResponseEntity.ok(history(workspaceId,taskId,auth)); }
    @PostMapping("/tasks/{taskId}/follow-up-deadline")
    public ResponseEntity<Map<String,Object>> followUpHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskDeadlineFollowUpInput input,Authentication auth) { return ResponseEntity.ok(followUpHttp(workspaceId,taskId,key,input,auth)); }
}
