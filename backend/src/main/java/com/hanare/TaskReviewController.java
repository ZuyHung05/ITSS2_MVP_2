package com.hanare;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class TaskReviewController {
    private final SubmissionReviewService service;
    public TaskReviewController(SubmissionReviewService service) { this.service=service; }
    public record ReviewInput(Long expectedVersion,String decision,String comment,OffsetDateTime nextDeadlineAt) {}

    @PostMapping("/submissions/{submissionId}/reviews")
    public Map<String,Object> review(@PathVariable UUID workspaceId,@PathVariable UUID submissionId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody ReviewInput input,Authentication auth) {
        return service.review(workspaceId,submissionId,key,input,auth);
    }
}
