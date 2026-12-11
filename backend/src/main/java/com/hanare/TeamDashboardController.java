package com.hanare;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class TeamDashboardController {
    private final DashboardQueryService service;
    public TeamDashboardController(DashboardQueryService service) { this.service=service; }

    @GetMapping("/dashboard")
    public Map<String,Object> dashboard(@PathVariable UUID workspaceId,@RequestParam(required=false) UUID checkpointId,
        @RequestParam(required=false) UUID memberId,Authentication auth) {
        return service.dashboard(workspaceId,checkpointId,memberId,auth);
    }

    @GetMapping("/dashboard/members/{memberId}/tasks")
    public List<Map<String,Object>> memberTasks(@PathVariable UUID workspaceId,@PathVariable UUID memberId,Authentication auth) {
        return service.memberTasks(workspaceId,memberId,auth);
    }

    @GetMapping("/dashboard/review-queue")
    public List<Map<String,Object>> reviewQueue(@PathVariable UUID workspaceId,Authentication auth) {
        return service.reviewQueue(workspaceId,auth);
    }
}
