package com.hanare;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WorkspaceRepository extends JpaRepository<WorkspaceEntity,UUID> {
    @Query(value="SELECT role FROM workspace_member WHERE workspace_id=:workspaceId AND user_id=:userId",nativeQuery=true)
    Optional<String> memberRole(@Param("workspaceId") UUID workspaceId,@Param("userId") UUID userId);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select w from WorkspaceEntity w where w.id=:id")
    Optional<WorkspaceEntity> lockById(@Param("id") UUID id);
}
