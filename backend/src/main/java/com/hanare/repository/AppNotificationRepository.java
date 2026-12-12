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
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppNotificationRepository extends JpaRepository<AppNotificationEntity,UUID> {
    interface NotificationRow {
        UUID getId();
        String getType();
        String getPayload();
        Instant getCreatedAt();
        Instant getReadAt();
    }

    @Query(value="SELECT id,type,payload_json::text AS payload,created_at AS \"createdAt\",read_at AS \"readAt\" FROM app_notification WHERE workspace_id=:workspaceId AND recipient_user_id=:actor ORDER BY created_at DESC,id DESC",nativeQuery=true)
    List<NotificationRow> listForRecipient(@Param("workspaceId") UUID workspaceId,@Param("actor") UUID actor);

    @Modifying
    @Query(value="UPDATE app_notification SET read_at=COALESCE(read_at,now()) WHERE id=:id AND workspace_id=:workspaceId AND recipient_user_id=:actor",nativeQuery=true)
    int markRead(@Param("workspaceId") UUID workspaceId,@Param("id") UUID id,@Param("actor") UUID actor);

    @Modifying
    @Query(value="INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(:id,:workspaceId,:recipient,:type,:dedupeKey,CAST(:payload AS jsonb)) ON CONFLICT(dedupe_key) DO NOTHING",nativeQuery=true)
    void insertEvent(@Param("id") UUID id,@Param("workspaceId") UUID workspaceId,@Param("recipient") UUID recipient,
        @Param("type") String type,@Param("dedupeKey") String dedupeKey,@Param("payload") String payload);
}
