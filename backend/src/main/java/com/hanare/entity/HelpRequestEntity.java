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
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name="help_request")
public class HelpRequestEntity {
    @Id private UUID id;
    @Column(name="task_id",nullable=false) private UUID taskId;
    @Column(name="requester_id",nullable=false) private UUID requesterId;
    @Column(name="private_reason",nullable=false) private String privateReason;
    @Column(name="requested_support") private String requestedSupport;
    @Column(name="status",nullable=false) private String status;
    @Column(name="created_at",insertable=false,updatable=false) private OffsetDateTime createdAt;
    protected HelpRequestEntity() {}
    public HelpRequestEntity(UUID id,UUID taskId,UUID requesterId,String privateReason,String requestedSupport){
        this.id=id;this.taskId=taskId;this.requesterId=requesterId;
        this.privateReason=privateReason;this.requestedSupport=requestedSupport;this.status="OPEN";
    }
    public UUID id(){return id;}
    public UUID taskId(){return taskId;}
    public UUID requesterId(){return requesterId;}
    public String privateReason(){return privateReason;}
    public String requestedSupport(){return requestedSupport;}
    public String status(){return status;}
    public OffsetDateTime createdAt(){return createdAt;}
}
