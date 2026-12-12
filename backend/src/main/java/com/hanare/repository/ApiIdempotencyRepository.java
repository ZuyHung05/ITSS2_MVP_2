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


import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ApiIdempotencyRepository extends JpaRepository<ApiIdempotencyEntity,ApiIdempotencyKey> {
    interface SavedResponse {
        String getRequestHash();
        String getResponse();
    }
    @Query(value="SELECT request_hash AS \"requestHash\",response_json::text AS response FROM api_idempotency WHERE workspace_id=:workspaceId AND actor_id=:actor AND operation=:operation AND request_key=:requestKey",nativeQuery=true)
    Optional<SavedResponse> findSaved(@Param("workspaceId") UUID workspaceId,@Param("actor") UUID actor,
        @Param("operation") String operation,@Param("requestKey") String requestKey);

    @Modifying
    @Query(value="INSERT INTO api_idempotency(workspace_id,actor_id,operation,request_key,request_hash,response_status,response_json) VALUES(:workspaceId,:actor,:operation,:requestKey,:requestHash,:status,CAST(:response AS jsonb))",nativeQuery=true)
    void storeResponse(@Param("workspaceId") UUID workspaceId,@Param("actor") UUID actor,
        @Param("operation") String operation,@Param("requestKey") String requestKey,
        @Param("requestHash") String requestHash,@Param("status") int status,@Param("response") String response);
}
