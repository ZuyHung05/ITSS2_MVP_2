package com.hanare;

import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class TaskSupportPostController {
    private final TaskSupportPostService service;
    private final Phase2IdempotencyService idempotency;
    public TaskSupportPostController(TaskSupportPostService service,Phase2IdempotencyService idempotency) { this.service=service;this.idempotency=idempotency; }
    public record PostInput(Long expectedVersion,String publicDescription) {}

    @PostMapping("/tasks/{taskId}/support-post") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> publishHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody PostInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"support-post:"+taskId,key,input,201,()->service.publish(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> publish(UUID workspaceId,UUID taskId,PostInput input,Authentication auth) { return service.publish(workspaceId,taskId,input,auth); }
}
