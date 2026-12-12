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
@Table(name="task_deadline_event")
public class TaskDeadlineEventEntity {
    @Id private UUID id;
    @Column(name="task_id",nullable=false) private UUID taskId;
    @Column(name="old_deadline_at",nullable=false) private OffsetDateTime oldDeadlineAt;
    @Column(name="new_deadline_at",nullable=false) private OffsetDateTime newDeadlineAt;
    @Column(name="kind",nullable=false) private String kind;
    @Column(name="actor_id",nullable=false) private UUID actorId;
    @Column(name="note") private String note;
    @Column(name="created_at",insertable=false,updatable=false) private OffsetDateTime createdAt;

    protected TaskDeadlineEventEntity() {}
    public TaskDeadlineEventEntity(UUID id,UUID taskId,OffsetDateTime oldDeadlineAt,OffsetDateTime newDeadlineAt,UUID actorId,String note){
        this.id=id;this.taskId=taskId;this.oldDeadlineAt=oldDeadlineAt;this.newDeadlineAt=newDeadlineAt;
        this.kind="FOLLOW_UP";this.actorId=actorId;this.note=note;
    }
    public UUID id(){return id;}
    public String kind(){return kind;}
    public OffsetDateTime oldDeadlineAt(){return oldDeadlineAt;}
    public OffsetDateTime newDeadlineAt(){return newDeadlineAt;}
    public String note(){return note;}
    public OffsetDateTime createdAt(){return createdAt;}
}
