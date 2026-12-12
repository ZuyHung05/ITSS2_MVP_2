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


import java.util.Map;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/notification-channels/slack")
public class SlackChannelController {
    private final NotificationService service;
    public SlackChannelController(NotificationService service) { this.service=service; }


    public Map<String,Object> get(@PathVariable UUID workspaceId,Authentication auth) {
        return service.slackChannel(workspaceId,(UUID)auth.getPrincipal());
    }
    public Map<String,Object> put(@PathVariable UUID workspaceId,@RequestBody SlackChannelSlackInput input,Authentication auth) {
        return service.configureSlackChannel(workspaceId,input,(UUID)auth.getPrincipal());
    }
    @GetMapping public ResponseEntity<Map<String,Object>> getEndpoint(@PathVariable UUID workspaceId,Authentication auth) { return ResponseEntity.ok(get(workspaceId,auth)); }
    @PutMapping public ResponseEntity<Map<String,Object>> putEndpoint(@PathVariable UUID workspaceId,@RequestBody SlackChannelSlackInput input,Authentication auth) { return ResponseEntity.ok(put(workspaceId,input,auth)); }
}
