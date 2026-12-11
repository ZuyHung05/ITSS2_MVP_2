package com.hanare;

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
@RequestMapping("/api/workspaces/{workspaceId}/notification-channels/slack")
public class SlackChannelController {
    private final NotificationService service;
    public SlackChannelController(NotificationService service) { this.service=service; }
    public record SlackInput(String destinationKey,Boolean enabled) {}

    @GetMapping
    public Map<String,Object> get(@PathVariable UUID workspaceId,Authentication auth) {
        return service.slackChannel(workspaceId,(UUID)auth.getPrincipal());
    }
    @PutMapping
    public Map<String,Object> put(@PathVariable UUID workspaceId,@RequestBody SlackInput input,Authentication auth) {
        return service.configureSlackChannel(workspaceId,input,(UUID)auth.getPrincipal());
    }
}
