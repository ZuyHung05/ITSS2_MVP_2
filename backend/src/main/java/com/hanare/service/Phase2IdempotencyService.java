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


import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;
import java.util.function.Supplier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class Phase2IdempotencyService {
    private final ApiIdempotencyRepository responses;
    private final ObjectMapper json;
    private final WorkspaceRepository workspaces;
    public Phase2IdempotencyService(ApiIdempotencyRepository responses,ObjectMapper json,WorkspaceRepository workspaces) { this.responses=responses;this.json=json;this.workspaces=workspaces; }

    @Transactional
    public Map<String,Object> run(UUID workspaceId,UUID actor,String operation,String key,Object input,
        int responseStatus,Supplier<Map<String,Object>> action) {
        if(key==null||key.isBlank()||key.length()>160)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_IDEMPOTENCY_KEY");
        workspaces.lockById(workspaceId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND"));
        if(workspaces.memberRole(workspaceId,actor).isEmpty())
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND");
        String requestHash=hash(input);
        var previous=responses.findSaved(workspaceId,actor,operation,key);
        if(previous.isPresent()) {
            if(!requestHash.equals(previous.get().getRequestHash()))
                throw new ResponseStatusException(HttpStatus.CONFLICT,"IDEMPOTENCY_KEY_REUSED");
            try { return json.readValue(previous.get().getResponse(),Map.class); }
            catch(JsonProcessingException error) { throw new IllegalStateException(error); }
        }
        Map<String,Object> response=action.get();
        responses.storeResponse(workspaceId,actor,operation,key,requestHash,responseStatus,write(response));
        return response;
    }

    private String hash(Object value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
            .digest(write(value).getBytes(StandardCharsets.UTF_8))); }
        catch(Exception error) { throw new IllegalStateException(error); }
    }
    private String write(Object value) {
        try { return json.writeValueAsString(value); }
        catch(JsonProcessingException error) { throw new IllegalStateException(error); }
    }
}
