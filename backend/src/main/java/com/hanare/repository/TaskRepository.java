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


import java.util.UUID;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;

public interface TaskRepository extends JpaRepository<TaskEntity,UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from TaskEntity t where t.id=:id and t.workspaceId=:workspaceId")
    Optional<TaskEntity> lockInWorkspace(@Param("id") UUID id,@Param("workspaceId") UUID workspaceId);
    @Modifying
    @Query(value="UPDATE task SET current_deadline_at=:deadline,version=version+1 WHERE id=:id",nativeQuery=true)
    int setFollowUpDeadline(@Param("id") UUID id,@Param("deadline") java.time.OffsetDateTime deadline);
    boolean existsByIdAndWorkspaceId(UUID id,UUID workspaceId);
    boolean existsByIdAndWorkspaceIdAndCurrentAssignee_Id(UUID id,UUID workspaceId,UUID userId);
    long countByWorkspaceIdAndPlanStatus(UUID workspaceId,String planStatus);
    long countByWorkspaceIdAndPlanStatusAndWorkStatus(UUID workspaceId,String planStatus,String workStatus);
}
