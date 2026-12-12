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


import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TaskHelpService {
    private final WorkspaceRepository workspaces;
    private final TaskRepository tasks;
    private final HelpRequestRepository helps;
    private final AppNotificationRepository notifications;
    public TaskHelpService(WorkspaceRepository workspaces,TaskRepository tasks,HelpRequestRepository helps,
            AppNotificationRepository notifications){
        this.workspaces=workspaces;this.tasks=tasks;this.helps=helps;this.notifications=notifications;
    }
    private static ResponseStatusException fail(HttpStatus status,String code){return new ResponseStatusException(status,code);}
    private String role(UUID workspace,UUID actor){return workspaces.memberRole(workspace,actor)
        .orElseThrow(()->fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND"));}

    @Transactional
    public Map<String,Object> ask(UUID workspaceId,UUID taskId,TaskHelpHelpInput input,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();
        if(!"MEMBER".equals(role(workspaceId,actor)))throw fail(HttpStatus.FORBIDDEN,"TL_TASK_NOT_ALLOWED");
        if(input==null||input.expectedVersion()==null||input.privateReason()==null||input.privateReason().isBlank()
            ||input.requestedSupport()==null||input.requestedSupport().isBlank())throw fail(HttpStatus.BAD_REQUEST,"INVALID_HELP_REQUEST");
        var task=tasks.lockInWorkspace(taskId,workspaceId).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND"));
        if(!actor.equals(task.currentAssigneeId()))throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if("SUBMITTED".equals(task.workStatus())||"DONE".equals(task.workStatus()))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(!"APPROVED".equals(task.planStatus()))throw fail(HttpStatus.CONFLICT,"PLAN_NOT_APPROVED");
        if(task.version()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(helps.existsByTaskIdAndRequesterIdAndStatus(taskId,actor,"OPEN"))throw fail(HttpStatus.CONFLICT,"HELP_ALREADY_OPEN");
        UUID id=UUID.randomUUID();
        helps.saveAndFlush(new HelpRequestEntity(id,taskId,actor,input.privateReason().trim(),input.requestedSupport().trim()));
        UUID lead=workspaces.findById(workspaceId).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND")).leadId();
        notifications.insertEvent(UUID.randomUUID(),workspaceId,lead,"HELP_REQUEST","help:"+id+":"+lead,
            "{\"taskId\":\""+taskId+"\"}");
        return Map.of("helpRequestId",id,"status","OPEN");
    }

    public List<Map<String,Object>> forTask(UUID workspaceId,UUID taskId,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();String membership=role(workspaceId,actor);
        if(!tasks.existsByIdAndWorkspaceId(taskId,workspaceId))throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var rows="LEAD".equals(membership)?helps.findByTaskIdOrderByCreatedAtDescIdDesc(taskId)
            :helps.findByTaskIdAndRequesterIdOrderByCreatedAtDescIdDesc(taskId,actor);
        return rows.stream().map(h->{
            Map<String,Object> row=new LinkedHashMap<>();
            row.put("id",h.id());row.put("taskId",h.taskId());row.put("requesterId",h.requesterId());
            row.put("privateReason",h.privateReason());row.put("requestedSupport",h.requestedSupport());
            row.put("status",h.status());row.put("createdAt",h.createdAt());
            return row;
        }).toList();
    }

    public List<Map<String,Object>> own(UUID workspaceId,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();String membership=role(workspaceId,actor);
        return helps.own(workspaceId,"LEAD".equals(membership)?null:actor).stream().map(h->{
            Map<String,Object> row=new LinkedHashMap<>();
            row.put("id",h.getId());row.put("taskId",h.getTaskId());row.put("taskTitle",h.getTaskTitle());
            row.put("requesterId",h.getRequesterId());row.put("privateReason",h.getPrivateReason());
            row.put("requestedSupport",h.getRequestedSupport());row.put("status",h.getStatus());
            return row;
        }).toList();
    }

    @Transactional
    public Map<String,Object> resolve(UUID workspaceId,UUID helpId,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();
        if(!"LEAD".equals(role(workspaceId,actor)))throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        if(helps.resolve(workspaceId,helpId,actor)!=1)throw fail(HttpStatus.CONFLICT,"HELP_NOT_OPEN");
        return Map.of("helpRequestId",helpId,"status","RESOLVED");
    }
}
