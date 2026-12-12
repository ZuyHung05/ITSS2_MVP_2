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


import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;
import java.time.Instant;
import jakarta.persistence.Column;

@Entity
@Table(name="checkpoint")
public class CheckpointEntity {
    @Id
    private UUID id;
    @Column(name="workspace_id",nullable=false) private UUID workspaceId;
    @Column(name="opens_at") private Instant opensAt;
    @Column(name="closes_at",nullable=false) private Instant closesAt;
    @Column(name="timezone_id") private String timezoneId;
    @Column(name="status",nullable=false) private String status;
    @Column(name="recovered_late",nullable=false) private boolean recoveredLate;
    protected CheckpointEntity() {}
    public UUID id(){return id;}
    public Instant opensAt(){return opensAt;}
    public Instant closesAt(){return closesAt;}
    public String timezoneId(){return timezoneId;}
    public String status(){return status;}
    public boolean recoveredLate(){return recoveredLate;}
}
