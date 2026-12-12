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
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name="task")
public class TaskEntity {
    @Id
    private UUID id;
    @Column(name="workspace_id",nullable=false)
    private UUID workspaceId;
    @Column(name="plan_status",nullable=false)
    private String planStatus;
    @Column(name="work_status",nullable=false)
    private String workStatus;
    @Column(name="version",nullable=false)
    private long version;
    @Column(name="current_deadline_at",nullable=false)
    private OffsetDateTime currentDeadlineAt;
    @ManyToOne(fetch=FetchType.LAZY,optional=false)
    @JoinColumn(name="current_assignee_user_id")
    private UserEntity currentAssignee;

    protected TaskEntity() {}
    public String planStatus(){return planStatus;}
    public String workStatus(){return workStatus;}
    public long version(){return version;}
    public OffsetDateTime currentDeadlineAt(){return currentDeadlineAt;}
    public UUID currentAssigneeId(){return currentAssignee.id();}
}
