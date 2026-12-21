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


import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
@org.springframework.transaction.annotation.Transactional(readOnly=true)
public class DashboardQueryService {
    private final DashboardRepository dashboards;
    private final TaskRepository taskRepository;
    private final WorkspaceRepository workspaces;
    private final Clock clock;
    @Autowired public DashboardQueryService(DashboardRepository dashboards,TaskRepository taskRepository,WorkspaceRepository workspaces) {
        this(dashboards,taskRepository,workspaces,Clock.systemUTC());
    }
    DashboardQueryService(DashboardRepository dashboards,TaskRepository taskRepository,WorkspaceRepository workspaces,Clock clock) {
        this.dashboards=dashboards;this.taskRepository=taskRepository;this.workspaces=workspaces;this.clock=clock;
    }

    public Map<String,Object> dashboard(UUID workspaceId,UUID checkpointId,
        UUID memberId,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();
        var role=workspaces.memberRole(workspaceId,actor);
        if(role.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        boolean lead="LEAD".equals(role.get());
        boolean demo=DemoTokenPolicy.WORKSPACE.equals(workspaceId);
        if(memberId!=null && (demo ? ((!lead && !actor.equals(memberId)) || workspaces.memberRole(workspaceId,memberId).isEmpty())
            : (!lead || !"MEMBER".equals(workspaces.memberRole(workspaceId,memberId).orElse(null)))) )
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"MEMBER_FILTER_FORBIDDEN");
        Map<String,Object> checkpoint=null;
        if(checkpointId!=null) {
            var found=dashboards.checkpoint(workspaceId,checkpointId);
            if(found.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"CHECKPOINT_NOT_FOUND");
            checkpoint=checkpointMap(found.get());
        } else {
            checkpoint=dashboards.latestCheckpoint(workspaceId).map(DashboardQueryService::checkpointMap).orElse(null);
        }
        List<Map<String,Object>> tasks=dashboards.tasks(workspaceId).stream().map(DashboardQueryService::taskMap).toList();
        int done=Math.toIntExact(taskRepository.countByWorkspaceIdAndPlanStatusAndWorkStatus(workspaceId,"APPROVED","DONE"));
        int total=Math.toIntExact(taskRepository.countByWorkspaceIdAndPlanStatus(workspaceId,"APPROVED"));
        int overdue=0,help=0,pending=0;
        Instant now=clock.instant();
        for(var task:tasks) {
            if("APPROVED".equals(task.get("planStatus"))) {
                if(isOverdue(task,now,demo))overdue++;
                if(Boolean.TRUE.equals(task.get("hasHelp")) && !"DONE".equals(task.get("workStatus")))help++;
                if("SUBMITTED".equals(task.get("workStatus")))pending++;
            }
            task.put("overdue",isOverdue(task,now,demo));
            task.put("canReview",lead && Boolean.TRUE.equals(task.get("canReview")));
        }
        List<Map<String,Object>> members=(demo?dashboards.allMembers(workspaceId):dashboards.members(workspaceId)).stream().map(m->{
            Map<String,Object> row=new LinkedHashMap<>();row.put("id",m.getId());row.put("name",m.getName());return row;
        }).toList();
        UUID selectedCheckpoint=checkpoint==null?null:(UUID)checkpoint.get("id");
        final Map<String,Object> currentCheckpoint=checkpoint;
        for(var member:members) {
            UUID id=(UUID)member.get("id");
            var assigned=tasks.stream().filter(t->id.equals(t.get("assigneeUserId")) && "APPROVED".equals(t.get("planStatus"))).toList();
            int late=(int)assigned.stream().filter(t->Boolean.TRUE.equals(t.get("overdue"))).count();
            long needsFix=assigned.stream().filter(t->List.of("FIX_REQUIRED","UPDATE_REQUIRED").contains(t.get("workStatus"))).count();
            long needsHelp=assigned.stream().filter(t->Boolean.TRUE.equals(t.get("hasHelp")) && !"DONE".equals(t.get("workStatus"))).count();
            boolean caution=assigned.stream().anyMatch(t->(Boolean.TRUE.equals(t.get("hasHelp"))&&!"DONE".equals(t.get("workStatus"))) || List.of("FIX_REQUIRED","UPDATE_REQUIRED").contains(t.get("workStatus")));
            String risk=assigned.isEmpty()?"neutral":late>=3?"red":late>0||caution?"yellow":"green";
            int missing=selectedCheckpoint==null?0:Math.toIntExact(dashboards.missingForMember(selectedCheckpoint,id));
            if(demo) {
                long remaining=currentCheckpoint==null?0:assigned.stream().filter(t->!"DONE".equals(t.get("workStatus")) && withinCheckpoint(t,currentCheckpoint)).count();
                int missed=Math.toIntExact(dashboards.consecutiveMissing(workspaceId,id));
                long review=assigned.stream().filter(t->"SUBMITTED".equals(t.get("workStatus"))).count();
                risk=late>=2 || missed>=2 ? "red" : remaining>0 || late>0 ? "yellow" : "green";
                member.put("thisWeekRemaining",remaining);member.put("missedCheckpoints",missed);member.put("pendingReviewCount",review);
            }
            member.put("risk",risk);member.put("overdueCount",late);member.put("missingReport",missing>0);
            member.put("taskCount",assigned.size());member.put("doneCount",assigned.stream().filter(t->"DONE".equals(t.get("workStatus"))).count());
            member.put("fixCount",needsFix);member.put("helpCount",needsHelp);
        }
        List<Map<String,Object>> priority=new ArrayList<>();
        for(var task:tasks) {
            if(memberId==null && !"APPROVED".equals(task.get("planStatus")))continue;
            if(memberId!=null && !memberId.equals(task.get("assigneeUserId")))continue;
            if(!lead && !actor.equals(task.get("assigneeUserId")))continue;
            if(checkpointId!=null && !"DONE".equals(task.get("workStatus"))) {
                if("SUBMITTED".equals(task.get("workStatus"))) {
                    if(!selectedCheckpoint.equals(task.get("submissionCheckpointId")))continue;
                } else if(!"APPROVED".equals(task.get("planStatus")) || !withinCheckpoint(task,checkpoint))continue;
            }
            priority.add(task);
        }
        priority.sort(Comparator.comparingInt((Map<String,Object> t)->priority(t)).thenComparing(t->(Instant)t.get("currentDeadlineAt")).thenComparing(t->t.get("id").toString()));
        int missingReports=selectedCheckpoint==null?0:Math.toIntExact(dashboards.missingForWorkspace(workspaceId,selectedCheckpoint));
        Map<String,Object> result=new LinkedHashMap<>();
        Map<String,Object> progress=new LinkedHashMap<>();progress.put("done",done);progress.put("total",total);progress.put("percent",total==0?null:done*100/total);
        result.put("checkpoint",checkpoint);result.put("progress",progress);
        result.put("overdueCount",overdue);result.put("helpCount",help);result.put("pendingReviewCount",pending);result.put("missingReportCount",missingReports);
        result.put("memberCards",lead||demo?members:List.of());result.put("priorityTasks",priority);
        if (checkpoint != null) {
            result.put("week",dashboards.weekNumber(workspaceId,(Instant)checkpoint.get("closesAt")));
        }
        if(demo) {
            var state=dashboards.demoState(workspaceId).orElseThrow(()->new ResponseStatusException(HttpStatus.CONFLICT,"Dữ liệu mẫu chưa sẵn sàng"));
            long red=members.stream().filter(m->"red".equals(m.get("risk"))).count();
            result.put("totalWeeks",state.getTotalWeeks());result.put("runId",state.getRunId());
            result.put("teamHealth",red>=2?"CRITICAL":red>0||overdue>0?"SLIGHT_DELAY":"ON_TRACK");
        }
        return result;
    }
    public List<Map<String,Object>> memberTasks(UUID workspaceId,UUID memberId,Authentication auth){
        @SuppressWarnings("unchecked") var items=(List<Map<String,Object>>)dashboard(workspaceId,null,memberId,auth).get("priorityTasks");
        return items;
    }
    public List<Map<String,Object>> reviewQueue(UUID workspaceId,Authentication auth){
        UUID actor=(UUID)auth.getPrincipal();
        var role=workspaces.memberRole(workspaceId,actor);
        if(role.isEmpty())throw new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"LEAD".equals(role.get()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        return dashboards.reviewQueue(workspaceId).stream().map(r->{
            Map<String,Object> row=new LinkedHashMap<>();
            row.put("taskId",r.getTaskId());row.put("title",r.getTitle());row.put("version",r.getVersion());
            row.put("submissionId",r.getSubmissionId());row.put("checkpointId",r.getCheckpointId());
            row.put("submittedAt",r.getSubmittedAt());row.put("deadlineAtSubmission",r.getDeadlineAtSubmission());
            row.put("assigneeName",r.getAssigneeName());return row;
        }).toList();
    }
    private static boolean isOverdue(Map<String,Object> t,Instant now,boolean demo) {
        if(!"APPROVED".equals(t.get("planStatus")) || "DONE".equals(t.get("workStatus"))) return false;
        if("SUBMITTED".equals(t.get("workStatus"))) return demo && Boolean.TRUE.equals(t.get("submittedLate"));
        return ((Instant)t.get("currentDeadlineAt")).isBefore(now);
    }
    private static boolean withinCheckpoint(Map<String,Object> t,Map<String,Object> c) {
        Instant d=(Instant)t.get("currentDeadlineAt");
        return d.isAfter((Instant)c.get("opensAt")) && !d.isAfter((Instant)c.get("closesAt"));
    }
    private static Map<String,Object> checkpointMap(DashboardRepository.CheckpointRow c){
        Map<String,Object> row=new LinkedHashMap<>();row.put("id",c.getId());row.put("opensAt",c.getOpensAt());
        row.put("closesAt",c.getClosesAt());row.put("timezoneId",c.getTimezoneId());
        row.put("status",c.getStatus());row.put("recoveredLate",c.getRecoveredLate());return row;
    }
    private static Map<String,Object> taskMap(DashboardRepository.TaskRow t){
        Map<String,Object> row=new LinkedHashMap<>();row.put("id",t.getId());row.put("title",t.getTitle());
        row.put("difficulty",t.getDifficulty());row.put("planStatus",t.getPlanStatus());row.put("workStatus",t.getWorkStatus());
        row.put("currentDeadlineAt",t.getCurrentDeadlineAt());row.put("assigneeUserId",t.getAssigneeUserId());row.put("originalAssigneeUserId",t.getOriginalAssigneeUserId());
        row.put("assigneeName",t.getAssigneeName());row.put("version",t.getVersion());
        row.put("hasHelp",t.getHasHelp());row.put("hasSupportPost",t.getHasSupportPost());
        row.put("submissionCheckpointId",t.getSubmissionCheckpointId());
        row.put("submissionCheckpointStatus",t.getSubmissionCheckpointStatus());row.put("submittedLate",t.getSubmittedLate());
        row.put("canReview",t.getCanReview());
        return row;
    }
    private static int priority(Map<String,Object> t) {
        if(Boolean.TRUE.equals(t.get("overdue")))return 0;
        if(Boolean.TRUE.equals(t.get("hasHelp")) || List.of("FIX_REQUIRED","UPDATE_REQUIRED").contains(t.get("workStatus")))return 1;
        if("SUBMITTED".equals(t.get("workStatus")))return 2;
        if("DONE".equals(t.get("workStatus")))return 4;
        return 3;
    }
}
