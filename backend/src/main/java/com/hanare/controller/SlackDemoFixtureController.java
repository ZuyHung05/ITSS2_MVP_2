package com.hanare.controller;

import com.hanare.repository.Phase2JpaRepository;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/demo")
public class SlackDemoFixtureController {
    private static final UUID DEMO=UUID.fromString("40000000-0000-4000-8000-000000000001");
    private final Phase2JpaRepository db;
    public SlackDemoFixtureController(Phase2JpaRepository db) { this.db=db; }
    private void lead(UUID workspace,Authentication auth) {
        if(!DEMO.equals(workspace)) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"DEMO_NOT_FOUND");
        var role=db.queryForList("SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?",String.class,workspace,(UUID)auth.getPrincipal());
        if(role.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"LEAD".equals(role.get(0))) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
    }
    public record CheckpointInput(Instant opensAt,Instant closesAt) {}
    public record TaskInput(UUID moduleId,UUID assigneeUserId,String title,String description,String expectedOutput,
        Instant startAt,Instant deadlineAt,String difficulty) {}
    @PostMapping("/checkpoints") @ResponseStatus(HttpStatus.CREATED) @Transactional
    public Map<String,Object> createCheckpoint(@PathVariable UUID workspaceId,@RequestBody CheckpointInput input,Authentication auth) {
        lead(workspaceId,auth);validateCheckpoint(workspaceId,null,input);
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(?,?,?,?,'Asia/Ho_Chi_Minh','OPEN')",
            id,workspaceId,Timestamp.from(input.opensAt()),Timestamp.from(input.closesAt()));
        return Map.of("id",id,"opensAt",input.opensAt(),"closesAt",input.closesAt());
    }
    @PatchMapping("/checkpoints/{id}") @Transactional
    public Map<String,Object> editCheckpoint(@PathVariable UUID workspaceId,@PathVariable UUID id,@RequestBody CheckpointInput input,Authentication auth) {
        lead(workspaceId,auth);validateCheckpoint(workspaceId,id,input);
        if(db.update("UPDATE checkpoint SET opens_at=?,closes_at=? WHERE id=? AND workspace_id=? AND status='OPEN'",
            Timestamp.from(input.opensAt()),Timestamp.from(input.closesAt()),id,workspaceId)!=1)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"CHECKPOINT_LOCKED");
        return Map.of("id",id,"opensAt",input.opensAt(),"closesAt",input.closesAt());
    }
    private void validateCheckpoint(UUID workspace,UUID id,CheckpointInput input) {
        if(input==null||input.opensAt()==null||input.closesAt()==null||!input.opensAt().isBefore(input.closesAt()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_CHECKPOINT");
        db.queryForList("SELECT id FROM workspace WHERE id=? FOR UPDATE",UUID.class,workspace);
        if(id!=null&&!db.queryForList("""
            SELECT c.id FROM checkpoint c WHERE c.id=? AND c.workspace_id=? AND
              (c.status<>'OPEN' OR EXISTS(SELECT 1 FROM checkpoint_report r WHERE r.checkpoint_id=c.id)
               OR EXISTS(SELECT 1 FROM task_submission s WHERE s.checkpoint_id=c.id))
            """,UUID.class,id,workspace).isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT,"CHECKPOINT_LOCKED");
        if(!db.queryForList("""
            SELECT id FROM checkpoint WHERE workspace_id=? AND id<>?
              AND opens_at<? AND closes_at>? LIMIT 1
            """,UUID.class,workspace,id==null?new UUID(0,0):id,Timestamp.from(input.closesAt()),Timestamp.from(input.opensAt())).isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT,"CHECKPOINT_OVERLAP");
        if(id!=null&&!db.queryForList("""
            SELECT t.id FROM task t WHERE t.workspace_id=? AND t.current_deadline_at>
              (SELECT opens_at FROM checkpoint WHERE id=?) AND t.current_deadline_at<=
              (SELECT closes_at FROM checkpoint WHERE id=?) AND
              (t.current_deadline_at<=? OR t.current_deadline_at>?) LIMIT 1
            """,UUID.class,workspace,id,id,Timestamp.from(input.opensAt()),Timestamp.from(input.closesAt())).isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT,"CHECKPOINT_HAS_TASKS");
    }
    @PostMapping("/tasks") @ResponseStatus(HttpStatus.CREATED) @Transactional
    public Map<String,Object> createTask(@PathVariable UUID workspaceId,@RequestBody TaskInput input,Authentication auth) {
        lead(workspaceId,auth);validateTask(workspaceId,input);
        UUID id=UUID.randomUUID();
        db.update("""
            INSERT INTO task(id,workspace_id,module_id,title,description,expected_output,start_at,deadline_at,current_deadline_at,
            difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
            VALUES(?,?,?,?,?,?,?,?,?,?,'APPROVED','IN_PROGRESS',?,?)
            """,id,workspaceId,input.moduleId(),input.title().trim(),input.description()==null?"":input.description(),
            input.expectedOutput()==null?"":input.expectedOutput(),Timestamp.from(input.startAt()),Timestamp.from(input.deadlineAt()),
            Timestamp.from(input.deadlineAt()),input.difficulty(),input.assigneeUserId(),input.assigneeUserId());
        return Map.of("id",id,"deadlineAt",input.deadlineAt());
    }
    @PatchMapping("/tasks/{id}") @Transactional
    public Map<String,Object> editTask(@PathVariable UUID workspaceId,@PathVariable UUID id,@RequestBody TaskInput input,Authentication auth) {
        lead(workspaceId,auth);validateTask(workspaceId,input);
        if(db.update("""
            UPDATE task SET module_id=?,title=?,description=?,expected_output=?,start_at=?,deadline_at=?,current_deadline_at=?,
              difficulty=?,original_assignee_user_id=?,current_assignee_user_id=?,version=version+1
            WHERE id=? AND workspace_id=? AND work_status='IN_PROGRESS'
              AND NOT EXISTS(SELECT 1 FROM task_submission WHERE task_id=task.id)
              AND NOT EXISTS(SELECT 1 FROM task_handoff WHERE task_id=task.id)
            """,input.moduleId(),input.title().trim(),input.description()==null?"":input.description(),
            input.expectedOutput()==null?"":input.expectedOutput(),Timestamp.from(input.startAt()),Timestamp.from(input.deadlineAt()),
            Timestamp.from(input.deadlineAt()),input.difficulty(),input.assigneeUserId(),input.assigneeUserId(),id,workspaceId)!=1)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"TASK_LOCKED");
        return Map.of("id",id,"deadlineAt",input.deadlineAt());
    }
    private void validateTask(UUID workspace,TaskInput input) {
        if(input==null||input.moduleId()==null||input.assigneeUserId()==null||input.title()==null||input.title().isBlank()
            ||input.startAt()==null||input.deadlineAt()==null||input.startAt().isAfter(input.deadlineAt())
            ||input.difficulty()==null||!java.util.List.of("EASY","MEDIUM","HARD").contains(input.difficulty()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_TASK");
        db.queryForList("SELECT id FROM workspace WHERE id=? FOR UPDATE",UUID.class,workspace);
        if(db.queryForList("SELECT id FROM module WHERE id=? AND workspace_id=? AND assignee_user_id=?",UUID.class,
            input.moduleId(),workspace,input.assigneeUserId()).isEmpty()
            ||db.queryForList("SELECT id FROM checkpoint WHERE workspace_id=? AND status='OPEN' AND opens_at<? AND closes_at>=?",
                UUID.class,workspace,Timestamp.from(input.deadlineAt()),Timestamp.from(input.deadlineAt())).isEmpty())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"MODULE_OR_CHECKPOINT_INVALID");
    }
}
