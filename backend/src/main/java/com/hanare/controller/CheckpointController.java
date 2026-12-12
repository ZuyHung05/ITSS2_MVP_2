package com.hanare.controller;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import org.springframework.http.ResponseEntity;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class CheckpointController {
    private final CheckpointService service;
    public CheckpointController(CheckpointService service) { this.service=service; }

    public Map<String,Object> schedule(@PathVariable UUID workspaceId,@RequestBody CheckpointScheduleInput input,Authentication auth) {
        return service.schedule(workspaceId,input,auth);
    }

    public Map<String,Object> current(@PathVariable UUID workspaceId,Authentication auth) {
        return service.current(workspaceId,auth);
    }

    public List<Map<String,Object>> list(@PathVariable UUID workspaceId,Authentication auth) {
        return service.list(workspaceId,auth);
    }

    public Map<String,Object> get(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) {
        return service.get(workspaceId,checkpointId,auth);
    }

    public Map<String,Object> currentUnlocked(UUID workspaceId,ZoneId zone,int weekday,LocalTime time,Instant now) {
        return service.currentUnlocked(workspaceId,zone,weekday,time,now);
    }



    @PutMapping("/checkpoint-schedule")
    public ResponseEntity<Map<String,Object>> scheduleEndpoint(@PathVariable UUID workspaceId,@RequestBody CheckpointScheduleInput input,Authentication auth) { return ResponseEntity.ok(schedule(workspaceId,input,auth)); }

    @GetMapping("/checkpoints/current")
    public ResponseEntity<Map<String,Object>> currentEndpoint(@PathVariable UUID workspaceId,Authentication auth) { return ResponseEntity.ok(current(workspaceId,auth)); }

    @GetMapping("/checkpoints")
    public ResponseEntity<List<Map<String,Object>>> listEndpoint(@PathVariable UUID workspaceId,Authentication auth) { return ResponseEntity.ok(list(workspaceId,auth)); }

    @GetMapping("/checkpoints/{checkpointId}")
    public ResponseEntity<Map<String,Object>> getEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) { return ResponseEntity.ok(get(workspaceId,checkpointId,auth)); }
}
