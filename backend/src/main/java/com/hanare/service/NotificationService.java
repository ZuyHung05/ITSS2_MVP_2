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


import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NotificationService {
    private final WorkspaceRepository workspaces;
    private final AppNotificationRepository notifications;
    private final WorkspaceSlackChannelRepository slackChannels;
    public NotificationService(WorkspaceRepository workspaces,AppNotificationRepository notifications,WorkspaceSlackChannelRepository slackChannels) {
        this.workspaces=workspaces;this.notifications=notifications;this.slackChannels=slackChannels;
    }

    private void member(UUID workspace,UUID user) {
        if(workspaces.memberRole(workspace,user).isEmpty())
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
    }

    @Transactional(readOnly=true)
    public List<Map<String,Object>> list(UUID workspaceId,UUID actor) {
        member(workspaceId,actor);
        return notifications.listForRecipient(workspaceId,actor).stream().map(n->{
            Map<String,Object> row=new java.util.LinkedHashMap<>();
            row.put("id",n.getId());row.put("type",n.getType());row.put("payload",n.getPayload());
            row.put("createdAt",n.getCreatedAt());row.put("readAt",n.getReadAt());
            return row;
        }).toList();
    }

    @Transactional
    public Map<String,Object> read(UUID workspaceId,UUID notificationId,UUID actor) {
        member(workspaceId,actor);
        int updated=notifications.markRead(workspaceId,notificationId,actor);
        if(updated!=1)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"NOTIFICATION_NOT_FOUND");
        return Map.of("id",notificationId,"read",true);
    }

    private void lead(UUID workspace,UUID actor) {
        var role=workspaces.memberRole(workspace,actor);
        if(role.isEmpty())throw new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        if(!"LEAD".equals(role.get()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"LEAD_REQUIRED");
    }

    @Transactional(readOnly=true)
    public Map<String,Object> slackChannel(UUID workspaceId,UUID actor) {
        lead(workspaceId,actor);
        var row=slackChannels.findById(workspaceId);
        return row.isEmpty()?Map.of("configured",false):Map.of("configured",true,"destinationKey",row.get().destinationKey(),"enabled",row.get().enabled());
    }

    @Transactional
    public Map<String,Object> configureSlackChannel(UUID workspaceId,SlackChannelSlackInput input,UUID actor) {
        lead(workspaceId,actor);
        if(input==null||input.destinationKey()==null||input.destinationKey().isBlank()||input.destinationKey().length()>160||input.enabled()==null)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_SLACK_CHANNEL");
        var channel=slackChannels.findById(workspaceId).orElseGet(()->new WorkspaceSlackChannelEntity(workspaceId,input.destinationKey().trim(),input.enabled()));
        channel.configure(input.destinationKey().trim(),input.enabled());
        slackChannels.saveAndFlush(channel);
        return Map.of("configured",true,"destinationKey",input.destinationKey().trim(),"enabled",input.enabled());
    }
}
