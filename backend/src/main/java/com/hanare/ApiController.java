package com.hanare;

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
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api")
public class ApiController {
    private static final Logger log = LoggerFactory.getLogger(ApiController.class);
    private final JdbcTemplate db; private final PasswordEncoder passwords; private final SecurityConfig jwt;
    @Value("${APP_BASE_URL:http://127.0.0.1:4200}") String appBase;
    private final org.springframework.core.env.Environment environment;
    ApiController(JdbcTemplate db, PasswordEncoder passwords, SecurityConfig jwt, org.springframework.core.env.Environment environment) { this.db=db; this.passwords=passwords; this.jwt=jwt; this.environment=environment; }
    record Credentials(String email, String password, String displayName) {}
    record WorkspaceInput(String name) {}
    record EmailInput(String email) {}
    record TokenInput(String token) {}
    static String email(String raw) { if(raw==null || !raw.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) throw error(HttpStatus.BAD_REQUEST,"INVALID_EMAIL"); return raw.trim().toLowerCase(java.util.Locale.ROOT); }
    static ResponseStatusException error(HttpStatus status,String code) { return new ResponseStatusException(status,code); }
    UUID user(Authentication a) { return (UUID)a.getPrincipal(); }
    Map<String,Object> me(UUID id) { return db.queryForMap("SELECT id,email,display_name AS \"displayName\" FROM users WHERE id=?",id); }
    void member(UUID w, UUID u) { if(db.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=?",Integer.class,w,u)==0) throw error(HttpStatus.NOT_FOUND,"WORKSPACE_NOT_FOUND"); }
    void lead(UUID w,UUID u) { member(w,u); if(db.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=? AND role='LEAD'",Integer.class,w,u)==0) throw error(HttpStatus.FORBIDDEN,"LEAD_REQUIRED"); }
    @GetMapping("/health") public Map<String,String> health() { return Map.of("status","ok"); }
    @PostMapping("/auth/register") @ResponseStatus(HttpStatus.CREATED) @Transactional
    public Map<String,Object> register(@RequestBody Credentials c) {
        String mail=email(c.email()); if(c.displayName()==null || c.displayName().trim().isEmpty() || c.password()==null || c.password().length()<8) throw error(HttpStatus.BAD_REQUEST,"INVALID_INPUT");
        UUID id=UUID.randomUUID(); try { db.update("INSERT INTO users(id,email,display_name,password_hash) VALUES (?,?,?,?)",id,mail,c.displayName().trim(),passwords.encode(c.password())); } catch(DuplicateKeyException ex) { throw error(HttpStatus.CONFLICT,"EMAIL_EXISTS"); }
        return Map.of("user",me(id));
    }
    @PostMapping("/auth/login") public Map<String,Object> login(@RequestBody Credentials c) {
        List<Map<String,Object>> rows=db.queryForList("SELECT id,password_hash FROM users WHERE lower(email)=?",email(c.email()));
        if(rows.size()!=1 || rows.get(0).get("password_hash")==null || !passwords.matches(c.password()==null?"":c.password(),(String)rows.get(0).get("password_hash"))) throw error(HttpStatus.UNAUTHORIZED,"INVALID_CREDENTIALS");
        UUID id=(UUID)rows.get(0).get("id"); return Map.of("accessToken",jwt.token(id),"tokenType","Bearer","expiresIn",3600,"user",me(id));
    }
    @GetMapping("/auth/me") public Map<String,Object> me(Authentication a) { return me(user(a)); }
    @GetMapping("/workspaces") public List<Map<String,Object>> workspaces(Authentication a) { return db.queryForList("SELECT w.id,w.name,m.role,(SELECT count(*) FROM workspace_member x WHERE x.workspace_id=w.id) AS \"memberCount\" FROM workspace w JOIN workspace_member m ON m.workspace_id=w.id WHERE m.user_id=? ORDER BY w.created_at DESC",user(a)); }
    @PostMapping("/workspaces") @ResponseStatus(HttpStatus.CREATED) @Transactional public Map<String,Object> create(@RequestBody WorkspaceInput input,Authentication a) {
        String name=input==null||input.name()==null?"":input.name().trim(); if(name.isEmpty()||name.length()>200) throw error(HttpStatus.BAD_REQUEST,"INVALID_NAME"); UUID id=UUID.randomUUID(); db.update("INSERT INTO workspace(id,name,tl_user_id) VALUES(?,?,?)",id,name,user(a)); return Map.of("id",id,"name",name,"role","LEAD","memberCount",1);
    }
    @GetMapping("/workspaces/{w}/members") public List<Map<String,Object>> members(@PathVariable UUID w,Authentication a) { member(w,user(a)); return db.queryForList("SELECT u.id,u.email,u.display_name AS \"displayName\",m.role FROM workspace_member m JOIN users u ON u.id=m.user_id WHERE m.workspace_id=? ORDER BY m.joined_at",w); }
    @GetMapping("/workspaces/{w}/invitations") public List<Map<String,Object>> invitations(@PathVariable UUID w,Authentication a) { lead(w,user(a)); return db.queryForList("SELECT id,email,status,expires_at AS \"expiresAt\" FROM workspace_invitation WHERE workspace_id=? ORDER BY created_at DESC",w); }
    static String hash(String token) { try { return java.util.HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); } catch(Exception e) { throw new IllegalStateException(e); } }
    String randomToken() { byte[] b=new byte[32]; new SecureRandom().nextBytes(b); return Base64.getUrlEncoder().withoutPadding().encodeToString(b); }
    Map<String,Object> invite(UUID w,String mail,UUID by) {
        String token=randomToken(); UUID id=UUID.randomUUID(); OffsetDateTime expires=OffsetDateTime.now().plusDays(7);
        if(!environment.acceptsProfiles(org.springframework.core.env.Profiles.of("dev", "test"))) throw error(HttpStatus.SERVICE_UNAVAILABLE,"MAIL_NOT_CONFIGURED");
        db.update("INSERT INTO workspace_invitation(id,workspace_id,email,token_hash,status,invited_by,expires_at) VALUES(?,?,?,?, 'PENDING',?,?)",id,w,mail,hash(token),by,expires);
        java.util.HashMap<String,Object> result=new java.util.HashMap<>(Map.of("id",id,"email",mail,"status","PENDING","expiresAt",expires));
        if(environment.acceptsProfiles(org.springframework.core.env.Profiles.of("dev", "test"))) { String link=appBase+"/invitations/accept?token="+URLEncoder.encode(token,StandardCharsets.UTF_8); log.info("Invitation link: {}",link); result.put("inviteLink",link); }
        else throw error(HttpStatus.SERVICE_UNAVAILABLE,"MAIL_NOT_CONFIGURED");
        return result;
    }
    @PostMapping("/workspaces/{w}/invitations") @ResponseStatus(HttpStatus.CREATED) @Transactional public Map<String,Object> invite(@PathVariable UUID w,@RequestBody EmailInput input,Authentication a) {
        lead(w,user(a)); String mail=email(input.email()); if(db.queryForObject("SELECT count(*) FROM workspace_member m JOIN users u ON u.id=m.user_id WHERE m.workspace_id=? AND lower(u.email)=?",Integer.class,w,mail)>0) throw error(HttpStatus.CONFLICT,"ALREADY_MEMBER");
        db.update("UPDATE workspace_invitation SET status='EXPIRED',responded_at=now() WHERE workspace_id=? AND lower(email)=? AND status='PENDING' AND expires_at<=now()",w,mail);
        if(db.queryForObject("SELECT count(*) FROM workspace_invitation WHERE workspace_id=? AND lower(email)=? AND status='PENDING'",Integer.class,w,mail)>0) throw error(HttpStatus.CONFLICT,"INVITE_PENDING");
        return invite(w,mail,user(a));
    }
    @PostMapping("/workspaces/{w}/invitations/{id}/resend") @Transactional public Map<String,Object> resend(@PathVariable UUID w,@PathVariable UUID id,Authentication a) { lead(w,user(a)); Map<String,Object> row=lockId(w,id); if(!row.get("status").equals("PENDING")) throw error(HttpStatus.CONFLICT,"INVITE_NOT_PENDING"); db.update("UPDATE workspace_invitation SET status='REVOKED',responded_at=now() WHERE id=?",id); return invite(w,(String)row.get("email"),user(a)); }
    @DeleteMapping("/workspaces/{w}/invitations/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional public void revoke(@PathVariable UUID w,@PathVariable UUID id,Authentication a) { lead(w,user(a)); Map<String,Object> row=lockId(w,id); if(!row.get("status").equals("PENDING")) throw error(HttpStatus.CONFLICT,"INVITE_NOT_PENDING"); db.update("UPDATE workspace_invitation SET status='REVOKED',responded_at=now() WHERE id=?",id); }
    Map<String,Object> lockId(UUID w,UUID id) { List<Map<String,Object>> rows=db.queryForList("SELECT * FROM workspace_invitation WHERE workspace_id=? AND id=? FOR UPDATE",w,id); if(rows.isEmpty()) throw error(HttpStatus.NOT_FOUND,"INVITE_NOT_FOUND"); return rows.get(0); }
    Map<String,Object> byToken(String token,boolean lock) { if(token==null||token.isBlank()) throw error(HttpStatus.GONE,"INVITE_INVALID"); List<Map<String,Object>> rows=db.queryForList("SELECT * FROM workspace_invitation WHERE token_hash=?"+(lock?" FOR UPDATE":""),hash(token)); if(rows.isEmpty()) throw error(HttpStatus.GONE,"INVITE_INVALID"); Map<String,Object> r=rows.get(0); if(!"PENDING".equals(r.get("status")) || !((java.sql.Timestamp)r.get("expires_at")).toInstant().isAfter(java.time.Instant.now())) throw error(HttpStatus.GONE,"INVITE_INVALID"); return r; }
    @GetMapping("/invitations/preview") public Map<String,Object> preview(@RequestParam String token) { Map<String,Object> r=byToken(token,false); UUID w=(UUID)r.get("workspace_id"); return db.queryForMap("SELECT w.name AS \"workspaceName\",u.display_name AS \"inviterName\",? AS \"invitedEmail\",? AS \"expiresAt\" FROM workspace w JOIN users u ON u.id=? WHERE w.id=?",r.get("email"),r.get("expires_at"),r.get("invited_by"),w); }
    @PostMapping("/invitations/accept") @Transactional public Map<String,Object> accept(@RequestBody TokenInput input,Authentication a) { Map<String,Object> r=byToken(input.token(),true); UUID u=user(a),w=(UUID)r.get("workspace_id"); if(!me(u).get("email").equals(r.get("email"))) throw error(HttpStatus.FORBIDDEN,"EMAIL_MISMATCH"); if(db.queryForObject("SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=?",Integer.class,w,u)>0) throw error(HttpStatus.CONFLICT,"ALREADY_MEMBER"); db.update("INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER')",w,u); db.update("UPDATE workspace_invitation SET status='ACCEPTED',accepted_by=?,responded_at=now() WHERE id=?",u,r.get("id")); return Map.of("workspaceId",w,"role","MEMBER"); }
    @PostMapping("/invitations/decline") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional public void decline(@RequestBody TokenInput input,Authentication a) { Map<String,Object> r=byToken(input.token(),true); if(!me(user(a)).get("email").equals(r.get("email"))) throw error(HttpStatus.FORBIDDEN,"EMAIL_MISMATCH"); db.update("UPDATE workspace_invitation SET status='DECLINED',responded_at=now() WHERE id=?",r.get("id")); }
}
