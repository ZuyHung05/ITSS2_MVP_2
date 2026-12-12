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


import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HelpRequestRepository extends JpaRepository<HelpRequestEntity,UUID> {
    boolean existsByTaskIdAndRequesterIdAndStatus(UUID taskId,UUID requesterId,String status);
    List<HelpRequestEntity> findByTaskIdOrderByCreatedAtDescIdDesc(UUID taskId);
    List<HelpRequestEntity> findByTaskIdAndRequesterIdOrderByCreatedAtDescIdDesc(UUID taskId,UUID requesterId);

    interface OwnHelpRow {
        UUID getId();UUID getTaskId();String getTaskTitle();UUID getRequesterId();
        String getPrivateReason();String getRequestedSupport();String getStatus();
    }
    @Query(value="SELECT h.id,h.task_id AS \"taskId\",t.title AS \"taskTitle\",h.requester_id AS \"requesterId\",h.private_reason AS \"privateReason\",h.requested_support AS \"requestedSupport\",h.status FROM help_request h JOIN task t ON t.id=h.task_id WHERE t.workspace_id=:workspaceId AND (:requester IS NULL OR h.requester_id=:requester) ORDER BY h.created_at DESC,h.id DESC",nativeQuery=true)
    List<OwnHelpRow> own(@Param("workspaceId") UUID workspaceId,@Param("requester") UUID requester);

    @Modifying
    @Query(value="UPDATE help_request h SET status='RESOLVED',resolved_at=now(),resolved_by=:actor FROM task t WHERE h.id=:id AND h.task_id=t.id AND t.workspace_id=:workspaceId AND h.status='OPEN'",nativeQuery=true)
    int resolve(@Param("workspaceId") UUID workspaceId,@Param("id") UUID id,@Param("actor") UUID actor);
}
