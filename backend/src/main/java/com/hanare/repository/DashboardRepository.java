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
    String CAN_REVIEW = """
        t.plan_status='APPROVED' AND t.work_status='SUBMITTED' AND s.id IS NOT NULL
        AND s.submitted_by=t.current_assignee_user_id AND w.tl_user_id<>s.submitted_by
        AND w.tl_user_id<>t.original_assignee_user_id
        AND NOT EXISTS(SELECT 1 FROM task_review r WHERE r.submission_id=s.id)
        AND c.workspace_id=t.workspace_id
        AND (c.status='CLOSED' OR (t.workspace_id='26000000-0000-4000-8000-000000000001'::uuid
          AND c.status='OPEN' AND c.opens_at<=now() AND c.closes_at>now()))
        """;
    interface CheckpointRow {
        UUID getId(); Instant getOpensAt(); Instant getClosesAt();String getTimezoneId();
        String getStatus();Boolean getRecoveredLate();
    }
    interface TaskRow {
        UUID getId();String getTitle();String getDifficulty();String getPlanStatus();String getWorkStatus();
        Instant getCurrentDeadlineAt();UUID getAssigneeUserId();UUID getOriginalAssigneeUserId();String getAssigneeName();Long getVersion();
        Boolean getHasHelp();Boolean getHasSupportPost();UUID getSubmissionCheckpointId();
        String getSubmissionCheckpointStatus();Boolean getSubmittedLate();Boolean getCanReview();
    }
    interface MemberRow {
        UUID getId(); String getName(); boolean getMissingReport(); int getMissedCheckpoints();
    }
    interface DemoStateRow {UUID getRunId();Integer getTotalWeeks();}
    interface ReviewRow {
        UUID getTaskId();String getTitle();Long getVersion();UUID getSubmissionId();
        UUID getCheckpointId();Instant getSubmittedAt();Instant getDeadlineAtSubmission();String getAssigneeName();
    }
    @Query(value="SELECT id,opens_at AS \"opensAt\",closes_at AS \"closesAt\",timezone_id AS \"timezoneId\",status,recovered_late AS \"recoveredLate\" FROM checkpoint WHERE workspace_id=:workspaceId AND id=:checkpointId",nativeQuery=true)
    Optional<CheckpointRow> checkpoint(@Param("workspaceId") UUID workspaceId,@Param("checkpointId") UUID checkpointId);
    @Query(value="SELECT id,opens_at AS \"opensAt\",closes_at AS \"closesAt\",timezone_id AS \"timezoneId\",status,recovered_late AS \"recoveredLate\" FROM checkpoint WHERE workspace_id=:workspaceId AND opens_at<=now() ORDER BY CASE WHEN status='OPEN' AND closes_at>now() THEN 0 ELSE 1 END,closes_at DESC LIMIT 1",nativeQuery=true)
    Optional<CheckpointRow> latestCheckpoint(@Param("workspaceId") UUID workspaceId);
    @Query(value="""
        SELECT t.id,t.title,t.difficulty,t.plan_status AS "planStatus",t.work_status AS "workStatus",
          t.current_deadline_at AS "currentDeadlineAt",t.current_assignee_user_id AS "assigneeUserId",t.original_assignee_user_id AS "originalAssigneeUserId",
          u.display_name AS "assigneeName",t.version,
          EXISTS(SELECT 1 FROM help_request h WHERE h.task_id=t.id AND h.status='OPEN') AS "hasHelp",
          EXISTS(SELECT 1 FROM support_post p WHERE p.task_id=t.id) AS "hasSupportPost",
          s.checkpoint_id AS "submissionCheckpointId",c.status AS "submissionCheckpointStatus",
          s.submitted_at > s.deadline_at_submission AS "submittedLate", (
        """ + CAN_REVIEW + """
          ) AS "canReview"
        FROM task t JOIN users u ON u.id=t.current_assignee_user_id JOIN workspace w ON w.id=t.workspace_id
        LEFT JOIN LATERAL (SELECT x.* FROM task_submission x WHERE x.task_id=t.id ORDER BY x.submitted_at DESC,x.id DESC LIMIT 1) s ON true
        LEFT JOIN checkpoint c ON c.id=s.checkpoint_id WHERE t.workspace_id=:workspaceId
        """,nativeQuery=true)
    List<TaskRow> tasks(@Param("workspaceId") UUID workspaceId);
    // Rank closed periods once per workspace. A gap in the reports breaks a missing streak.
    @Query(value="""
        WITH periods AS (
            SELECT id, row_number() OVER (ORDER BY closes_at DESC) AS position
            FROM checkpoint
            WHERE workspace_id=:workspaceId AND status='CLOSED' AND closes_at<=:through
        ), missed AS (
            SELECT r.user_id, p.position,
                   row_number() OVER (PARTITION BY r.user_id ORDER BY p.position) AS missing_position
            FROM periods p JOIN checkpoint_report r ON r.checkpoint_id=p.id
            WHERE r.status='MISSING'
        )
        SELECT wm.user_id AS id,u.display_name AS name,
               EXISTS (SELECT 1 FROM checkpoint_report r
                       WHERE r.checkpoint_id=:checkpointId AND r.user_id=wm.user_id AND r.status='MISSING') AS "missingReport",
               (SELECT count(*) FROM missed m WHERE m.user_id=wm.user_id AND m.position=m.missing_position) AS "missedCheckpoints"
        FROM workspace_member wm JOIN users u ON u.id=wm.user_id
        WHERE wm.workspace_id=:workspaceId ORDER BY wm.role,wm.user_id
        """,nativeQuery=true)
    List<MemberRow> allMembers(@Param("workspaceId") UUID workspaceId,
                               @Param("checkpointId") UUID checkpointId, @Param("through") Instant through);
    @Query(value="SELECT run_id AS \"runId\",total_weeks AS \"totalWeeks\" FROM week6_demo_state WHERE workspace_id=:workspaceId",nativeQuery=true)
    Optional<DemoStateRow> demoState(@Param("workspaceId") UUID workspaceId);
    @Query(value="SELECT count(*) FROM checkpoint WHERE workspace_id=:workspaceId AND closes_at<=:closeAt",nativeQuery=true)
    long weekNumber(@Param("workspaceId") UUID workspaceId,@Param("closeAt") Instant closeAt);
    @Query(value="SELECT count(*) FROM checkpoint_report r JOIN workspace_member wm ON wm.user_id=r.user_id AND wm.workspace_id=:workspaceId AND wm.role='MEMBER' WHERE r.checkpoint_id=:checkpointId AND r.status='MISSING'",nativeQuery=true)
    long missingForWorkspace(@Param("workspaceId") UUID workspaceId,@Param("checkpointId") UUID checkpointId);
    @Query(value="""
        SELECT t.id AS "taskId",t.title,t.version,s.id AS "submissionId",s.checkpoint_id AS "checkpointId",
          s.submitted_at AS "submittedAt",s.deadline_at_submission AS "deadlineAtSubmission",u.display_name AS "assigneeName"
        FROM task t JOIN LATERAL (SELECT x.* FROM task_submission x WHERE x.task_id=t.id ORDER BY x.submitted_at DESC,x.id DESC LIMIT 1) s ON true
        JOIN checkpoint c ON c.id=s.checkpoint_id JOIN users u ON u.id=t.current_assignee_user_id JOIN workspace w ON w.id=t.workspace_id
        WHERE t.workspace_id=:workspaceId AND (
        """ + CAN_REVIEW + """
        )
        ORDER BY c.closes_at,s.submitted_at,t.id
        """,nativeQuery=true)
    List<ReviewRow> reviewQueue(@Param("workspaceId") UUID workspaceId);
}
