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


import java.util.Map;
import java.util.UUID;
import java.time.Instant;
import java.sql.Timestamp;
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
    private final Phase2IdempotencyService idempotency;
    @org.springframework.beans.factory.annotation.Autowired(required=false) private SlackBusinessEvents slackEvents;
    public TaskSupportPostService(WorkspaceRepository workspaces,TaskRepository tasks,SupportPostRepository posts,Phase2JpaRepository db,Phase2IdempotencyService idempotency){
        this.workspaces=workspaces;this.tasks=tasks;this.posts=posts;this.db=db;this.idempotency=idempotency;
    }
    private static ResponseStatusException fail(HttpStatus s,String code){return new ResponseStatusException(s,code);}
    @Transactional
    public Map<String,Object> publishDemo(UUID taskId,TaskSupportDirectInput input,String key,Authentication auth,boolean leadAction) {
        if(input==null||input.expectedVersion()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        var ids=db.queryForList("SELECT workspace_id FROM task WHERE id=?",UUID.class,taskId);
        if(ids.isEmpty()||!DemoTokenPolicy.WORKSPACE.equals(ids.get(0))) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        UUID workspace=ids.get(0),actor=(UUID)auth.getPrincipal();
        db.queryForObject("SELECT CAST(pg_advisory_xact_lock(hashtextextended(?::text,0)) AS text)",String.class,workspace);
        String operation=(leadAction?"demo-publish:":"demo-help:")+taskId;
        return idempotency.run(workspace,actor,operation,key,input,201,()->{
            String role=workspaces.memberRole(workspace,actor).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND"));
            if(leadAction && !"LEAD".equals(role) || !leadAction && !"MEMBER".equals(role)) throw fail(HttpStatus.FORBIDDEN,"ROLE_REQUIRED");
            var task=tasks.lockInWorkspace(taskId,workspace).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND"));
            if(!leadAction && !actor.equals(task.currentAssigneeId())) throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
            if(!"APPROVED".equals(task.planStatus())||java.util.List.of("SUBMITTED","DONE").contains(task.workStatus())) throw fail(HttpStatus.CONFLICT,"TASK_NOT_PUBLISHABLE");
            if(task.version()!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
            Instant deadline=task.currentDeadlineAt().toInstant();
            if(leadAction && !deadline.isBefore(Instant.now())) throw fail(HttpStatus.CONFLICT,"TASK_NOT_OVERDUE");
            var points=db.queryForObject(TaskSupportPostServiceSql.Q1,java.math.BigDecimal.class,taskId);
            if(points.compareTo(java.math.BigDecimal.TEN)!=0) throw fail(HttpStatus.CONFLICT,"POINT_BUDGET_NOT_READY");
            if(posts.existsByTaskId(taskId)) throw fail(HttpStatus.CONFLICT,"SUPPORT_POST_EXISTS");
            Instant target=deadline;
            if(leadAction) {
                var current=db.queryForList("SELECT closes_at FROM checkpoint WHERE workspace_id=? AND status='OPEN' AND opens_at<=now() AND closes_at>now() ORDER BY closes_at LIMIT 1",workspace);
                if(current.isEmpty()) throw fail(HttpStatus.CONFLICT,"CHECKPOINT_NOT_AVAILABLE");
                target=((Timestamp)current.get(0).get("closes_at")).toInstant();
            }
            String title=db.queryForObject("SELECT title FROM task WHERE id=?",String.class,taskId);
            UUID post=UUID.randomUUID();posts.saveAndFlush(new SupportPostEntity(post,taskId,workspace,actor,"Hỗ trợ: "+title));
            db.update(TaskSupportPostServiceSql.Q3,taskId,post,taskId);
            db.update("UPDATE support_post SET target_deadline_at=?,scope_snapshot=jsonb_set(scope_snapshot,'{effectiveDeadlineAt}',to_jsonb(CAST(? AS timestamptz))) WHERE id=?",Timestamp.from(target),Timestamp.from(target),post);
            db.update("INSERT INTO support_event(id,post_id,actor_id,kind,round_no) VALUES(?,?,?,'OPENED',1)",UUID.randomUUID(),post,actor);
            UUID run=db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?",UUID.class,workspace);
            if(slackEvents!=null) slackEvents.publishSupportOpened(workspace,run,post,1,title,deadline,target);
            return Map.of("requestId",post,"taskId",taskId,"status","OPEN","pointsPercent",points,
                "deadlineAt",deadline,"targetDeadlineAt",target);
        });
    }
    @Transactional
    public Map<String,Object> publish(UUID workspaceId,UUID taskId,TaskSupportPostPostInput input,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();
        var role=workspaces.memberRole(workspaceId,actor);
        if(role.isEmpty())throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");if(!"LEAD".equals(role.get()))throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        if(input==null||input.expectedVersion()==null||input.publicDescription()==null||input.publicDescription().trim().length()<10)throw fail(HttpStatus.BAD_REQUEST,"PUBLIC_DESCRIPTION_REQUIRED");
        var t=tasks.lockInWorkspace(taskId,workspaceId).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND"));
        if(!"APPROVED".equals(t.planStatus())||"SUBMITTED".equals(t.workStatus())||"DONE".equals(t.workStatus()))throw fail(HttpStatus.CONFLICT,"TASK_NOT_PUBLISHABLE");
        if(t.version()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        var point=db.queryForObject(TaskSupportPostServiceSql.Q1,java.math.BigDecimal.class,taskId);
        if(point.signum()<=0)throw fail(HttpStatus.CONFLICT,"POINT_BUDGET_NOT_READY");
        var allocated=db.queryForObject(TaskSupportPostServiceSql.Q2,java.math.BigDecimal.class,workspaceId);
        if(allocated.compareTo(java.math.BigDecimal.valueOf(100))>0)throw fail(HttpStatus.CONFLICT,"POINT_BUDGET_EXCEEDED");
        if(posts.existsByTaskId(taskId))throw fail(HttpStatus.CONFLICT,"SUPPORT_POST_EXISTS");
        UUID id=UUID.randomUUID();posts.saveAndFlush(new SupportPostEntity(id,taskId,workspaceId,actor,input.publicDescription().trim()));
        db.update(TaskSupportPostServiceSql.Q3,taskId,id,taskId);
        return Map.of("postId",id,"status","OPEN","version",0,"scopeRevision",1);
    }
}
