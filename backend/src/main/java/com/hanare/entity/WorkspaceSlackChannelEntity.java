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
@Table(name="workspace_slack_channel")
public class WorkspaceSlackChannelEntity {
    @Id
    @Column(name="workspace_id")
    private UUID workspaceId;
    @Column(name="destination_key",nullable=false)
    private String destinationKey;
    @Column(name="enabled",nullable=false)
    private boolean enabled;

    protected WorkspaceSlackChannelEntity() {}
    public WorkspaceSlackChannelEntity(UUID workspaceId,String destinationKey,boolean enabled) {
        this.workspaceId=workspaceId;this.destinationKey=destinationKey;this.enabled=enabled;
    }
    public String destinationKey(){return destinationKey;}
    public boolean enabled(){return enabled;}
    public void configure(String destinationKey,boolean enabled){this.destinationKey=destinationKey;this.enabled=enabled;}
}
