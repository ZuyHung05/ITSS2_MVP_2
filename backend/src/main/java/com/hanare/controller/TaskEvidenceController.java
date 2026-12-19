package com.hanare.controller;

import com.hanare.dto.request.TaskSubmissionSubmissionInput;
import com.hanare.service.EvidenceStorageService;
import com.hanare.service.TaskSubmissionService;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class TaskEvidenceController {
    private final EvidenceStorageService images;
    private final TaskSubmissionService submissions;
    public TaskEvidenceController(EvidenceStorageService images,TaskSubmissionService submissions) { this.images=images;this.submissions=submissions; }

    @PostMapping(value="/tasks/{taskId}/evidence-image",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String,Object>> upload(@PathVariable UUID taskId,@RequestPart("file") MultipartFile file,
        @RequestHeader("Idempotency-Key") String key,Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(images.upload(taskId,file,key,auth));
    }
    @GetMapping("/evidence-images/{imageId}")
    public ResponseEntity<byte[]> image(@PathVariable UUID imageId,Authentication auth) {
        var image=images.read(imageId,auth);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType())).cacheControl(CacheControl.noStore())
          .header("X-Content-Type-Options","nosniff").body(image.bytes());
    }
    @PostMapping("/tasks/{taskId}/submit")
    public Map<String,Object> submit(@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,
        @RequestBody TaskSubmissionSubmissionInput input,Authentication auth) {
        if(input==null || input.evidenceImageUrl()==null || input.evidenceImageUrl().isBlank())
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"Chọn ảnh minh chứng");
        return submissions.submit(images.workspaceForTask(taskId),taskId,key,input,auth);
    }
}
