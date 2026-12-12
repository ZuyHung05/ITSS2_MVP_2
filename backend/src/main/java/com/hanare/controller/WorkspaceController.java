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


import com.hanare.service.ApiService;
import org.springframework.http.ResponseEntity;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class WorkspaceController {
    private final ApiService service;
    public WorkspaceController(@org.springframework.beans.factory.annotation.Qualifier("apiService") ApiService service) { this.service=service; }

    public List<Map<String,Object>> workspaces(Authentication auth) { return service.workspaces(auth); }

    public Map<String,Object> create(@RequestBody ApiWorkspaceInput input,Authentication auth) { return service.create(input,auth); }

    public List<Map<String,Object>> members(@PathVariable UUID w,Authentication auth) { return service.members(w,auth); }


    @GetMapping("/workspaces") public ResponseEntity<List<Map<String,Object>>> workspacesEndpoint(Authentication auth) { return ResponseEntity.ok(workspaces(auth)); }
    @PostMapping("/workspaces") public ResponseEntity<Map<String,Object>> createEndpoint(@RequestBody ApiWorkspaceInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(create(input,auth)); }
    @GetMapping("/workspaces/{w}/members") public ResponseEntity<List<Map<String,Object>>> membersEndpoint(@PathVariable UUID w,Authentication auth) { return ResponseEntity.ok(members(w,auth)); }
}
