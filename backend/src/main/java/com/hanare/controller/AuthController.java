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
public class AuthController {
    private final ApiService service;
    public AuthController(@org.springframework.beans.factory.annotation.Qualifier("apiService") ApiService service) { this.service=service; }

    public Map<String,String> health() { return service.health(); }

    public Map<String,Object> register(@RequestBody ApiCredentials input) { return service.register(input); }

    public Map<String,Object> login(@RequestBody ApiCredentials input) { return service.login(input); }

    public Map<String,Object> me(Authentication auth) { return service.me(auth); }


    @GetMapping("/health") public ResponseEntity<Map<String,String>> healthEndpoint() { return ResponseEntity.ok(health()); }
    @PostMapping("/auth/register") public ResponseEntity<Map<String,Object>> registerEndpoint(@RequestBody ApiCredentials input) { return ResponseEntity.status(HttpStatus.CREATED).body(register(input)); }
    @PostMapping("/auth/login") public ResponseEntity<Map<String,Object>> loginEndpoint(@RequestBody ApiCredentials input) { return ResponseEntity.ok(login(input)); }
    @GetMapping("/auth/me") public ResponseEntity<Map<String,Object>> meEndpoint(Authentication auth) { return ResponseEntity.ok(me(auth)); }
}
