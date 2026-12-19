package com.hanare.service;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
public class TaskDeadlineService {
    private final WorkspaceRepository workspaces;private final TaskRepository tasks;
    private final CheckpointRepository checkpoints;private final TaskDeadlineEventRepository events;
    private final TaskSubmissionService submissions;
    public TaskDeadlineService(WorkspaceRepository workspaces,TaskRepository tasks,CheckpointRepository checkpoints,
            TaskDeadlineEventRepository events,TaskSubmissionService submissions){
        this.workspaces=workspaces;this.tasks=tasks;this.checkpoints=checkpoints;this.events=events;this.submissions=submissions;
    }
    private static ResponseStatusException fail(HttpStatus s,String c){return new ResponseStatusException(s,c);}
    public List<Map<String,Object>> history(UUID workspaceId,UUID taskId,Authentication auth){
        UUID user=(UUID)auth.getPrincipal();
        var membership=workspaces.memberRole(workspaceId,user);
        if(membership.isEmpty())throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!tasks.existsByIdAndWorkspaceId(taskId,workspaceId))throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        if(DemoTokenPolicy.WORKSPACE.equals(workspaceId)&&!"LEAD".equals(membership.get())
            &&!tasks.existsByIdAndWorkspaceIdAndCurrentAssignee_Id(taskId,workspaceId,user))
            throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        return events.findByTaskIdOrderByCreatedAtDescIdDesc(taskId).stream().map(e->{
            Map<String,Object> row=new java.util.LinkedHashMap<>();
            row.put("id",e.id());row.put("kind",e.kind());row.put("oldDeadlineAt",e.oldDeadlineAt());
            row.put("newDeadlineAt",e.newDeadlineAt());row.put("note",e.note());row.put("createdAt",e.createdAt());
            return row;
        }).toList();
    }
    @Transactional
    public Map<String,Object> followUp(UUID workspaceId,UUID taskId,TaskDeadlineFollowUpInput input,Authentication auth){
        UUID user=(UUID)auth.getPrincipal();
        var role=workspaces.memberRole(workspaceId,user);
        if(role.isEmpty())throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");if(!"LEAD".equals(role.get()))throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        if(input==null||input.expectedVersion()==null||input.nextDeadlineAt()==null||input.comment()==null||input.comment().isBlank())throw fail(HttpStatus.BAD_REQUEST,"INVALID_FOLLOW_UP");
        var t=tasks.lockInWorkspace(taskId,workspaceId).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND"));
        if("SUBMITTED".equals(t.workStatus())||"DONE".equals(t.workStatus()))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(!"APPROVED".equals(t.planStatus()))throw fail(HttpStatus.CONFLICT,"PLAN_NOT_APPROVED");
        if(t.version()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(!"CLOSED".equals(checkpoints.statusForDeadline(workspaceId,t.currentDeadlineAt()).orElse(null)))throw fail(HttpStatus.CONFLICT,"CHECKPOINT_NOT_CLOSED");
        if(!input.nextDeadlineAt().toInstant().isAfter(Instant.now()))throw fail(HttpStatus.BAD_REQUEST,"NEXT_DEADLINE_REQUIRED");
        submissions.checkpointFor(workspaceId,input.nextDeadlineAt().toInstant());
        UUID event=UUID.randomUUID();
        tasks.setFollowUpDeadline(taskId,input.nextDeadlineAt());
        events.saveAndFlush(new TaskDeadlineEventEntity(event,taskId,t.currentDeadlineAt(),input.nextDeadlineAt(),user,input.comment().trim()));
        return Map.of("taskId",taskId,"deadlineEvent",event);
    }
}
