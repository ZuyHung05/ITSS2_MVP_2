package com.hanare;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class TaskHelpController {
    private final TaskHelpService service;
    private final Phase2IdempotencyService idempotency;
    public TaskHelpController(TaskHelpService service,Phase2IdempotencyService idempotency) { this.service=service;this.idempotency=idempotency; }
    public record HelpInput(Long expectedVersion,String privateReason,String requestedSupport) {}

    @PostMapping("/tasks/{taskId}/help-requests") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> askHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody HelpInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"help:"+taskId,key,input,201,
            ()->service.ask(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> ask(UUID workspaceId,UUID taskId,HelpInput input,Authentication auth) {
        return service.ask(workspaceId,taskId,input,auth);
    }
    @GetMapping("/tasks/{taskId}/help-requests")
    public List<Map<String,Object>> forTask(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) {
        return service.forTask(workspaceId,taskId,auth);
    }
    @GetMapping("/help-requests")
    public List<Map<String,Object>> own(@PathVariable UUID workspaceId,Authentication auth) {
        return service.own(workspaceId,auth);
    }
    @PostMapping("/help-requests/{helpId}/resolve")
    public Map<String,Object> resolveHttp(@PathVariable UUID workspaceId,@PathVariable UUID helpId,@RequestHeader("Idempotency-Key") String key,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"help-resolve:"+helpId,key,Map.of(),200,()->service.resolve(workspaceId,helpId,auth));
    }
    public Map<String,Object> resolve(UUID workspaceId,UUID helpId,Authentication auth) { return service.resolve(workspaceId,helpId,auth); }
}
