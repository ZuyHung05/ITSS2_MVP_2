package com.hanare;

import java.time.OffsetDateTime;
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
    public record FollowUpInput(Long expectedVersion,OffsetDateTime nextDeadlineAt,String comment) {}

    @GetMapping("/tasks/{taskId}/deadline-history")
    public List<Map<String,Object>> history(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) {
        return service.history(workspaceId,taskId,auth);
    }
    @PostMapping("/tasks/{taskId}/follow-up-deadline")
    public Map<String,Object> followUpHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody FollowUpInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"follow-up:"+taskId,key,input,200,()->service.followUp(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> followUp(UUID workspaceId,UUID taskId,FollowUpInput input,Authentication auth) { return service.followUp(workspaceId,taskId,input,auth); }
}
