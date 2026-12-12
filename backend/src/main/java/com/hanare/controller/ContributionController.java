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


import com.hanare.service.SupportWorkspaceService;
import org.springframework.http.ResponseEntity;
import java.util.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}")
public class ContributionController {
    private final SupportWorkspaceService service;
    public ContributionController(SupportWorkspaceService service) { this.service=service; }

    public Map<String,Object> contributions(@PathVariable UUID workspaceId,Authentication auth) { return service.contributions(workspaceId,auth); }

    public Map<String,Object> history(@PathVariable UUID workspaceId,@RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size,@RequestParam(required=false) String direction,
        @RequestParam(required=false) String query,Authentication auth) { return service.history(workspaceId,page,size,direction,query,auth); }

    @GetMapping("/contributions/me")
    public ResponseEntity<Map<String,Object>> contributionsEndpoint(@PathVariable UUID workspaceId,Authentication auth) { return ResponseEntity.ok(contributions(workspaceId,auth)); }
    @GetMapping("/contributions/me/history")
    public ResponseEntity<Map<String,Object>> historyEndpoint(@PathVariable UUID workspaceId,@RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="10") int size,@RequestParam(required=false) String direction,
        @RequestParam(required=false) String query,Authentication auth) { return ResponseEntity.ok(history(workspaceId,page,size,direction,query,auth)); }
}
