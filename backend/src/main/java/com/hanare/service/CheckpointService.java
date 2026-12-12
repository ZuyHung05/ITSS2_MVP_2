package com.hanare.service;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CheckpointService {
    private final WorkspaceRepository workspaces;
    private final CheckpointRepository checkpoints;
    private final Clock clock;

    @Autowired public CheckpointService(WorkspaceRepository workspaces,CheckpointRepository checkpoints) {
        this(workspaces,checkpoints,Clock.systemUTC());
    }
    CheckpointService(WorkspaceRepository workspaces,CheckpointRepository checkpoints,Clock clock) {
        this.workspaces=workspaces;this.checkpoints=checkpoints;this.clock=clock;
    }
    private static ResponseStatusException fail(HttpStatus status,String code){return new ResponseStatusException(status,code);}
    private UUID actor(Authentication auth){return (UUID)auth.getPrincipal();}
    private WorkspaceEntity workspace(UUID workspaceId,UUID userId,boolean requireLead,boolean lock){
        String role=workspaces.memberRole(workspaceId,userId).orElseThrow(()->fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND"));
        if(requireLead&&!"LEAD".equals(role))throw fail(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        return (lock?workspaces.lockById(workspaceId):workspaces.findById(workspaceId))
            .orElseThrow(()->fail(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND"));
    }
    private static Map<String,Object> view(CheckpointEntity checkpoint){
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("id",checkpoint.id());result.put("opensAt",Timestamp.from(checkpoint.opensAt()));
        result.put("closesAt",Timestamp.from(checkpoint.closesAt()));
        result.put("timezoneId",checkpoint.timezoneId());result.put("status",checkpoint.status());
        result.put("recoveredLate",checkpoint.recoveredLate());
        return result;
    }

    @Transactional
    public Map<String,Object> schedule(UUID workspaceId,CheckpointScheduleInput input,Authentication auth){
        WorkspaceEntity w=workspace(workspaceId,actor(auth),true,true);
        if(input==null||input.weekday()==null||input.weekday()<1||input.weekday()>7
            ||input.localTime()==null||input.timezoneId()==null)throw fail(HttpStatus.BAD_REQUEST,"INVALID_SCHEDULE");
        final ZoneId zone;final LocalTime time;
        try{zone=ZoneId.of(input.timezoneId());time=LocalTime.parse(input.localTime());}
        catch(RuntimeException ex){throw fail(HttpStatus.BAD_REQUEST,"INVALID_SCHEDULE");}
        if(w.checkpointWeekday()!=null){
            boolean same=w.checkpointWeekday().intValue()==input.weekday().intValue()&&w.checkpointLocalTime().equals(time)
                &&w.timezoneId().equals(zone.getId());
            if(!same)throw fail(HttpStatus.CONFLICT,"SCHEDULE_CHANGE_NOT_SUPPORTED");
            return currentUnlocked(workspaceId,zone,input.weekday(),time);
        }
        w.configureCheckpoint(zone.getId(),input.weekday(),time);
        workspaces.saveAndFlush(w);
        return currentUnlocked(workspaceId,zone,input.weekday(),time);
    }

    @Transactional
    public Map<String,Object> current(UUID workspaceId,Authentication auth){
        WorkspaceEntity w=workspace(workspaceId,actor(auth),false,true);
        if(w.checkpointWeekday()==null)throw fail(HttpStatus.CONFLICT,"CHECKPOINT_NOT_CONFIGURED");
        return currentUnlocked(workspaceId,ZoneId.of(w.timezoneId()),w.checkpointWeekday(),w.checkpointLocalTime());
    }

    public List<Map<String,Object>> list(UUID workspaceId,Authentication auth){
        workspace(workspaceId,actor(auth),false,false);
        return checkpoints.allForWorkspace(workspaceId).stream().map(CheckpointService::view).toList();
    }
    public Map<String,Object> get(UUID workspaceId,UUID checkpointId,Authentication auth){
        workspace(workspaceId,actor(auth),false,false);
        return view(checkpoints.inWorkspace(workspaceId,checkpointId)
            .orElseThrow(()->fail(HttpStatus.NOT_FOUND,"CHECKPOINT_NOT_FOUND")));
    }

    public Map<String,Object> currentUnlocked(UUID workspaceId,ZoneId zone,int weekday,LocalTime time){
        return currentUnlocked(workspaceId,zone,weekday,time,clock.instant());
    }
    public Map<String,Object> currentUnlocked(UUID workspaceId,ZoneId zone,int weekday,LocalTime time,Instant now){
        var existing=checkpoints.currentAt(workspaceId,now);
        if(existing.isPresent())return view(existing.get());
        LocalDate localDate=now.atZone(zone).toLocalDate();
        int days=(weekday-localDate.getDayOfWeek().getValue()+7)%7;
        ZonedDateTime close=localDate.plusDays(days).atTime(time).atZone(zone);
        if(!close.toInstant().isAfter(now))close=close.plusWeeks(1);
        ZonedDateTime open=close.minusWeeks(1);
        checkpoints.insertIfAbsent(UUID.randomUUID(),workspaceId,open.toInstant(),close.toInstant(),zone.getId());
        return view(checkpoints.byClose(workspaceId,close.toInstant())
            .orElseThrow(()->new IllegalStateException(CheckpointServiceSql.Q1)));
    }
}
