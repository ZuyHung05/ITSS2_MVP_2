package com.hanare.controller;

import com.hanare.repository.NotificationLogRepository;
import com.hanare.repository.Phase2JpaRepository;
import com.hanare.service.DeadlineNotificationService;
import com.hanare.service.SlackNotificationDelivery;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/notifications")
public class WorkspaceSlackNotificationController {
    private final Phase2JpaRepository db;
    private final NotificationLogRepository logs;
    private final SlackNotificationDelivery delivery;
    private final DeadlineNotificationService deadlines;
    public WorkspaceSlackNotificationController(Phase2JpaRepository db,NotificationLogRepository logs,
        SlackNotificationDelivery delivery,DeadlineNotificationService deadlines) {
        this.db=db;this.logs=logs;this.delivery=delivery;this.deadlines=deadlines;
    }
    private UUID lead(UUID workspace,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();
        var roles=db.queryForList("SELECT role FROM workspace_member WHERE workspace_id=? AND user_id=?",String.class,workspace,actor);
        if(roles.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"LEAD".equals(roles.get(0))) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
        return actor;
    }
    @GetMapping("/settings")
    public Map<String,Object> settings(@PathVariable UUID workspaceId,Authentication auth) {
        lead(workspaceId,auth);
        var workspace=db.queryForMap("SELECT slack_enabled AS \"slackEnabled\",slack_channel_id AS \"slackChannelId\" FROM workspace WHERE id=?",workspaceId);
        Map<String,Object> result=new java.util.LinkedHashMap<>(workspace);
        result.put("members",db.queryForList("""
          SELECT wm.user_id AS "userId",u.display_name AS "displayName",wm.slack_user_id AS "slackUserId"
          FROM workspace_member wm JOIN users u ON u.id=wm.user_id WHERE wm.workspace_id=? ORDER BY wm.role,u.display_name
          """,workspaceId));
        result.put("recentLogs",logs.recent(workspaceId));
        result.put("demoWorkspace","Hanare Demo - Slack Alert".equals(db.queryForObject("SELECT name FROM workspace WHERE id=?",String.class,workspaceId)));
        return result;
    }
    public record MemberInput(UUID userId,String slackUserId) {}
    public record SettingsInput(Boolean slackEnabled,String slackChannelId,List<MemberInput> members) {}
    @PutMapping("/settings")
    @Transactional
    public Map<String,Object> update(@PathVariable UUID workspaceId,@RequestBody SettingsInput input,Authentication auth) {
        lead(workspaceId,auth);
        if(input==null||input.slackEnabled()==null||input.members()==null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_SETTINGS");
        String channel=clean(input.slackChannelId(),"[CG][A-Z0-9]{8,63}");
        db.update("UPDATE workspace SET slack_enabled=?,slack_channel_id=? WHERE id=?",input.slackEnabled(),channel,workspaceId);
        var seen=new java.util.HashSet<UUID>();
        for(var member:input.members()) {
            if(member==null||member.userId()==null||!seen.add(member.userId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_MEMBER");
            String id=clean(member.slackUserId(),"[UW][A-Z0-9]{8,63}");
            if(db.update("UPDATE workspace_member SET slack_user_id=? WHERE workspace_id=? AND user_id=?",id,workspaceId,member.userId())!=1)
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_MEMBER");
        }
        return settings(workspaceId,auth);
    }
    private static String clean(String value,String pattern) {
        if(value==null||value.isBlank()) return null;
        String result=value.trim();
        if(!result.matches(pattern)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_SLACK_ID");
        return result;
    }
    @PostMapping("/test")
    public Map<String,Object> test(@PathVariable UUID workspaceId,Authentication auth) {
        UUID actor=lead(workspaceId,auth);
        var row=db.queryForMap("SELECT slack_enabled,slack_channel_id FROM workspace WHERE id=?",workspaceId);
        String channel=Boolean.TRUE.equals(row.get("slack_enabled"))?(String)row.get("slack_channel_id"):null;
        String identity=UUID.randomUUID().toString();
        String status=delivery.send(workspaceId,null,"TEST",identity,channel,
            "Hanare: kết nối thông báo Slack hoạt động.","TEST",false,UUID.randomUUID(),actor);
        var errors=db.queryForList("SELECT error_message FROM notification_logs WHERE workspace_id=? AND dedup_key=?",
            String.class,workspaceId,"TEST:"+identity+":"+String.valueOf(channel));
        return Map.of("status",status,"targetChannel",channel==null?"":channel,
            "errorCode",errors.isEmpty()||errors.get(0)==null?"":errors.get(0));
    }
    public record ScanInput(Boolean forceResend) {}
    @PostMapping("/check-deadlines")
    public Map<String,Object> scan(@PathVariable UUID workspaceId,@RequestBody(required=false) ScanInput input,Authentication auth) {
        UUID actor=lead(workspaceId,auth);
        boolean force=input!=null&&Boolean.TRUE.equals(input.forceResend());
        return deadlines.scan(workspaceId,Instant.now(),"MANUAL",force,actor);
    }
}
