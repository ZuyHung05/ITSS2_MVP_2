package com.hanare.controller;

import com.hanare.dto.request.TaskReviewByTaskInput;
import com.hanare.service.SubmissionReviewService;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
public class TaskReviewByTaskController {
    private final SubmissionReviewService service;
    public TaskReviewByTaskController(SubmissionReviewService service) { this.service=service; }
    @PostMapping("/{taskId}/review")
    public Map<String,Object> review(@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,
        @RequestBody TaskReviewByTaskInput input,Authentication auth) {
        return service.reviewTask(taskId,key,input,auth);
    }
}
