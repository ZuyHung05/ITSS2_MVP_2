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
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;
import java.time.LocalTime;
import jakarta.persistence.Column;

@Entity
@Table(name="workspace")
public class WorkspaceEntity {
    @Id
    private UUID id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false)
    @JoinColumn(name="tl_user_id")
    private UserEntity lead;
    @Column(name="timezone_id",nullable=false)
    private String timezoneId;
    @Column(name="checkpoint_weekday")
    private Short checkpointWeekday;
    @Column(name="checkpoint_local_time")
    private LocalTime checkpointLocalTime;
    protected WorkspaceEntity() {}
    public UUID leadId(){return lead.id();}
    public String timezoneId(){return timezoneId;}
    public Short checkpointWeekday(){return checkpointWeekday;}
    public LocalTime checkpointLocalTime(){return checkpointLocalTime;}
    public void configureCheckpoint(String zone,int weekday,LocalTime time){
        this.timezoneId=zone;this.checkpointWeekday=(short)weekday;this.checkpointLocalTime=time;
    }
}
