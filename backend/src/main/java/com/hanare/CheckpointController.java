package com.hanare;

import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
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
    public record ScheduleInput(Integer weekday,String localTime,String timezoneId) {}

    @PutMapping("/checkpoint-schedule")
    public Map<String,Object> schedule(@PathVariable UUID workspaceId,@RequestBody ScheduleInput input,Authentication auth) {
        return service.schedule(workspaceId,input,auth);
    }

    @GetMapping("/checkpoints/current")
    public Map<String,Object> current(@PathVariable UUID workspaceId,Authentication auth) {
        return service.current(workspaceId,auth);
    }

    @GetMapping("/checkpoints")
    public List<Map<String,Object>> list(@PathVariable UUID workspaceId,Authentication auth) {
        return service.list(workspaceId,auth);
    }

    @GetMapping("/checkpoints/{checkpointId}")
    public Map<String,Object> get(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) {
        return service.get(workspaceId,checkpointId,auth);
    }

    Map<String,Object> currentUnlocked(UUID workspaceId,ZoneId zone,int weekday,LocalTime time,Instant now) {
        return service.currentUnlocked(workspaceId,zone,weekday,time,now);
    }
}
