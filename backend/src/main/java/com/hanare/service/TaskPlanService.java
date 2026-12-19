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


import com.hanare.controller.TaskPlanController.*;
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
        var roles=db.queryForList(TaskPlanServiceSql.Q1,String.class,workspace,user);
        if(roles.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        return roles.get(0);
    }
    private void lead(UUID workspace,UUID user) { if(!role(workspace,user).equals("LEAD")) throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED"); }
    private void member(UUID workspace,UUID user) { if(!role(workspace,user).equals("MEMBER")) throw fail(HttpStatus.FORBIDDEN,"TL_TASK_NOT_ALLOWED"); }
    private void assignedModule(UUID workspace,UUID module,UUID user) {
        var rows=db.queryForList(TaskPlanServiceSql.Q2,UUID.class,module,workspace);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"MODULE_NOT_FOUND");
        if(!user.equals(rows.get(0))) throw fail(HttpStatus.FORBIDDEN,"MODULE_NOT_ASSIGNED");
    }
    private static String required(String value,int max) {
        if(value==null||value.trim().isEmpty()||value.trim().length()>max) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        return value.trim();
    }
    private void notifyLead(UUID workspace,UUID taskId,UUID revision) {
        UUID tl=db.queryForObject(TaskPlanServiceSql.Q3,UUID.class,workspace);
        db.update(TaskPlanServiceSql.Q4,UUID.randomUUID(),workspace,tl,"plan-pending:"+revision+":"+tl,"{\"taskId\":\""+taskId+"\",\"revisionId\":\""+revision+"\"}");
    }
    private void captureBaseline(UUID revision,UUID taskId){
        db.update(TaskPlanServiceSql.Q5,revision,taskId);
    }

    public List<Map<String,Object>> modules(UUID workspaceId,Authentication auth) {
        String membership=role(workspaceId,actor(auth));
        return "LEAD".equals(membership)?db.queryForList(TaskPlanServiceSql.modules(true),workspaceId):db.queryForList(TaskPlanServiceSql.modules(false),workspaceId,actor(auth));
    }

    @Transactional
    public Map<String,Object> createModule(UUID workspaceId,TaskPlanModuleInput input,Authentication auth) {
        lead(workspaceId,actor(auth));
        if(input==null||input.assigneeUserId()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(!role(workspaceId,input.assigneeUserId()).equals("MEMBER")) throw fail(HttpStatus.BAD_REQUEST,"ASSIGNEE_MUST_BE_MEMBER");
        UUID id=UUID.randomUUID(); String title=required(input.title(),255);
        db.update(TaskPlanServiceSql.Q9,id,workspaceId,title,input.assigneeUserId());
        return Map.of("id",id,"title",title,"assigneeUserId",input.assigneeUserId());
    }

    @Transactional
    public Map<String,Object> editModule(UUID workspaceId,UUID moduleId,TaskPlanModuleInput input,Authentication auth) {
        lead(workspaceId,actor(auth));
        if(input==null||input.assigneeUserId()==null)throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(!role(workspaceId,input.assigneeUserId()).equals("MEMBER"))throw fail(HttpStatus.BAD_REQUEST,"ASSIGNEE_MUST_BE_MEMBER");
        var rows=db.queryForList(TaskPlanServiceSql.Q10,UUID.class,moduleId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"MODULE_NOT_FOUND");
        String title=required(input.title(),255);
        db.update(TaskPlanServiceSql.Q11,title,input.assigneeUserId(),moduleId);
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
            if(db.queryForObject(TaskPlanServiceSql.Q12,Integer.class,workspaceId,filtered)==0)throw fail(HttpStatus.NOT_FOUND,"ASSIGNEE_NOT_FOUND");
        }
        int total=filtered==null?db.queryForObject(TaskPlanServiceSql.taskCount(false),Integer.class,workspaceId)
            :db.queryForObject(TaskPlanServiceSql.taskCount(true),Integer.class,workspaceId,filtered);
        String sql=TaskPlanServiceSql.taskList(filtered!=null);
        List<Map<String,Object>> items=filtered==null?db.queryForList(sql,workspaceId,size,page*size):db.queryForList(sql,workspaceId,filtered,size,page*size);
        return Map.of("items",items,"total",total,"page",page,"size",size);
    }

    public Map<String,Object> task(UUID workspaceId,UUID taskId,Authentication auth) {
        String membership=role(workspaceId,actor(auth));
        var rows=db.queryForList(TaskPlanServiceSql.Q19,workspaceId,taskId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var result=rows.get(0);
        boolean assigned="MEMBER".equals(membership)&&actor(auth).equals(result.get("assigneeUserId"));
        if(DemoTokenPolicy.WORKSPACE.equals(workspaceId)&&"MEMBER".equals(membership)&&!assigned)
            throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        boolean editable=assigned&&"APPROVED".equals(result.get("planStatus"))&&List.of("TODO","IN_PROGRESS","FIX_REQUIRED","UPDATE_REQUIRED").contains(result.get("workStatus"));
        if("MEMBER".equals(membership)&&!assigned){result.remove("reviewComment");result.remove("approvedBy");result.remove("reviewedAt");result.remove("recordedPoints");}
        result.put("allowedActions",Map.of("submit",editable,"help",editable,"proposeDeadline",editable,"start",editable&&"TODO".equals(result.get("workStatus")),"editPlan",assigned&&List.of("DRAFT","REVISION_REQUIRED").contains(result.get("planStatus"))));
        return result;
    }

    @Transactional
    public Map<String,Object> startWork(UUID workspaceId,UUID taskId,TaskPlanWorkStatusInput input,Authentication auth) {
        UUID user=actor(auth);member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||!"IN_PROGRESS".equals(input.status()))throw fail(HttpStatus.BAD_REQUEST,"INVALID_WORK_STATUS");
        var rows=db.queryForList(TaskPlanServiceSql.Q20,taskId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id")))throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if(!"APPROVED".equals(t.get("plan_status"))||!"TODO".equals(t.get("work_status")))throw fail(HttpStatus.CONFLICT,"WORK_STATUS_NOT_EDITABLE");
        if(((Number)t.get("version")).longValue()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        db.update(TaskPlanServiceSql.Q21,taskId);
        return task(workspaceId,taskId,auth);
    }

    @Transactional
    public Map<String,Object> createTask(UUID workspaceId,TaskPlanTaskInput input,Authentication auth) {
        UUID user=actor(auth); member(workspaceId,user);
        if(input==null||input.moduleId()==null||input.startAt()==null||input.deadlineAt()==null||input.difficulty()==null) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(input.startAt().isAfter(input.deadlineAt())||!List.of("EASY","MEDIUM","HARD").contains(input.difficulty())) throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        assignedModule(workspaceId,input.moduleId(),user);
        UUID id=UUID.randomUUID();
        db.update(TaskPlanServiceSql.Q22,id,workspaceId,input.moduleId(),required(input.title(),255),input.description()==null?"":input.description().trim(),input.expectedOutput()==null?"":input.expectedOutput().trim(),Timestamp.from(input.startAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),input.difficulty(),user,user);
        return task(workspaceId,id,auth);
    }

    @Transactional
    public Map<String,Object> submitPlan(UUID workspaceId,UUID taskId,Authentication auth) {
        UUID user=actor(auth); member(workspaceId,user);
        var rows=db.queryForList(TaskPlanServiceSql.Q23,taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id"))||!List.of("DRAFT","REVISION_REQUIRED").contains(t.get("plan_status"))) throw fail(HttpStatus.CONFLICT,"PLAN_NOT_EDITABLE");
        required((String)t.get("description"),10000);required((String)t.get("expected_output"),10000);
        UUID revision=UUID.randomUUID();
        db.update(TaskPlanServiceSql.Q24,revision,taskId,t.get("title"),t.get("description"),t.get("expected_output"),t.get("start_at"),t.get("current_deadline_at"),t.get("difficulty"),user,t.get("version"));
        captureBaseline(revision,taskId);
        db.update(TaskPlanServiceSql.Q25,taskId);
        notifyLead(workspaceId,taskId,revision);
        return Map.of("revisionId",revision,"status","PENDING_APPROVAL");
    }

    @Transactional
    public Map<String,Object> editDraft(UUID workspaceId,UUID taskId,TaskPlanTaskDraftInput input,Authentication auth) {
        UUID user=actor(auth); member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||input.moduleId()==null||input.startAt()==null||input.deadlineAt()==null||input.difficulty()==null)
            throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        if(input.startAt().isAfter(input.deadlineAt())||!List.of("EASY","MEDIUM","HARD").contains(input.difficulty()))
            throw fail(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        var rows=db.queryForList(TaskPlanServiceSql.Q26,taskId,workspaceId);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        var task=rows.get(0);
        if(!user.equals(task.get("current_assignee_user_id"))||!List.of("DRAFT","REVISION_REQUIRED").contains(task.get("plan_status")))
            throw fail(HttpStatus.CONFLICT,"PLAN_NOT_EDITABLE");
        if(((Number)task.get("version")).longValue()!=input.expectedVersion()) throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(!input.moduleId().equals(task.get("module_id")))assignedModule(workspaceId,input.moduleId(),user);
        db.update(TaskPlanServiceSql.Q27,
            input.moduleId(),required(input.title(),255),input.description()==null?"":input.description().trim(),input.expectedOutput()==null?"":input.expectedOutput().trim(),
            Timestamp.from(input.startAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),Timestamp.from(input.deadlineAt().toInstant()),input.difficulty(),taskId);
        return task(workspaceId,taskId,auth);
    }

    public List<Map<String,Object>> revisions(UUID workspaceId,Authentication auth) {
        lead(workspaceId,actor(auth));
        return db.queryForList(TaskPlanServiceSql.Q28,workspaceId);
    }

    public List<Map<String,Object>> taskRevisions(UUID workspaceId,UUID taskId,Authentication auth) {
        role(workspaceId,actor(auth));
        if(!tasks.existsByIdAndWorkspaceId(taskId,workspaceId))throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");
        return db.queryForList(TaskPlanServiceSql.Q29,taskId);
    }

    @Transactional
    public Map<String,Object> proposeDeadline(UUID workspaceId,UUID taskId,TaskPlanDeadlineProposalInput input,Authentication auth) {
        UUID user=actor(auth);member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||input.deadlineAt()==null)throw fail(HttpStatus.BAD_REQUEST,"INVALID_PROPOSAL");
        var rows=db.queryForList(TaskPlanServiceSql.Q30,taskId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id")))throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if(List.of("SUBMITTED","DONE").contains(t.get("work_status")))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(!"APPROVED".equals(t.get("plan_status")))throw fail(HttpStatus.CONFLICT,"PLAN_NOT_APPROVED");
        if(((Number)t.get("version")).longValue()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(!input.deadlineAt().toInstant().isAfter(((Timestamp)t.get("start_at")).toInstant()))throw fail(HttpStatus.BAD_REQUEST,"INVALID_DEADLINE");
        if(db.queryForObject(TaskPlanServiceSql.Q31,Integer.class,taskId)>0)throw fail(HttpStatus.CONFLICT,"PROPOSAL_ALREADY_PENDING");
        UUID id=UUID.randomUUID();
        db.update(TaskPlanServiceSql.Q32,id,taskId,t.get("title"),t.get("description"),t.get("expected_output"),t.get("start_at"),Timestamp.from(input.deadlineAt().toInstant()),t.get("difficulty"),user,t.get("version"));
        captureBaseline(id,taskId);
        notifyLead(workspaceId,taskId,id);
        return Map.of("revisionId",id,"status","PENDING_APPROVAL");
    }

    @Transactional
    public Map<String,Object> proposePlan(UUID workspaceId,UUID taskId,TaskPlanPlanProposalInput input,Authentication auth) {
        UUID user=actor(auth);member(workspaceId,user);
        if(input==null||input.expectedVersion()==null||input.startAt()==null||input.deadlineAt()==null||input.difficulty()==null||input.startAt().isAfter(input.deadlineAt())||!List.of("EASY","MEDIUM","HARD").contains(input.difficulty()))throw fail(HttpStatus.BAD_REQUEST,"INVALID_PROPOSAL");
        String title=required(input.title(),255),description=required(input.description(),10000),output=required(input.expectedOutput(),10000);
        var rows=db.queryForList(TaskPlanServiceSql.Q33,taskId,workspaceId);
        if(rows.isEmpty())throw fail(HttpStatus.NOT_FOUND,"TASK_NOT_FOUND");var t=rows.get(0);
        if(!user.equals(t.get("current_assignee_user_id")))throw fail(HttpStatus.FORBIDDEN,"ASSIGNEE_REQUIRED");
        if(!"APPROVED".equals(t.get("plan_status"))||List.of("SUBMITTED","DONE").contains(t.get("work_status")))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(((Number)t.get("version")).longValue()!=input.expectedVersion())throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        if(db.queryForObject(TaskPlanServiceSql.Q34,Integer.class,taskId)>0)throw fail(HttpStatus.CONFLICT,"PROPOSAL_ALREADY_PENDING");
        UUID id=UUID.randomUUID();
        db.update(TaskPlanServiceSql.Q35,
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
    public Map<String,Object> reject(UUID workspaceId,UUID revisionId,TaskPlanReviewInput input,Authentication auth) {
        return decide(workspaceId,revisionId,auth,false,input==null?null:input.comment());
    }
    private Map<String,Object> decide(UUID workspace,UUID revision,Authentication auth,boolean approve,String comment) {
        UUID reviewer=actor(auth);lead(workspace,reviewer);
        if(!approve) comment=required(comment,10000);
        var rows=db.queryForList(TaskPlanServiceSql.Q36,revision,workspace);
        if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"REVISION_NOT_FOUND");
        var r=rows.get(0);
        if(reviewer.equals(r.get("original_assignee_user_id"))) throw fail(HttpStatus.FORBIDDEN,"SELF_APPROVAL_FORBIDDEN");
        if(!"PENDING_APPROVAL".equals(r.get("status"))) throw fail(HttpStatus.CONFLICT,"REVISION_ALREADY_DECIDED");
        UUID taskId=(UUID)r.get("task_id");
        long version=db.queryForObject(TaskPlanServiceSql.Q37,Long.class,taskId);
        boolean initial="PENDING_APPROVAL".equals(r.get("plan_status"));
        if(approve && List.of("SUBMITTED","DONE").contains(r.get("work_status")))throw fail(HttpStatus.CONFLICT,"TASK_LOCKED");
        if(r.get("base_version")!=null && version!=((Number)r.get("base_version")).longValue()+(initial?1:0))
            throw fail(HttpStatus.CONFLICT,"STALE_VERSION");
        db.update(TaskPlanServiceSql.Q38,approve?"APPROVED":"REVISION_REQUIRED",comment,reviewer,revision);
        if(initial)db.update(TaskPlanServiceSql.Q39,approve?"APPROVED":"REVISION_REQUIRED",taskId);
        else if(approve){
            db.update(TaskPlanServiceSql.Q40,r.get("proposed_title"),r.get("proposed_description"),r.get("proposed_expected_output"),r.get("proposed_start_at"),r.get("proposed_deadline_at"),r.get("proposed_difficulty"),taskId);
            db.update(TaskPlanServiceSql.Q41,UUID.randomUUID(),taskId,r.get("current_deadline_at"),r.get("proposed_deadline_at"),reviewer,revision);
        }
        UUID assignee=(UUID)r.get("current_assignee_user_id");
        db.update(TaskPlanServiceSql.Q42,UUID.randomUUID(),workspace,assignee,"plan-review:"+revision+":"+assignee,"{\"revisionId\":\""+revision+"\",\"approved\":"+approve+"}");
        return Map.of("taskId",taskId,"status",approve?"APPROVED":"REVISION_REQUIRED");
    }
}
