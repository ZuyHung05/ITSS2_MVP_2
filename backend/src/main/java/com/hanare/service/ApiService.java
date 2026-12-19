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


import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import com.hanare.repository.ApiJdbcRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
public class ApiService {
    private static final Logger log = LoggerFactory.getLogger(ApiService.class);
    private final ApiJdbcRepository db; private final PasswordEncoder passwords; private final SecurityConfig jwt;
    @Value("${APP_BASE_URL:http://127.0.0.1:4200}") String appBase;
    private final org.springframework.core.env.Environment environment;
    public ApiService(ApiJdbcRepository db, PasswordEncoder passwords, SecurityConfig jwt, org.springframework.core.env.Environment environment) { this.db=db; this.passwords=passwords; this.jwt=jwt; this.environment=environment; }




    static String email(String raw) { if(raw==null || !raw.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) throw error(HttpStatus.BAD_REQUEST,"INVALID_EMAIL"); return raw.trim().toLowerCase(java.util.Locale.ROOT); }
    static ResponseStatusException error(HttpStatus status,String code) { return new ResponseStatusException(status,code); }
    UUID user(Authentication a) { return (UUID)a.getPrincipal(); }
    Map<String,Object> me(UUID id) { return db.queryForMap(ApiServiceSql.Q1,id); }
    void member(UUID w, UUID u) { if(db.queryForObject(ApiServiceSql.Q2,Integer.class,w,u)==0) throw error(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND"); }
    void lead(UUID w,UUID u) { member(w,u); if(db.queryForObject(ApiServiceSql.Q3,Integer.class,w,u)==0) throw error(HttpStatus.FORBIDDEN,"LEAD_REQUIRED"); }
    public Map<String,String> health() { return Map.of("status","ok"); }
    @Transactional
    public Map<String,Object> register(ApiCredentials c) {
        String mail=email(c.email()); if(c.displayName()==null || c.displayName().trim().isEmpty() || c.password()==null || c.password().length()<8) throw error(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        UUID id=UUID.randomUUID(); try { db.update(ApiServiceSql.Q4,id,mail,c.displayName().trim(),passwords.encode(c.password())); } catch(DuplicateKeyException ex) { throw error(HttpStatus.CONFLICT,"EMAIL_EXISTS"); }
        return Map.of("user",me(id));
    }
    public Map<String,Object> login(ApiCredentials c) {
        List<Map<String,Object>> rows=db.queryForList(ApiServiceSql.Q5,email(c.email()));
        if(rows.size()!=1 || rows.get(0).get("password_hash")==null || !passwords.matches(c.password()==null?"":c.password(),(String)rows.get(0).get("password_hash"))) throw error(HttpStatus.UNAUTHORIZED,"INVALID_CREDENTIALS");
        UUID id=(UUID)rows.get(0).get("id"); return Map.of("accessToken",jwt.token(id),"tokenType","Bearer","expiresIn",3600,"user",me(id));
    }
    public Map<String,Object> me(Authentication a) { return me(user(a)); }
    public List<Map<String,Object>> workspaces(Authentication a) {
        var rows=db.queryForList(ApiServiceSql.Q6,user(a));
        if(a.getDetails() instanceof com.hanare.security.DemoTokenPolicy.DemoAuthentication)
            return rows.stream().filter(row -> com.hanare.security.DemoTokenPolicy.WORKSPACE.equals(row.get("id"))).toList();
        return rows;
    }
    @Transactional public Map<String,Object> create(ApiWorkspaceInput input,Authentication a) {
        String name=input==null||input.name()==null?"":input.name().trim(); if(name.isEmpty()||name.length()>200) throw error(HttpStatus.BAD_REQUEST,"INVALID_NAME"); UUID id=UUID.randomUUID(); db.update(ApiServiceSql.Q7,id,name,user(a)); return Map.of("id",id,"name",name,"role","LEAD","memberCount",1);
    }
    public List<Map<String,Object>> members(UUID w,Authentication a) { member(w,user(a)); return db.queryForList(ApiServiceSql.Q8,w); }
    public List<Map<String,Object>> invitations(UUID w,Authentication a) { lead(w,user(a)); return db.queryForList(ApiServiceSql.Q9,w); }
    static String hash(String token) { try { return java.util.HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); } catch(Exception e) { throw new IllegalStateException(e); } }
    String randomToken() { byte[] b=new byte[32]; new SecureRandom().nextBytes(b); return Base64.getUrlEncoder().withoutPadding().encodeToString(b); }
    Map<String,Object> invite(UUID w,String mail,UUID by) {
        String token=randomToken(); UUID id=UUID.randomUUID(); OffsetDateTime expires=OffsetDateTime.now().plusDays(7);
        if(!environment.acceptsProfiles(org.springframework.core.env.Profiles.of("dev", "test"))) throw error(HttpStatus.SERVICE_UNAVAILABLE,"MAIL_NOT_CONFIGURED");
        db.update(ApiServiceSql.Q10,id,w,mail,hash(token),by,expires);
        java.util.HashMap<String,Object> result=new java.util.HashMap<>(Map.of("id",id,"email",mail,"status","PENDING","expiresAt",expires));
        if(environment.acceptsProfiles(org.springframework.core.env.Profiles.of("dev", "test"))) { String link=appBase+"/invitations/accept?token="+URLEncoder.encode(token,StandardCharsets.UTF_8); log.info("Invitation link: {}",link); result.put("inviteLink",link); }
        else throw error(HttpStatus.SERVICE_UNAVAILABLE,"MAIL_NOT_CONFIGURED");
        return result;
    }
    @Transactional public Map<String,Object> invite(UUID w,ApiEmailInput input,Authentication a) {
        lead(w,user(a)); String mail=email(input.email()); if(db.queryForObject(ApiServiceSql.Q11,Integer.class,w,mail)>0) throw error(HttpStatus.CONFLICT,"ALREADY_MEMBER");
        db.update(ApiServiceSql.Q12,w,mail);
        if(db.queryForObject(ApiServiceSql.Q13,Integer.class,w,mail)>0) throw error(HttpStatus.CONFLICT,"INVITE_PENDING");
        return invite(w,mail,user(a));
    }
    @Transactional public Map<String,Object> resend(UUID w,UUID id,Authentication a) { lead(w,user(a)); Map<String,Object> row=lockId(w,id); if(!row.get("status").equals("PENDING")) throw error(HttpStatus.CONFLICT,"INVITE_NOT_PENDING"); db.update(ApiServiceSql.Q14,id); return invite(w,(String)row.get("email"),user(a)); }
    @Transactional public void revoke(UUID w,UUID id,Authentication a) { lead(w,user(a)); Map<String,Object> row=lockId(w,id); if(!row.get("status").equals("PENDING")) throw error(HttpStatus.CONFLICT,"INVITE_NOT_PENDING"); db.update(ApiServiceSql.Q15,id); }
    Map<String,Object> lockId(UUID w,UUID id) { List<Map<String,Object>> rows=db.queryForList(ApiServiceSql.Q16,w,id); if(rows.isEmpty()) throw error(HttpStatus.NOT_FOUND,"INVITE_NOT_FOUND"); return rows.get(0); }
    Map<String,Object> byToken(String token,boolean lock) { if(token==null||token.isBlank()) throw error(HttpStatus.GONE,"INVITE_INVALID"); List<Map<String,Object>> rows=db.queryForList(ApiServiceSql.invitationByToken(lock),hash(token)); if(rows.isEmpty()) throw error(HttpStatus.GONE,"INVITE_INVALID"); Map<String,Object> r=rows.get(0); if(!"PENDING".equals(r.get("status")) || !((java.sql.Timestamp)r.get("expires_at")).toInstant().isAfter(java.time.Instant.now())) throw error(HttpStatus.GONE,"INVITE_INVALID"); return r; }
    public Map<String,Object> preview(String token) { Map<String,Object> r=byToken(token,false); UUID w=(UUID)r.get("workspace_id"); return db.queryForMap(ApiServiceSql.Q19,r.get("email"),r.get("expires_at"),r.get("invited_by"),w); }
    @Transactional public Map<String,Object> accept(ApiTokenInput input,Authentication a) { Map<String,Object> r=byToken(input.token(),true); UUID u=user(a),w=(UUID)r.get("workspace_id"); if(!me(u).get("email").equals(r.get("email"))) throw error(HttpStatus.FORBIDDEN,"EMAIL_MISMATCH"); if(db.queryForObject(ApiServiceSql.Q20,Integer.class,w,u)>0) throw error(HttpStatus.CONFLICT,"ALREADY_MEMBER"); db.update(ApiServiceSql.Q21,w,u); db.update(ApiServiceSql.Q22,u,r.get("id")); return Map.of("workspaceId",w,"role","MEMBER"); }
    @Transactional public void decline(ApiTokenInput input,Authentication a) { Map<String,Object> r=byToken(input.token(),true); if(!me(user(a)).get("email").equals(r.get("email"))) throw error(HttpStatus.FORBIDDEN,"EMAIL_MISMATCH"); db.update(ApiServiceSql.Q23,r.get("id")); }
}
