package com.hanare.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hanare.repository.DemoRepository;
import com.hanare.security.DemoTokenPolicy;
import com.hanare.security.SecurityConfig;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DemoService {
    private final DemoRepository db;
    private final ObjectMapper mapper;
    private final SecurityConfig jwt;
    private final SecureRandom random = new SecureRandom();
    @Value("${DEMO_ENABLED:false}") private boolean enabled;
    @Value("${DEMO_SESSION_CODE:}") private String sessionCode;
    @Value("${DEMO_EVIDENCE_IMAGE_URL:}") private String sampleImageUrl;

    public DemoService(DemoRepository db, ObjectMapper mapper,SecurityConfig jwt) { this.db=db; this.mapper=mapper; this.jwt=jwt; }

    public void requireEnabled() {
        if (!enabled) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Không tìm thấy bản mẫu");
    }
    private static String hash(String value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    @Transactional
    public Map<String,Object> createSession(String code) {
        requireEnabled();
        if (sessionCode.length()<32 || code==null || !MessageDigest.isEqual(sessionCode.getBytes(StandardCharsets.UTF_8),code.getBytes(StandardCharsets.UTF_8)))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Mã trình diễn không hợp lệ");
        if (db.update("INSERT INTO week6_demo_used_code(code_hash) VALUES (?) ON CONFLICT DO NOTHING",hash(code)) != 1)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Mã trình diễn đã được sử dụng");
        byte[] bytes=new byte[32]; random.nextBytes(bytes);
        String token=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        db.update("INSERT INTO week6_demo_session(token_hash,expires_at) VALUES (?,now()+interval '30 minutes')",hash(token));
        return Map.of("sessionToken",token,"expiresIn",1800);
    }
    private String requireSession(String token) {
        if(token==null || token.length()>256 || token.isBlank())
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Cần quyền đặt lại bản mẫu");
        String digest=hash(token);
        Integer valid=db.queryForObject("SELECT count(*) FROM week6_demo_session WHERE token_hash=? AND expires_at>now()",Integer.class,digest);
        if(valid==null || valid!=1) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Phiên trình diễn đã hết hạn");
        return digest;
    }
    private boolean validSession(String token) {
        if(token==null || token.isBlank() || token.length()>256) return false;
        Integer count=db.queryForObject("SELECT count(*) FROM week6_demo_session WHERE token_hash=? AND expires_at>now()",Integer.class,hash(token));
        return count!=null && count==1;
    }
    private List<Map<String,Object>> demoAccounts() {
        return db.queryForList("""
            WITH expected(account_key,user_id,display_name,member_role,position) AS (VALUES
              ('minh','26100000-0000-4000-8000-000000000001'::uuid,'Minh','LEAD',1),
              ('lan','26100000-0000-4000-8000-000000000002'::uuid,'Lan','MEMBER',2),
              ('hoang','26100000-0000-4000-8000-000000000003'::uuid,'Hoàng','MEMBER',3),
              ('nam','26100000-0000-4000-8000-000000000004'::uuid,'Nam','MEMBER',4),
              ('hai','26100000-0000-4000-8000-000000000005'::uuid,'Hải','MEMBER',5))
            SELECT e.account_key AS "accountKey",u.id,u.display_name AS "displayName",m.role,
                   u.email,d.run_id AS "runId"
            FROM expected e JOIN users u ON u.id=e.user_id AND u.display_name=e.display_name
            JOIN workspace_member m ON m.user_id=u.id AND m.workspace_id=? AND m.role=e.member_role
            JOIN week6_demo_state d ON d.workspace_id=m.workspace_id ORDER BY e.position
            """,DemoTokenPolicy.WORKSPACE);
    }
    public Map<String,Object> accounts(String session) {
        requireEnabled();
        var accounts=demoAccounts().stream().map(row -> Map.of("accountKey",row.get("accountKey"),
            "displayName",row.get("displayName"),"role",row.get("role"))).toList();
        return Map.of("accounts",accounts,"canReset",validSession(session));
    }
    public Map<String,Object> login(String accountKey) {
        requireEnabled();
        if(accountKey==null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Chọn người dùng mẫu");
        var accounts=demoAccounts();
        if(accounts.size()!=5) throw new ResponseStatusException(HttpStatus.CONFLICT,"Dữ liệu mẫu chưa sẵn sàng");
        var row=accounts.stream().filter(item->accountKey.equals(item.get("accountKey"))).findFirst()
            .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Không tìm thấy người dùng mẫu"));
        UUID id=(UUID)row.get("id"), run=(UUID)row.get("runId");
        return Map.of("accessToken",jwt.demoToken(id,run),"tokenType","Bearer","expiresIn",3600,
          "user",Map.of("id",id,"displayName",row.get("displayName"),"email",row.get("email")),
          "workspaceId",DemoTokenPolicy.WORKSPACE,"runId",run,"sampleEvidenceImageUrl",sampleImageUrl);
    }
    @Transactional
    public Map<String,Object> reset(String token,String requestKey) {
        requireEnabled();
        String digest=requireSession(token);
        if(requestKey==null || requestKey.isBlank() || requestKey.length()>160)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Thiếu khóa yêu cầu hợp lệ");
        db.update("INSERT INTO week6_demo_reset_request(request_key,session_hash) VALUES (?,?) ON CONFLICT DO NOTHING",requestKey,digest);
        Map<String,Object> row=db.queryForMap("SELECT session_hash, response_json::text AS response_json FROM week6_demo_reset_request WHERE request_key=? FOR UPDATE",requestKey);
        if(!digest.equals(((String)row.get("session_hash")).trim()))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Khóa yêu cầu đã được sử dụng");
        try {
            if(row.get("response_json")!=null)
                return mapper.readValue((String)row.get("response_json"),new TypeReference<Map<String,Object>>() {});
            Map<String,Object> result=db.queryForMap("SELECT * FROM hanare_demo.reset_week6()");
            db.prepareWeek6Tasks(DemoTokenPolicy.WORKSPACE);
            db.update("UPDATE week6_demo_reset_request SET response_json=CAST(? AS jsonb) WHERE request_key=?",mapper.writeValueAsString(result),requestKey);
            return result;
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            throw new IllegalStateException("Không thể lưu kết quả đặt lại",e);
        }
    }
}
