package com.hanare;

import com.hanare.TaskSupportPostController.PostInput;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
public class TaskSupportPostService {
    private final WorkspaceRepository workspaces;
    private final TaskRepository tasks;
    private final SupportPostRepository posts;
    public TaskSupportPostService(WorkspaceRepository workspaces,TaskRepository tasks,SupportPostRepository posts){
        this.workspaces=workspaces;this.tasks=tasks;this.posts=posts;
    }
    private static ResponseStatusException fail(HttpStatus s,String code){return new ResponseStatusException(s,code);}
    @Transactional
    public Map<String,Object> publish(UUID workspaceId,UUID taskId,PostInput input,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();
        var role=workspaces.memberRole(workspaceId,actor);
        if(role.isEmpty())throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");if(!"LEAD".equals(role.get()))throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        if(input==null||input.expectedVersion()==null||input.publicDescription()==null||input.publicDescription().trim().length()<10)throw fail(HttpStatus.BAD_REQUEST,"PUBLIC_DESCRIPTION_REQUIRED");
        var t=tasks.lockInWorkspace(taskId,workspaceId).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND"));
        if(!"APPROVED".equals(t.planStatus())||"SUBMITTED".equals(t.workStatus())||"DONE".equals(t.workStatus()))throw fail(HttpStatus.CONFLICT,"TASK_NOT_PUBLISHABLE");
        if(t.version()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(posts.existsByTaskId(taskId))throw fail(HttpStatus.CONFLICT,"SUPPORT_POST_EXISTS");
        UUID id=UUID.randomUUID();posts.saveAndFlush(new SupportPostEntity(id,taskId,workspaceId,actor,input.publicDescription().trim()));
        return Map.of("postId",id,"status","OPEN");
    }
}
