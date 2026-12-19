package com.hanare.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.hanare.service.DemoService;
import com.hanare.dto.request.DemoLoginInput;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/demo")
public class DemoController {
    private final DemoService service;
    public DemoController(DemoService service) { this.service=service; }
    public record SessionInput(String code) {}

    @GetMapping("/accounts")
    public Map<String,Object> accounts(@RequestHeader(value="X-Demo-Session",required=false) String session) {
        return service.accounts(session);
    }
    @PostMapping("/login")
    public Map<String,Object> login(@RequestBody DemoLoginInput input) {
        return service.login(input==null?null:input.accountKey());
    }
    @PostMapping("/session")
    public Map<String,Object> session(@RequestBody SessionInput input) {
        return service.createSession(input==null?null:input.code());
    }
    @PostMapping("/reset")
    public Map<String,Object> reset(@RequestHeader(value="X-Demo-Session",required=false) String session,
        @RequestHeader(value="Idempotency-Key",required=false) String key,
        @RequestBody(required=false) JsonNode body) {
        service.requireEnabled();
        if(body!=null && (!body.isObject() || !body.isEmpty()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Không thể chọn nhóm đặt lại");
        return service.reset(session,key);
    }
}
