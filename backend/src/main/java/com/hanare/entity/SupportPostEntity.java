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
import java.util.UUID;

@Entity
@Table(name="support_post")
public class SupportPostEntity {
    @Id
    private UUID id;
    @Column(name="task_id",nullable=false)
    private UUID taskId;
    @Column(name="workspace_id",nullable=false)
    private UUID workspaceId;
    @Column(name="posted_by",nullable=false)
    private UUID postedBy;
    @Column(name="public_description",nullable=false)
    private String publicDescription;
    @Column(name="status",nullable=false)
    private String status;

    protected SupportPostEntity() {}

    public SupportPostEntity(UUID id,UUID taskId,UUID workspaceId,UUID postedBy,String publicDescription) {
        this.id=id;
        this.taskId=taskId;
        this.workspaceId=workspaceId;
        this.postedBy=postedBy;
        this.publicDescription=publicDescription;
        this.status="OPEN";
    }
}
