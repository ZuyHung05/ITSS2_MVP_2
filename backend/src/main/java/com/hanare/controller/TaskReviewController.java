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

    public Map<String,Object> review(@PathVariable UUID workspaceId,@PathVariable UUID submissionId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody TaskReviewReviewInput input,Authentication auth) {
        return service.review(workspaceId,submissionId,key,input,auth);
    }



    @PostMapping("/submissions/{submissionId}/reviews")
    public ResponseEntity<Map<String,Object>> reviewEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID submissionId,
        @RequestHeader("Idempotency-Key") String key,@RequestBody TaskReviewReviewInput input,Authentication auth) { return ResponseEntity.ok(review(workspaceId,submissionId,key,input,auth)); }
}
