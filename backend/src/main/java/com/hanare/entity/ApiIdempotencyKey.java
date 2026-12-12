package com.hanare.entity;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class ApiIdempotencyKey implements Serializable {
    @Column(name="workspace_id") private UUID workspaceId;
    @Column(name="actor_id") private UUID actorId;
    @Column(name="operation") private String operation;
    @Column(name="request_key") private String requestKey;
    protected ApiIdempotencyKey() {}
    @Override public boolean equals(Object other) {
        if(this==other)return true;
        if(!(other instanceof ApiIdempotencyKey key))return false;
        return Objects.equals(workspaceId,key.workspaceId)&&Objects.equals(actorId,key.actorId)
            &&Objects.equals(operation,key.operation)&&Objects.equals(requestKey,key.requestKey);
    }
    @Override public int hashCode(){return Objects.hash(workspaceId,actorId,operation,requestKey);}
}
