package com.hanare;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class CheckpointReportController {
    private final CheckpointReportService service;
    @org.springframework.beans.factory.annotation.Autowired
    public CheckpointReportController(CheckpointReportService service) { this.service=service; }
    CheckpointReportController(Phase2JpaRepository db,ObjectMapper json,Clock clock) { this(new CheckpointReportService(db,json,clock)); }
    public record Item(UUID taskId,String declaredState,String progressNote,String blockerNote,UUID submissionId) {}
    public record ReportInput(Long expectedVersion,List<Item> items) {}

    void captureAtClose(UUID workspaceId,UUID checkpointId,Instant capturedAt) { service.captureAtClose(workspaceId,checkpointId,capturedAt); }
    void markRecoveredLate(UUID checkpointId,Instant recoveredAt) { service.markRecoveredLate(checkpointId,recoveredAt); }

    @GetMapping("/checkpoints/{checkpointId}/report")
    public Map<String,Object> report(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) { return service.report(workspaceId,checkpointId,auth); }
    @GetMapping("/checkpoints/{checkpointId}/reports")
    public List<Map<String,Object>> reports(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) { return service.reports(workspaceId,checkpointId,auth); }
    @GetMapping("/checkpoints/{checkpointId}/reports/{memberId}")
    public Map<String,Object> memberReport(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@PathVariable UUID memberId,Authentication auth) { return service.memberReport(workspaceId,checkpointId,memberId,auth); }
    @PutMapping("/checkpoints/{checkpointId}/report/draft")
    public Map<String,Object> draft(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@RequestBody ReportInput input,Authentication auth) { return service.draft(workspaceId,checkpointId,input,auth); }
    @PostMapping("/checkpoints/{checkpointId}/report/submit")
    public Map<String,Object> submitHttp(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@RequestHeader("Idempotency-Key") String key,@RequestBody ReportInput input,Authentication auth) { return service.submitHttp(workspaceId,checkpointId,key,input,auth); }
    public Map<String,Object> submit(UUID workspaceId,UUID checkpointId,ReportInput input,Authentication auth) { return service.submit(workspaceId,checkpointId,input,auth); }
}
