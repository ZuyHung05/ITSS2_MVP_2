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


import java.time.OffsetDateTime;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;

public interface CheckpointRepository extends JpaRepository<CheckpointEntity,UUID> {
    @Query("select c from CheckpointEntity c where c.workspaceId=:workspaceId order by c.closesAt desc,c.id desc")
    List<CheckpointEntity> allForWorkspace(@Param("workspaceId") UUID workspaceId);
    @Query("select c from CheckpointEntity c where c.workspaceId=:workspaceId and c.id=:id")
    Optional<CheckpointEntity> inWorkspace(@Param("workspaceId") UUID workspaceId,@Param("id") UUID id);
    @Query(value="SELECT * FROM checkpoint WHERE workspace_id=:workspaceId AND opens_at<=:now AND closes_at>:now ORDER BY closes_at LIMIT 1",nativeQuery=true)
    Optional<CheckpointEntity> currentAt(@Param("workspaceId") UUID workspaceId,@Param("now") Instant now);
    @Query(value="SELECT * FROM checkpoint WHERE workspace_id=:workspaceId AND closes_at=:closesAt",nativeQuery=true)
    Optional<CheckpointEntity> byClose(@Param("workspaceId") UUID workspaceId,@Param("closesAt") Instant closesAt);
    @Modifying
    @Query(value="INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES(:id,:workspaceId,:opensAt,:closesAt,:timezoneId,'OPEN') ON CONFLICT (workspace_id,closes_at) DO NOTHING",nativeQuery=true)
    void insertIfAbsent(@Param("id") UUID id,@Param("workspaceId") UUID workspaceId,@Param("opensAt") Instant opensAt,
        @Param("closesAt") Instant closesAt,@Param("timezoneId") String timezoneId);
    @Query(value="SELECT status FROM checkpoint WHERE workspace_id=:workspaceId AND opens_at<:deadline AND closes_at>=:deadline ORDER BY closes_at LIMIT 1",nativeQuery=true)
    Optional<String> statusForDeadline(@Param("workspaceId") UUID workspaceId,@Param("deadline") OffsetDateTime deadline);
}
