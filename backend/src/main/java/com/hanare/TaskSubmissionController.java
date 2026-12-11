package com.hanare;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.Instant;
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
public class TaskSubmissionController {
    private final TaskSubmissionService service;
    @org.springframework.beans.factory.annotation.Autowired
    public TaskSubmissionController(TaskSubmissionService service) { this.service=service; }
    TaskSubmissionController(Phase2JpaRepository db,ObjectMapper json,Clock clock) { this(new TaskSubmissionService(db,json,clock)); }
    public record SubmissionInput(Long expectedVersion,String resultText,String evidenceUrl) {}

    @PostMapping("/tasks/{taskId}/submissions") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> submit(@PathVariable UUID workspaceId,@PathVariable UUID taskId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody SubmissionInput input,Authentication auth) {
        return service.submit(workspaceId,taskId,key,input,auth);
    }

    @GetMapping("/tasks/{taskId}/submissions")
    public List<Map<String,Object>> submissions(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) {
        return service.submissions(workspaceId,taskId,auth);
    }

    UUID checkpointFor(UUID workspaceId,Instant deadline) { return service.checkpointFor(workspaceId,deadline); }
}
