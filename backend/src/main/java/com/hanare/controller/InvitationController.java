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
public class InvitationController {
    private final ApiService service;
    public InvitationController(@org.springframework.beans.factory.annotation.Qualifier("apiService") ApiService service) { this.service=service; }

    public List<Map<String,Object>> invitations(@PathVariable UUID w,Authentication auth) { return service.invitations(w,auth); }

    public Map<String,Object> invite(@PathVariable UUID w,@RequestBody ApiEmailInput input,Authentication auth) { return service.invite(w,input,auth); }

    public Map<String,Object> resend(@PathVariable UUID w,@PathVariable UUID id,Authentication auth) { return service.resend(w,id,auth); }

    public void revoke(@PathVariable UUID w,@PathVariable UUID id,Authentication auth) { service.revoke(w,id,auth); }

    public Map<String,Object> preview(@RequestParam String token) { return service.preview(token); }

    public Map<String,Object> accept(@RequestBody ApiTokenInput input,Authentication auth) { return service.accept(input,auth); }

    public void decline(@RequestBody ApiTokenInput input,Authentication auth) { service.decline(input,auth); }


    @GetMapping("/workspaces/{w}/invitations") public ResponseEntity<List<Map<String,Object>>> invitationsEndpoint(@PathVariable UUID w,Authentication auth) { return ResponseEntity.ok(invitations(w,auth)); }
    @PostMapping("/workspaces/{w}/invitations") public ResponseEntity<Map<String,Object>> inviteEndpoint(@PathVariable UUID w,@RequestBody ApiEmailInput input,Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(invite(w,input,auth)); }
    @PostMapping("/workspaces/{w}/invitations/{id}/resend") public ResponseEntity<Map<String,Object>> resendEndpoint(@PathVariable UUID w,@PathVariable UUID id,Authentication auth) { return ResponseEntity.ok(resend(w,id,auth)); }
    @DeleteMapping("/workspaces/{w}/invitations/{id}") public ResponseEntity<Void> revokeEndpoint(@PathVariable UUID w,@PathVariable UUID id,Authentication auth) { revoke(w,id,auth); return ResponseEntity.noContent().build(); }
    @GetMapping("/invitations/preview") public ResponseEntity<Map<String,Object>> previewEndpoint(@RequestParam String token) { return ResponseEntity.ok(preview(token)); }
    @PostMapping("/invitations/accept") public ResponseEntity<Map<String,Object>> acceptEndpoint(@RequestBody ApiTokenInput input,Authentication auth) { return ResponseEntity.ok(accept(input,auth)); }
    @PostMapping("/invitations/decline") public ResponseEntity<Void> declineEndpoint(@RequestBody ApiTokenInput input,Authentication auth) { decline(input,auth); return ResponseEntity.noContent().build(); }
}
