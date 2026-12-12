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


import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.Instant;
import org.springframework.http.ResponseEntity;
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
    public CheckpointReportController(Phase2JpaRepository db,ObjectMapper json,Clock clock) { this(new CheckpointReportService(db,json,clock)); }



    public void captureAtClose(UUID workspaceId,UUID checkpointId,Instant capturedAt) { service.captureAtClose(workspaceId,checkpointId,capturedAt); }
    public void markRecoveredLate(UUID checkpointId,Instant recoveredAt) { service.markRecoveredLate(checkpointId,recoveredAt); }

    public Map<String,Object> report(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) { return service.report(workspaceId,checkpointId,auth); }

    public List<Map<String,Object>> reports(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) { return service.reports(workspaceId,checkpointId,auth); }

    public Map<String,Object> memberReport(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@PathVariable UUID memberId,Authentication auth) { return service.memberReport(workspaceId,checkpointId,memberId,auth); }

    public Map<String,Object> draft(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@RequestBody CheckpointReportReportInput input,Authentication auth) { return service.draft(workspaceId,checkpointId,input,auth); }

    public Map<String,Object> submitHttp(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@RequestHeader("Idempotency-Key") String key,@RequestBody CheckpointReportReportInput input,Authentication auth) { return service.submitHttp(workspaceId,checkpointId,key,input,auth); }
    public Map<String,Object> submit(UUID workspaceId,UUID checkpointId,CheckpointReportReportInput input,Authentication auth) { return service.submit(workspaceId,checkpointId,input,auth); }


    @GetMapping("/checkpoints/{checkpointId}/report")
    public ResponseEntity<Map<String,Object>> reportEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) { return ResponseEntity.ok(report(workspaceId,checkpointId,auth)); }
    @GetMapping("/checkpoints/{checkpointId}/reports")
    public ResponseEntity<List<Map<String,Object>>> reportsEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,Authentication auth) { return ResponseEntity.ok(reports(workspaceId,checkpointId,auth)); }
    @GetMapping("/checkpoints/{checkpointId}/reports/{memberId}")
    public ResponseEntity<Map<String,Object>> memberReportEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@PathVariable UUID memberId,Authentication auth) { return ResponseEntity.ok(memberReport(workspaceId,checkpointId,memberId,auth)); }
    @PutMapping("/checkpoints/{checkpointId}/report/draft")
    public ResponseEntity<Map<String,Object>> draftEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@RequestBody CheckpointReportReportInput input,Authentication auth) { return ResponseEntity.ok(draft(workspaceId,checkpointId,input,auth)); }
    @PostMapping("/checkpoints/{checkpointId}/report/submit")
    public ResponseEntity<Map<String,Object>> submitHttpEndpoint(@PathVariable UUID workspaceId,@PathVariable UUID checkpointId,@RequestHeader("Idempotency-Key") String key,@RequestBody CheckpointReportReportInput input,Authentication auth) { return ResponseEntity.ok(submitHttp(workspaceId,checkpointId,key,input,auth)); }
}
