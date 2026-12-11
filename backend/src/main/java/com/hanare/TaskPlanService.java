package com.hanare;

import com.hanare.TaskPlanController.*;
import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
public class TaskPlanService {
    private final Phase2JpaRepository db;
    private final TaskRepository tasks;
    public TaskPlanService(Phase2JpaRepository db,TaskRepository tasks) { this.db=db;this.tasks=tasks; }

    private static ResponseStatusException fail(HttpStatus status,String code) { return new ResponseStatusException(status,code); }
    private UUID actor(Authentication auth) { return (UUID) auth.getPrincipal(); }
    private String role(UUID workspace,UUID user) {
        var roles=db.queryForList("SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?",String.class,workspace,user);
        if(roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        return roles.get(0);
    }
    private void lead(UUID workspace,UUID user) { if(!role(workspace,user).equals("LEAD")) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED"); }
    private void member(UUID workspace,UUID user) { if(!role(workspace,user).equals("MEMBER")) throw fail(HttpStatus.FORBIDDEN,"TL_TASK_NOT_ALLOWED"); }
    private void assignedModule(UUID workspace,UUID module,UUID user) {
        var rows=db.queryForList("SELECT assignee_user_id FROM module WHERE id=? AND workspace_id=?",UUID.class,module,workspace);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"MODULE_NOT_FOUND");
        if(!user.equals(rows.get(0))) throw fail(HttpStatus.FORBIDDEN,"MODULE_NOT_ASSIGNED");
    }
    private static String required(String value,int max) {
        if(value==null||value.trim().isEmpty()||value.trim().length()>max) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        return value.trim();
    }
    private void notifyLead(UUID workspace,UUID taskId,UUID revision) {
        UUID tl=db.queryForObject("SELECT tl_user_id FROM workspace WHERE id=?",UUID.class,workspace);
        db.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'PLAN_PENDING',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING",UUID.randomUUID(),workspace,tl,"plan-pending:"+revision+":"+tl,"{\"taskId\":\""+taskId+"\",\"revisionId\":\""+revision+"\"}");
    }
    private void captureBaseline(UUID revision,UUID taskId){
        db.update("""
            UPDATE task_plan_revision r SET baseline_json=jsonb_build_object(
              'title',t.title,'description',t.description,'expectedOutput',t.expected_output,
              'startAt',t.start_at,'deadlineAt',t.current_deadline_at,'difficulty',t.difficulty)
            FROM task t WHERE r.id=? AND t.id=? AND r.task_id=t.id
            """,revision,taskId);
    }

    public List<Map<String,Object>> modules(UUID workspaceId,Authentication auth) {
        String membership=role(workspaceId,actor(auth));
        String sql="SELECT m.id,m.title,m.assignee_user_id AS \"assigneeUserId\",u.display_name AS \"assigneeName\" FROM module m JOIN users u ON u.id=m.assignee_user_id WHERE m.workspace_id=?";
        return "LEAD".equals(membership)?db.queryForList(sql+" ORDER BY m.title,m.id",workspaceId):db.queryForList(sql+" AND m.assignee_user_id=? ORDER BY m.title,m.id",workspaceId,actor(auth));
    }

    @Transactional
    public Map<String,Object> createModule(UUID workspaceId,ModuleInput input,Authentication auth) {
        lead(workspaceId,actor(auth));
        if(input==null||input.assigneeUserId()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(!role(workspaceId,input.assigneeUserId()).equals("MEMBER")) throw fail(HttpStatus.BAD_REQUEST,"ASSIGNEE_MUST_BE_MEMBER");
        UUID id=UUID.randomUUID(); String title=required(input.title(),255);
        db.update("INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(?,?,?,?)",id,workspaceId,title,input.assigneeUserId());
        return Map.of("id",id,"title",title,"assigneeUserId",input.assigneeUserId());
    }

    @Transactional
    public Map<String,Object> editModule(UUID workspaceId,UUID moduleId,ModuleInput input,Authentication auth) {
        lead(workspaceId,actor(auth));
        if(input==null||input.assigneeUserId()==null)throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(!role(workspaceId,input.assigneeUserId()).equals("MEMBER"))throw fail(HttpStatus.BAD_REQUEST,"ASSIGNEE_MUST_BE_MEMBER");
        var rows=db.queryForList("SELECT id FROM module WHERE id=? AND workspace_id=? FOR UPDATE",UUID.class,moduleId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"MODULE_NOT_FOUND");
        String title=required(input.title(),255);
        db.update("UPDATE module SET title=?,assignee_user_id=? WHERE id=?",title,input.assigneeUserId(),moduleId);
        return Map.of("id",moduleId,"title",title,"assigneeUserId",input.assigneeUserId());
    }

    public Map<String,Object> tasks(UUID workspaceId,
        int page,int size,
        String assignee,Authentication auth) {
        String membership=role(workspaceId,actor(auth));
        if(page<0||size<1||size>100)throw fail(HttpStatus.BAD_REQUEST,"INVALID_PAGE");
        UUID filtered=null;
        if("MEMBER".equals(membership))filtered=actor(auth);
        else if(assignee!=null&&!assignee.isBlank()&&!"all".equals(assignee)){
            if("me".equals(assignee))filtered=actor(auth);
            else try{filtered=UUID.fromString(assignee);}catch(IllegalArgumentException ex){throw fail(HttpStatus.BAD_REQUEST,"INVALID_ASSIGNEE");}
            if(db.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=?",Integer.class,workspaceId,filtered)==0)throw fail(HttpStatus.NOT_FOUND,"ASSIGNEE_NOT_FOUND");
        }
        String where=" WHERE t.workspace_id=?"+(filtered==null?"":" AND t.current_assignee_user_id=?");
        int total=filtered==null?db.queryForObject("SELECT count(*) FROM task t"+where,Integer.class,workspaceId)
            :db.queryForObject("SELECT count(*) FROM task t"+where,Integer.class,workspaceId,filtered);
        String sql="SELECT t.id,t.title,t.difficulty,t.plan_status AS \"planStatus\",t.work_status AS \"workStatus\",t.current_deadline_at AS \"currentDeadlineAt\",t.current_assignee_user_id AS \"assigneeUserId\",t.original_assignee_user_id AS \"originalAssigneeUserId\",EXISTS(SELECT 1 FROM help_request h WHERE h.task_id=t.id AND h.status='OPEN') AS \"hasHelp\",t.version FROM task t"+where+
            " ORDER BY CASE WHEN t.work_status='DONE' THEN 1 ELSE 0 END,t.current_deadline_at,t.id LIMIT ? OFFSET ?";
        List<Map<String,Object>> items=filtered==null?db.queryForList(sql,workspaceId,size,page*size):db.queryForList(sql,workspaceId,filtered,size,page*size);
        return Map.of("items",items,"total",total,"page",page,"size",size);
    }

    public Map<String,Object> task(UUID workspaceId,UUID taskId,Authentication auth) {
        String membership=role(workspaceId,actor(auth));
        var rows=db.queryForList("""
            SELECT t.id,t.module_id AS "moduleId",(SELECT m.title FROM module m WHERE m.id=t.module_id) AS "moduleTitle",t.title,t.description,t.expected_output AS "expectedOutput",
              t.start_at AS "startAt",t.deadline_at AS "deadlineAt",t.current_deadline_at AS "currentDeadlineAt",
              t.difficulty,t.points_percent AS "pointsPercent",t.plan_status AS "planStatus",t.work_status AS "workStatus",
              t.current_assignee_user_id AS "assigneeUserId",t.original_assignee_user_id AS "originalAssigneeUserId",t.version,
              EXISTS(SELECT 1 FROM help_request h WHERE h.task_id=t.id AND h.status='OPEN') AS "hasHelp",
              (SELECT r.comment FROM task_review r JOIN task_submission s ON s.id=r.submission_id
                WHERE s.task_id=t.id AND r.decision<>'ACCEPTED' ORDER BY r.reviewed_at DESC LIMIT 1) AS "reviewComment",
              (SELECT u.display_name FROM task_review r JOIN task_submission s ON s.id=r.submission_id
                JOIN users u ON u.id=r.reviewer_id WHERE s.task_id=t.id AND r.decision='ACCEPTED'
                ORDER BY r.reviewed_at DESC LIMIT 1) AS "approvedBy",
              (SELECT r.reviewed_at FROM task_review r JOIN task_submission s ON s.id=r.submission_id
                WHERE s.task_id=t.id AND r.decision='ACCEPTED' ORDER BY r.reviewed_at DESC LIMIT 1) AS "reviewedAt",
              (SELECT p.points_percent FROM point_ledger p WHERE p.task_id=t.id) AS "recordedPoints"
            FROM task t WHERE t.workspace_id=? AND t.id=?
            """,workspaceId,taskId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var result=rows.get(0);
        boolean assigned="MEMBER".equals(membership)&&actor(auth).equals(result.get("assigneeUserId"));
        boolean editable=assigned&&"APPROVED".equals(result.get("planStatus"))&&List.of("TODO","IN_PROGRESS","FIX_REQUIRED","UPDATE_REQUIRED").contains(result.get("workStatus"));
        if("MEMBER".equals(membership)&&!assigned){result.remove("reviewComment");result.remove("approvedBy");result.remove("reviewedAt");result.remove("recordedPoints");}
        result.put("allowedActions",Map.of("submit",editable,"help",editable,"proposeDeadline",editable,"start",editable&&"TODO".equals(result.get("workStatus")),"editPlan",assigned&&List.of("DRAFT","REVISION_REQUIRED").contains(result.get("planStatus"))));
        return result;
    }

    @Transactional
    public Map<String,Object> startWork(UUID workspaceId,UUID taskId,WorkStatusInput input,Authentication auth) {
        UUID user=actor(auth);member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||!"IN_PROGRESS".equals(input.status()))throw fail(HttpStatus.BAD_REQUEST,"INVALID_WORK_STATUS");
        var rows=db.queryForList("SELECT current_assignee_user_id,plan_status,work_status,version FROM task WHERE id=? AND workspace_id=? FOR UPDATE",taskId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id")))throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if(!"APPROVED".equals(t.get("plan_status"))||!"TODO".equals(t.get("work_status")))throw fail(HttpStatus.CONFLICT,"WORK_STATUS_NOT_EDITABLE");
        if(((Number)t.get("version")).longValue()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        db.update("UPDATE task SET work_status='IN_PROGRESS',version=version+1 WHERE id=?",taskId);
        return task(workspaceId,taskId,auth);
    }

    @Transactional
    public Map<String,Object> createTask(UUID workspaceId,TaskInput input,Authentication auth) {
        UUID user=actor(auth); member(workspaceId,user);
        if(input==null||input.moduleId()==null||input.startAt()==null||input.deadlineAt()==null||input.difficulty()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(input.startAt().isAfter(input.deadlineAt())||!List.of("EASY","MEDIUM","HARD").contains(input.difficulty())) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        assignedModule(workspaceId,input.moduleId(),user);
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO task(id,workspace_id,module_id,title,description,expected_output,start_at,deadline_at,current_deadline_at,difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id) VALUES(?,?,?,?,?,?,?,?,?,?,'DRAFT','TODO',?,?)",id,workspaceId,input.moduleId(),required(input.title(),255),input.description()==null?"":input.description().trim(),input.expectedOutput()==null?"":input.expectedOutput().trim(),Timestamp.from(input.startAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),input.difficulty(),user,user);
        return task(workspaceId,id,auth);
    }

    @Transactional
    public Map<String,Object> submitPlan(UUID workspaceId,UUID taskId,Authentication auth) {
        UUID user=actor(auth); member(workspaceId,user);
        var rows=db.queryForList("SELECT t.* FROM task t WHERE t.id=? AND t.workspace_id=? FOR UPDATE",taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id"))||!List.of("DRAFT","REVISION_REQUIRED").contains(t.get("plan_status"))) throw fail(HttpStatus.CONFLICT,"PLAN_NOT_EDITABLE");
        required((String)t.get("description"),10000);required((String)t.get("expected_output"),10000);
        UUID revision=UUID.randomUUID();
        db.update("INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,proposed_start_at,proposed_deadline_at,proposed_difficulty,submitted_by,base_version,status) VALUES(?,?,?,?,?,?,?,?,?,?,'PENDING_APPROVAL')",revision,taskId,t.get("title"),t.get("description"),t.get("expected_output"),t.get("start_at"),t.get("current_deadline_at"),t.get("difficulty"),user,t.get("version"));
        captureBaseline(revision,taskId);
        db.update("UPDATE task SET plan_status='PENDING_APPROVAL',version=version+1 WHERE id=?",taskId);
        notifyLead(workspaceId,taskId,revision);
        return Map.of("revisionId",revision,"status","PENDING_APPROVAL");
    }

    @Transactional
    public Map<String,Object> editDraft(UUID workspaceId,UUID taskId,TaskDraftInput input,Authentication auth) {
        UUID user=actor(auth); member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||input.moduleId()==null||input.startAt()==null||input.deadlineAt()==null||input.difficulty()==null)
            throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(input.startAt().isAfter(input.deadlineAt())||!List.of("EASY","MEDIUM","HARD").contains(input.difficulty()))
            throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        var rows=db.queryForList("SELECT module_id,plan_status,current_assignee_user_id,version FROM task WHERE id=? AND workspace_id=? FOR UPDATE",taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var task=rows.get(0);
        if(!user.equals(task.get("current_assignee_user_id"))||!List.of("DRAFT","REVISION_REQUIRED").contains(task.get("plan_status")))
            throw fail(HttpStatus.CONFLICT,"PLAN_NOT_EDITABLE");
        if(((Number)task.get("version")).longValue()!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(!input.moduleId().equals(task.get("module_id")))assignedModule(workspaceId,input.moduleId(),user);
        db.update("UPDATE task SET module_id=?,title=?,description=?,expected_output=?,start_at=?,deadline_at=?,current_deadline_at=?,difficulty=?,version=version+1 WHERE id=?",
            input.moduleId(),required(input.title(),255),input.description()==null?"":input.description().trim(),input.expectedOutput()==null?"":input.expectedOutput().trim(),
            Timestamp.from(input.startAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),input.difficulty(),taskId);
        return task(workspaceId,taskId,auth);
    }

    public List<Map<String,Object>> revisions(UUID workspaceId,Authentication auth) {
        lead(workspaceId,actor(auth));
        return db.queryForList("SELECT r.id,r.task_id AS \"taskId\",r.proposed_title AS title,r.proposed_description AS description,r.proposed_expected_output AS \"expectedOutput\",r.proposed_start_at AS \"startAt\",r.proposed_deadline_at AS \"deadlineAt\",r.proposed_difficulty AS difficulty,r.status,r.reviewer_comment AS \"reviewerComment\" FROM task_plan_revision r JOIN task t ON t.id=r.task_id WHERE t.workspace_id=? AND r.status='PENDING_APPROVAL' ORDER BY r.created_at,r.id",workspaceId);
    }

    public List<Map<String,Object>> taskRevisions(UUID workspaceId,UUID taskId,Authentication auth) {
        role(workspaceId,actor(auth));
        if(!tasks.existsByIdAndWorkspaceId(taskId,workspaceId))throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        return db.queryForList("SELECT id,status,proposed_title AS title,proposed_description AS description,proposed_expected_output AS \"expectedOutput\",proposed_start_at AS \"startAt\",proposed_deadline_at AS \"deadlineAt\",proposed_difficulty AS difficulty,baseline_json::text AS \"baselineJson\",submitted_by AS \"submittedBy\",reviewed_by AS \"reviewedBy\",reviewer_comment AS \"reviewerComment\",created_at AS \"createdAt\",reviewed_at AS \"reviewedAt\",is_migration_baseline AS \"legacyIncomplete\" FROM task_plan_revision WHERE task_id=? ORDER BY created_at DESC,id DESC",taskId);
    }

    @Transactional
    public Map<String,Object> proposeDeadline(UUID workspaceId,UUID taskId,DeadlineProposalInput input,Authentication auth) {
        UUID user=actor(auth);member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||input.deadlineAt()==null)throw fail(HttpStatus.BAD_REQUEST,"INVALID_PROPOSAL");
        var rows=db.queryForList("SELECT * FROM task WHERE id=? AND workspace_id=? FOR UPDATE",taskId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id")))throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if(List.of("SUBMITTED","DONE").contains(t.get("work_status")))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(!"APPROVED".equals(t.get("plan_status")))throw fail(HttpStatus.CONFLICT,"PLAN_NOT_APPROVED");
        if(((Number)t.get("version")).longValue()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(!input.deadlineAt().toInstant().isAfter(((Timestamp)t.get("start_at")).toInstant()))throw fail(HttpStatus.BAD_REQUEST,"INVALID_DEADLINE");
        if(db.queryForObject("SELECT count(*) FROM task_plan_revision WHERE task_id=? AND status='PENDING_APPROVAL'",Integer.class,taskId)>0)throw fail(HttpStatus.CONFLICT,"PROPOSAL_ALREADY_PENDING");
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,proposed_start_at,proposed_deadline_at,proposed_difficulty,submitted_by,base_version,status) VALUES(?,?,?,?,?,?,?,?,?,?,'PENDING_APPROVAL')",id,taskId,t.get("title"),t.get("description"),t.get("expected_output"),t.get("start_at"),Timestamp.from(input.deadlineAt().toInstant()),t.get("difficulty"),user,t.get("version"));
        captureBaseline(id,taskId);
        notifyLead(workspaceId,taskId,id);
        return Map.of("revisionId",id,"status","PENDING_APPROVAL");
    }

    @Transactional
    public Map<String,Object> proposePlan(UUID workspaceId,UUID taskId,PlanProposalInput input,Authentication auth) {
        UUID user=actor(auth);member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||input.startAt()==null||input.deadlineAt()==null||input.difficulty()==null||input.startAt().isAfter(input.deadlineAt())||!List.of("EASY","MEDIUM","HARD").contains(input.difficulty()))throw fail(HttpStatus.BAD_REQUEST,"INVALID_PROPOSAL");
        String title=required(input.title(),255),description=required(input.description(),10000),output=required(input.expectedOutput(),10000);
        var rows=db.queryForList("SELECT current_assignee_user_id,plan_status,work_status,version FROM task WHERE id=? AND workspace_id=? FOR UPDATE",taskId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id")))throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if(!"APPROVED".equals(t.get("plan_status"))||List.of("SUBMITTED","DONE").contains(t.get("work_status")))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(((Number)t.get("version")).longValue()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(db.queryForObject("SELECT count(*) FROM task_plan_revision WHERE task_id=? AND status='PENDING_APPROVAL'",Integer.class,taskId)>0)throw fail(HttpStatus.CONFLICT,"PROPOSAL_ALREADY_PENDING");
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,proposed_start_at,proposed_deadline_at,proposed_difficulty,submitted_by,base_version,status) VALUES(?,?,?,?,?,?,?,?,?,?,'PENDING_APPROVAL')",
            id,taskId,title,description,output,Timestamp.from(input.startAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),input.difficulty(),user,input.expectedVersion());
        captureBaseline(id,taskId);
        notifyLead(workspaceId,taskId,id);
        return Map.of("revisionId",id,"status","PENDING_APPROVAL");
    }

    @Transactional
    public Map<String,Object> approve(UUID workspaceId,UUID revisionId,Authentication auth) {
        return decide(workspaceId,revisionId,auth,true,null);
    }
    @Transactional
    public Map<String,Object> reject(UUID workspaceId,UUID revisionId,ReviewInput input,Authentication auth) {
        return decide(workspaceId,revisionId,auth,false,input==null?null:input.comment());
    }
    private Map<String,Object> decide(UUID workspace,UUID revision,Authentication auth,boolean approve,String comment) {
        UUID reviewer=actor(auth);lead(workspace,reviewer);
        if(!approve) comment=required(comment,10000);
        var rows=db.queryForList("SELECT r.*,t.original_assignee_user_id,t.current_assignee_user_id,t.plan_status,t.work_status,t.current_deadline_at FROM task_plan_revision r JOIN task t ON t.id=r.task_id WHERE r.id=? AND t.workspace_id=? FOR UPDATE OF r,t",revision,workspace);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"REVISION_NOT_FOUND");
        var r=rows.get(0);
        if(reviewer.equals(r.get("original_assignee_user_id"))) throw fail(HttpStatus.FORBIDDEN,"SELF_APPROVAL_FORBIDDEN");
        if(!"PENDING_APPROVAL".equals(r.get("status"))) throw fail(HttpStatus.CONFLICT,"REVISION_ALREADY_DECIDED");
        UUID taskId=(UUID)r.get("task_id");
        long version=db.queryForObject("SELECT version FROM task WHERE id=?",Long.class,taskId);
        boolean initial="PENDING_APPROVAL".equals(r.get("plan_status"));
        if(approve && List.of("SUBMITTED","DONE").contains(r.get("work_status")))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(r.get("base_version")!=null && version!=((Number)r.get("base_version")).longValue()+(initial?1:0))
            throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        db.update("UPDATE task_plan_revision SET status=?,reviewer_comment=?,reviewed_by=?,reviewed_at=now() WHERE id=?",approve?"APPROVED":"REVISION_REQUIRED",comment,reviewer,revision);
        if(initial)db.update("UPDATE task SET plan_status=?,version=version+1 WHERE id=?",approve?"APPROVED":"REVISION_REQUIRED",taskId);
        else if(approve){
            db.update("UPDATE task SET title=?,description=?,expected_output=?,start_at=?,current_deadline_at=?,difficulty=?,version=version+1 WHERE id=?",r.get("proposed_title"),r.get("proposed_description"),r.get("proposed_expected_output"),r.get("proposed_start_at"),r.get("proposed_deadline_at"),r.get("proposed_difficulty"),taskId);
            db.update("INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,source_revision_id) VALUES(?,?,?,?,'PLAN_APPROVED',?,?)",UUID.randomUUID(),taskId,r.get("current_deadline_at"),r.get("proposed_deadline_at"),reviewer,revision);
        }
        UUID assignee=(UUID)r.get("current_assignee_user_id");
        db.update("INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,'PLAN_REVIEW',?,?::jsonb) ON CONFLICT(dedupe_key) DO NOTHING",UUID.randomUUID(),workspace,assignee,"plan-review:"+revision+":"+assignee,"{\"revisionId\":\""+revision+"\",\"approved\":"+approve+"}");
        return Map.of("taskId",taskId,"status",approve?"APPROVED":"REVISION_REQUIRED");
    }
}
