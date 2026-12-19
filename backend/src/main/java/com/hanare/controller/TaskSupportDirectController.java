package com.hanare.controller;

import com.hanare.dto.request.TaskSupportDirectInput;
import com.hanare.service.TaskSupportPostService;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
public class TaskSupportDirectController {
    private final TaskSupportPostService service;
    public TaskSupportDirectController(TaskSupportPostService service) { this.service=service; }
    @PostMapping("/{taskId}/help-request")
    public ResponseEntity<Map<String,Object>> help(@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,
        @RequestBody TaskSupportDirectInput input,Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.publishDemo(taskId,input,key,auth,false));
    }
    @PostMapping("/{taskId}/publish-support")
    public ResponseEntity<Map<String,Object>> publish(@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,
        @RequestBody TaskSupportDirectInput input,Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.publishDemo(taskId,input,key,auth,true));
    }
}
