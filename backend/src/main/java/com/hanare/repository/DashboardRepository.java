package com.hanare.repository;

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
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DashboardRepository extends JpaRepository<TaskEntity,UUID> {
    interface CheckpointRow {
        UUID getId(); Instant getOpensAt(); Instant getClosesAt();String getTimezoneId();
        String getStatus();Boolean getRecoveredLate();
    }
    interface TaskRow {
        UUID getId();String getTitle();String getDifficulty();String getPlanStatus();String getWorkStatus();
        Instant getCurrentDeadlineAt();UUID getAssigneeUserId();UUID getOriginalAssigneeUserId();String getAssigneeName();Long getVersion();
        Boolean getHasHelp();Boolean getHasSupportPost();UUID getSubmissionCheckpointId();
        String getSubmissionCheckpointStatus();Boolean getSubmittedLate();
    }
    interface MemberRow {UUID getId();String getName();}
    interface ReviewRow {
        UUID getTaskId();String getTitle();Long getVersion();UUID getSubmissionId();
        UUID getCheckpointId();Instant getSubmittedAt();Instant getDeadlineAtSubmission();String getAssigneeName();
    }
    @Query(value="SELECT id,opens_at AS \"opensAt\",closes_at AS \"closesAt\",timezone_id AS \"timezoneId\",status,recovered_late AS \"recoveredLate\" FROM checkpoint WHERE workspace_id=:workspaceId AND id=:checkpointId",nativeQuery=true)
    Optional<CheckpointRow> checkpoint(@Param("workspaceId") UUID workspaceId,@Param("checkpointId") UUID checkpointId);
    @Query(value="SELECT id,opens_at AS \"opensAt\",closes_at AS \"closesAt\",timezone_id AS \"timezoneId\",status,recovered_late AS \"recoveredLate\" FROM checkpoint WHERE workspace_id=:workspaceId ORDER BY CASE WHEN status='OPEN' THEN 0 ELSE 1 END,closes_at DESC LIMIT 1",nativeQuery=true)
    Optional<CheckpointRow> latestCheckpoint(@Param("workspaceId") UUID workspaceId);
    @Query(value="""
        SELECT t.id,t.title,t.difficulty,t.plan_status AS "planStatus",t.work_status AS "workStatus",
          t.current_deadline_at AS "currentDeadlineAt",t.current_assignee_user_id AS "assigneeUserId",t.original_assignee_user_id AS "originalAssigneeUserId",
          u.display_name AS "assigneeName",t.version,
          EXISTS(SELECT 1 FROM help_request h WHERE h.task_id=t.id AND h.status='OPEN') AS "hasHelp",
          EXISTS(SELECT 1 FROM support_post p WHERE p.task_id=t.id) AS "hasSupportPost",
          (SELECT s.checkpoint_id FROM task_submission s WHERE s.task_id=t.id ORDER BY s.submitted_at DESC,s.id DESC LIMIT 1) AS "submissionCheckpointId",
          (SELECT c.status FROM task_submission s JOIN checkpoint c ON c.id=s.checkpoint_id WHERE s.task_id=t.id ORDER BY s.submitted_at DESC,s.id DESC LIMIT 1) AS "submissionCheckpointStatus",
          (SELECT s.submitted_at > s.deadline_at_submission FROM task_submission s WHERE s.task_id=t.id ORDER BY s.submitted_at DESC,s.id DESC LIMIT 1) AS "submittedLate"
        FROM task t JOIN users u ON u.id=t.current_assignee_user_id WHERE t.workspace_id=:workspaceId
        """,nativeQuery=true)
    List<TaskRow> tasks(@Param("workspaceId") UUID workspaceId);
    @Query(value="SELECT wm.user_id AS id,u.display_name AS name FROM workspace_member wm JOIN users u ON u.id=wm.user_id WHERE wm.workspace_id=:workspaceId AND wm.role='MEMBER' ORDER BY u.display_name,wm.user_id",nativeQuery=true)
    List<MemberRow> members(@Param("workspaceId") UUID workspaceId);
    @Query(value="SELECT count(*) FROM checkpoint_report WHERE checkpoint_id=:checkpointId AND user_id=:memberId AND status='MISSING'",nativeQuery=true)
    long missingForMember(@Param("checkpointId") UUID checkpointId,@Param("memberId") UUID memberId);
    @Query(value="SELECT count(*) FROM checkpoint_report r JOIN workspace_member wm ON wm.user_id=r.user_id AND wm.workspace_id=:workspaceId AND wm.role='MEMBER' WHERE r.checkpoint_id=:checkpointId AND r.status='MISSING'",nativeQuery=true)
    long missingForWorkspace(@Param("workspaceId") UUID workspaceId,@Param("checkpointId") UUID checkpointId);
    @Query(value="""
        SELECT t.id AS "taskId",t.title,t.version,s.id AS "submissionId",s.checkpoint_id AS "checkpointId",
          s.submitted_at AS "submittedAt",s.deadline_at_submission AS "deadlineAtSubmission",u.display_name AS "assigneeName"
        FROM task t JOIN LATERAL (SELECT x.* FROM task_submission x WHERE x.task_id=t.id ORDER BY x.submitted_at DESC,x.id DESC LIMIT 1) s ON true
        JOIN checkpoint c ON c.id=s.checkpoint_id JOIN users u ON u.id=t.current_assignee_user_id
        WHERE t.workspace_id=:workspaceId AND t.plan_status='APPROVED' AND t.work_status='SUBMITTED' AND c.status='CLOSED'
        ORDER BY c.closes_at,s.submitted_at,t.id
        """,nativeQuery=true)
    List<ReviewRow> reviewQueue(@Param("workspaceId") UUID workspaceId);
}
