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
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class TaskPlanController {
    private final TaskPlanService service;
    private final Phase2IdempotencyService idempotency;
    public TaskPlanController(TaskPlanService service,Phase2IdempotencyService idempotency) { this.service=service;this.idempotency=idempotency; }

    public List<Map<String,Object>> modules(@PathVariable UUID workspaceId,Authentication auth) { return service.modules(workspaceId,auth); }

    public Map<String,Object> createModuleHttp(@PathVariable UUID workspaceId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanModuleInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"module-create",key,input,201,()->service.createModule(workspaceId,input,auth));
    }
    public Map<String,Object> createModule(UUID workspaceId,TaskPlanModuleInput input,Authentication auth) { return service.createModule(workspaceId,input,auth); }

    public Map<String,Object> editModule(@PathVariable UUID workspaceId,@PathVariable UUID moduleId,@RequestBody TaskPlanModuleInput input,Authentication auth) { return service.editModule(workspaceId,moduleId,input,auth); }

    public Map<String,Object> tasks(@PathVariable UUID workspaceId,@RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size,@RequestParam(required=false) String assignee,Authentication auth) {
        return service.tasks(workspaceId,page,size,assignee,auth);
    }

    public Map<String,Object> task(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return service.task(workspaceId,taskId,auth); }

    public Map<String,Object> startWork(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestBody TaskPlanWorkStatusInput input,Authentication auth) { return service.startWork(workspaceId,taskId,input,auth); }

    public Map<String,Object> createTaskHttp(@PathVariable UUID workspaceId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanTaskInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"task-create",key,input,201,()->service.createTask(workspaceId,input,auth));
    }
    public Map<String,Object> createTask(UUID workspaceId,TaskPlanTaskInput input,Authentication auth) { return service.createTask(workspaceId,input,auth); }

    public Map<String,Object> submitPlanHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-submit:"+taskId,key,Map.of(),201,()->service.submitPlan(workspaceId,taskId,auth));
    }
    public Map<String,Object> submitPlan(UUID workspaceId,UUID taskId,Authentication auth) { return service.submitPlan(workspaceId,taskId,auth); }

    public Map<String,Object> editDraft(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestBody TaskPlanTaskDraftInput input,Authentication auth) { return service.editDraft(workspaceId,taskId,input,auth); }

    public List<Map<String,Object>> revisions(@PathVariable UUID workspaceId,Authentication auth) { return service.revisions(workspaceId,auth); }

    public List<Map<String,Object>> taskRevisions(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return service.taskRevisions(workspaceId,taskId,auth); }

    public Map<String,Object> proposeDeadlineHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanDeadlineProposalInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"deadline-proposal:"+taskId,key,input,201,()->service.proposeDeadline(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> proposeDeadline(UUID workspaceId,UUID taskId,TaskPlanDeadlineProposalInput input,Authentication auth) { return service.proposeDeadline(workspaceId,taskId,input,auth); }

    public Map<String,Object> proposePlanHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanPlanProposalInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-proposal:"+taskId,key,input,201,()->service.proposePlan(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> proposePlan(UUID workspaceId,UUID taskId,TaskPlanPlanProposalInput input,Authentication auth) { return service.proposePlan(workspaceId,taskId,input,auth); }

    public Map<String,Object> approveHttp(@PathVariable UUID workspaceId,@PathVariable UUID revisionId,@RequestHeader("Idempotency-Key") String key,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-approve:"+revisionId,key,Map.of(),200,()->service.approve(workspaceId,revisionId,auth));
    }
    public Map<String,Object> approve(UUID workspaceId,UUID revisionId,Authentication auth) { return service.approve(workspaceId,revisionId,auth); }

    public Map<String,Object> rejectHttp(@PathVariable UUID workspaceId,@PathVariable UUID revisionId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanReviewInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-reject:"+revisionId,key,input,200,()->service.reject(workspaceId,revisionId,input,auth));
    }
    public Map<String,Object> reject(UUID workspaceId,UUID revisionId,TaskPlanReviewInput input,Authentication auth) { return service.reject(workspaceId,revisionId,input,auth); }










    @GetMapping("/modules")
    public ResponseEntity<List<Map<String,Object>>> modulesEndpoint(@PathVariable UUID workspaceId,Authentication auth) { return ResponseEntity.ok(modules(workspaceId,auth)); }
    @PostMapping("/modules") public ResponseEntity<Map<String,Object>> createModuleHttpEndpoint(@PathVariable UUID workspaceId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanModuleInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(createModuleHttp(workspaceId,key,input,auth)); }
    @PatchMapping("/modules/{moduleId}")
    public ResponseEntity<Map<String,Object>> editModuleEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID moduleId,@RequestBody TaskPlanModuleInput input,Authentication auth) { return ResponseEntity.ok(editModule(workspaceId,moduleId,input,auth)); }
    @GetMapping("/tasks")
    public ResponseEntity<Map<String,Object>> tasksEndpoint(@PathVariable UUID workspaceId,@RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size,@RequestParam(required=false) String assignee,Authentication auth) { return ResponseEntity.ok(tasks(workspaceId,page,size,assignee,auth)); }
    @GetMapping("/tasks/{taskId}")
    public ResponseEntity<Map<String,Object>> taskEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return ResponseEntity.ok(task(workspaceId,taskId,auth)); }
    @PatchMapping("/tasks/{taskId}/work-status")
    public ResponseEntity<Map<String,Object>> startWorkEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestBody TaskPlanWorkStatusInput input,Authentication auth) { return ResponseEntity.ok(startWork(workspaceId,taskId,input,auth)); }
    @PostMapping("/tasks") public ResponseEntity<Map<String,Object>> createTaskHttpEndpoint(@PathVariable UUID workspaceId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanTaskInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(createTaskHttp(workspaceId,key,input,auth)); }
    @PostMapping("/tasks/{taskId}/plan-submit") public ResponseEntity<Map<String,Object>> submitPlanHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(submitPlanHttp(workspaceId,taskId,key,auth)); }
    @PatchMapping("/tasks/{taskId}/draft")
    public ResponseEntity<Map<String,Object>> editDraftEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestBody TaskPlanTaskDraftInput input,Authentication auth) { return ResponseEntity.ok(editDraft(workspaceId,taskId,input,auth)); }
    @GetMapping("/plan-revisions")
    public ResponseEntity<List<Map<String,Object>>> revisionsEndpoint(@PathVariable UUID workspaceId,Authentication auth) { return ResponseEntity.ok(revisions(workspaceId,auth)); }
    @GetMapping("/tasks/{taskId}/plan-revisions")
    public ResponseEntity<List<Map<String,Object>>> taskRevisionsEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return ResponseEntity.ok(taskRevisions(workspaceId,taskId,auth)); }
    @PostMapping("/tasks/{taskId}/deadline-proposals") public ResponseEntity<Map<String,Object>> proposeDeadlineHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanDeadlineProposalInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(proposeDeadlineHttp(workspaceId,taskId,key,input,auth)); }
    @PostMapping("/tasks/{taskId}/plan-proposals") public ResponseEntity<Map<String,Object>> proposePlanHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanPlanProposalInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(proposePlanHttp(workspaceId,taskId,key,input,auth)); }
    @PostMapping("/plan-revisions/{revisionId}/approve")
    public ResponseEntity<Map<String,Object>> approveHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID revisionId,@RequestHeader("Idempotency-Key") String key,Authentication auth) { return ResponseEntity.ok(approveHttp(workspaceId,revisionId,key,auth)); }
    @PostMapping("/plan-revisions/{revisionId}/request-revision")
    public ResponseEntity<Map<String,Object>> rejectHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID revisionId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskPlanReviewInput input,Authentication auth) { return ResponseEntity.ok(rejectHttp(workspaceId,revisionId,key,input,auth)); }
}
