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
    private final Phase2JpaRepository db;
    public TaskSupportPostService(WorkspaceRepository workspaces,TaskRepository tasks,SupportPostRepository posts,Phase2JpaRepository db){
        this.workspaces=workspaces;this.tasks=tasks;this.posts=posts;this.db=db;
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
        var point=db.queryForObject("SELECT points_percent FROM task WHERE id=?",java.math.BigDecimal.class,taskId);
        if(point.signum()<=0)throw fail(HttpStatus.CONFLICT,"POINT_BUDGET_NOT_READY");
        var allocated=db.queryForObject("SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=?",java.math.BigDecimal.class,workspaceId);
        if(allocated.compareTo(java.math.BigDecimal.valueOf(100))>0)throw fail(HttpStatus.CONFLICT,"POINT_BUDGET_EXCEEDED");
        if(posts.existsByTaskId(taskId))throw fail(HttpStatus.CONFLICT,"SUPPORT_POST_EXISTS");
        UUID id=UUID.randomUUID();posts.saveAndFlush(new SupportPostEntity(id,taskId,workspaceId,actor,input.publicDescription().trim()));
        db.update("""
            UPDATE support_post SET scope_snapshot=(SELECT jsonb_build_object(
              'title',t.title,'description',t.description,'expectedOutput',t.expected_output,
              'startAt',t.start_at,'taskDeadlineAt',t.current_deadline_at,
              'effectiveDeadlineAt',t.current_deadline_at,'difficulty',t.difficulty,
              'pointsPercent',t.points_percent,'taskVersion',t.version) FROM task t WHERE t.id=?),
              target_deadline_at=t.current_deadline_at,legacy_incomplete=false
            FROM task t WHERE support_post.id=? AND t.id=?
            """,taskId,id,taskId);
        return Map.of("postId",id,"status","OPEN","version",0,"scopeRevision",1);
    }
}
