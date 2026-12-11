package com.hanare;

import java.time.OffsetDateTime;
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

    public record ModuleInput(String title,UUID assigneeUserId) {}
    public record TaskInput(UUID moduleId,String title,String description,String expectedOutput,
        OffsetDateTime startAt,OffsetDateTime deadlineAt,String difficulty) {}
    public record TaskDraftInput(Long expectedVersion,UUID moduleId,String title,String description,String expectedOutput,
        OffsetDateTime startAt,OffsetDateTime deadlineAt,String difficulty) {}
    public record ReviewInput(Long expectedVersion,String comment) {}
    public record DeadlineProposalInput(Long expectedVersion,OffsetDateTime deadlineAt) {}
    public record WorkStatusInput(Long expectedVersion,String status) {}
    public record PlanProposalInput(Long expectedVersion,String title,String description,String expectedOutput,
        OffsetDateTime startAt,OffsetDateTime deadlineAt,String difficulty) {}

    @GetMapping("/modules")
    public List<Map<String,Object>> modules(@PathVariable UUID workspaceId,Authentication auth) { return service.modules(workspaceId,auth); }
    @PostMapping("/modules") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> createModuleHttp(@PathVariable UUID workspaceId,@RequestHeader("Idempotency-Key") String key,@RequestBody ModuleInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"module-create",key,input,201,()->service.createModule(workspaceId,input,auth));
    }
    public Map<String,Object> createModule(UUID workspaceId,ModuleInput input,Authentication auth) { return service.createModule(workspaceId,input,auth); }
    @PatchMapping("/modules/{moduleId}")
    public Map<String,Object> editModule(@PathVariable UUID workspaceId,@PathVariable UUID moduleId,@RequestBody ModuleInput input,Authentication auth) { return service.editModule(workspaceId,moduleId,input,auth); }
    @GetMapping("/tasks")
    public Map<String,Object> tasks(@PathVariable UUID workspaceId,@RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size,@RequestParam(required=false) String assignee,Authentication auth) {
        return service.tasks(workspaceId,page,size,assignee,auth);
    }
    @GetMapping("/tasks/{taskId}")
    public Map<String,Object> task(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return service.task(workspaceId,taskId,auth); }
    @PatchMapping("/tasks/{taskId}/work-status")
    public Map<String,Object> startWork(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestBody WorkStatusInput input,Authentication auth) { return service.startWork(workspaceId,taskId,input,auth); }
    @PostMapping("/tasks") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> createTaskHttp(@PathVariable UUID workspaceId,@RequestHeader("Idempotency-Key") String key,@RequestBody TaskInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"task-create",key,input,201,()->service.createTask(workspaceId,input,auth));
    }
    public Map<String,Object> createTask(UUID workspaceId,TaskInput input,Authentication auth) { return service.createTask(workspaceId,input,auth); }
    @PostMapping("/tasks/{taskId}/plan-submit") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> submitPlanHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-submit:"+taskId,key,Map.of(),201,()->service.submitPlan(workspaceId,taskId,auth));
    }
    public Map<String,Object> submitPlan(UUID workspaceId,UUID taskId,Authentication auth) { return service.submitPlan(workspaceId,taskId,auth); }
    @PatchMapping("/tasks/{taskId}/draft")
    public Map<String,Object> editDraft(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestBody TaskDraftInput input,Authentication auth) { return service.editDraft(workspaceId,taskId,input,auth); }
    @GetMapping("/plan-revisions")
    public List<Map<String,Object>> revisions(@PathVariable UUID workspaceId,Authentication auth) { return service.revisions(workspaceId,auth); }
    @GetMapping("/tasks/{taskId}/plan-revisions")
    public List<Map<String,Object>> taskRevisions(@PathVariable UUID workspaceId,@PathVariable UUID taskId,Authentication auth) { return service.taskRevisions(workspaceId,taskId,auth); }
    @PostMapping("/tasks/{taskId}/deadline-proposals") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> proposeDeadlineHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody DeadlineProposalInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"deadline-proposal:"+taskId,key,input,201,()->service.proposeDeadline(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> proposeDeadline(UUID workspaceId,UUID taskId,DeadlineProposalInput input,Authentication auth) { return service.proposeDeadline(workspaceId,taskId,input,auth); }
    @PostMapping("/tasks/{taskId}/plan-proposals") @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> proposePlanHttp(@PathVariable UUID workspaceId,@PathVariable UUID taskId,@RequestHeader("Idempotency-Key") String key,@RequestBody PlanProposalInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-proposal:"+taskId,key,input,201,()->service.proposePlan(workspaceId,taskId,input,auth));
    }
    public Map<String,Object> proposePlan(UUID workspaceId,UUID taskId,PlanProposalInput input,Authentication auth) { return service.proposePlan(workspaceId,taskId,input,auth); }
    @PostMapping("/plan-revisions/{revisionId}/approve")
    public Map<String,Object> approveHttp(@PathVariable UUID workspaceId,@PathVariable UUID revisionId,@RequestHeader("Idempotency-Key") String key,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-approve:"+revisionId,key,Map.of(),200,()->service.approve(workspaceId,revisionId,auth));
    }
    public Map<String,Object> approve(UUID workspaceId,UUID revisionId,Authentication auth) { return service.approve(workspaceId,revisionId,auth); }
    @PostMapping("/plan-revisions/{revisionId}/request-revision")
    public Map<String,Object> rejectHttp(@PathVariable UUID workspaceId,@PathVariable UUID revisionId,@RequestHeader("Idempotency-Key") String key,@RequestBody ReviewInput input,Authentication auth) {
        return idempotency.run(workspaceId,(UUID)auth.getPrincipal(),"plan-reject:"+revisionId,key,input,200,()->service.reject(workspaceId,revisionId,input,auth));
    }
    public Map<String,Object> reject(UUID workspaceId,UUID revisionId,ReviewInput input,Authentication auth) { return service.reject(workspaceId,revisionId,input,auth); }
}
