package com.hanare.service;

import com.hanare.repository.Phase2JpaRepository;
import com.hanare.security.DemoTokenPolicy;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EvidenceStorageService {
    private static final int MAX_BYTES=5*1024*1024, MAX_PIXELS=12_000_000;
    private final Phase2JpaRepository db;
    private final Phase2IdempotencyService idempotency;
    private final Environment environment;
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    @Value("${SUPABASE_URL:}") private String supabaseUrl;
    @Value("${SUPABASE_SERVICE_ROLE_KEY:}") private String serviceKey;
    @Value("${SUPABASE_STORAGE_BUCKET:}") private String bucket;
    @Value("${DEMO_EVIDENCE_IMAGE_URL:}") private String sampleUrl;

    public record EvidenceImage(byte[] bytes,String contentType) {}
    public EvidenceStorageService(Phase2JpaRepository db,Phase2IdempotencyService idempotency,Environment environment) {
        this.db=db;this.idempotency=idempotency;this.environment=environment;
    }
    private static ResponseStatusException error(HttpStatus status,String message) { return new ResponseStatusException(status,message); }
    private boolean local() { return environment.acceptsProfiles(Profiles.of("dev","test")); }
    public UUID workspaceForTask(UUID task) {
        var rows=db.queryForList("SELECT workspace_id FROM task WHERE id=?",UUID.class,task);
        if(rows.isEmpty()) throw error(HttpStatus.NOT_FOUND,"Không tìm thấy việc");
        return rows.get(0);
    }
    private static String imageType(byte[] bytes,String declared) {
        if(bytes.length==0 || bytes.length>MAX_BYTES) throw error(HttpStatus.BAD_REQUEST,"Ảnh phải nhỏ hơn 5 MB");
        try(var in=ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers=ImageIO.getImageReaders(in);
            if(!readers.hasNext()) throw new IOException();
            ImageReader reader=readers.next();
            try {
                reader.setInput(in,true,true);
                String format=reader.getFormatName();
                String type="png".equalsIgnoreCase(format)?"image/png":("jpeg".equalsIgnoreCase(format)||"jpg".equalsIgnoreCase(format)?"image/jpeg":null);
                int width=reader.getWidth(0),height=reader.getHeight(0);
                if(type==null || !type.equalsIgnoreCase(declared==null?"":declared) || width<=0 || height<=0 || (long)width*height>MAX_PIXELS) throw new IOException();
                BufferedImage image=reader.read(0);
                if(image==null) throw new IOException();
                return type;
            } finally { reader.dispose(); }
        } catch(IOException|RuntimeException ex) { throw error(HttpStatus.BAD_REQUEST,"Ảnh PNG hoặc JPEG không hợp lệ"); }
    }
    private URI storageUri(String key,boolean read) {
        try {
            URI base=URI.create(supabaseUrl);
            if(base.getHost()==null || base.getUserInfo()!=null || base.getQuery()!=null || base.getFragment()!=null ||
              !("https".equalsIgnoreCase(base.getScheme()) || local() && "http".equalsIgnoreCase(base.getScheme())) ||
              !bucket.matches("[A-Za-z0-9_-]{1,100}") || serviceKey.isBlank()) throw new IllegalArgumentException();
            return URI.create(supabaseUrl.replaceAll("/+$","")+"/storage/v1/object/"+(read?"authenticated/":"")+bucket+"/"+key);
        } catch(RuntimeException ex) { throw error(HttpStatus.SERVICE_UNAVAILABLE,"Chưa cấu hình lưu ảnh"); }
    }
    private HttpRequest.Builder request(URI uri) {
        return HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(15)).header("apikey",serviceKey).header("Authorization","Bearer "+serviceKey);
    }
    private void removeUploaded(String key) {
        try { http.send(request(storageUri(key,false)).DELETE().build(),HttpResponse.BodyHandlers.discarding()); }
        catch(Exception ignored) { /* The object remains private; cleanup can be retried separately. */ }
    }
    @Transactional
    public Map<String,Object> upload(UUID taskId,MultipartFile file,String key,Authentication auth) {
        if(file==null || file.getSize()==0 || file.getSize()>MAX_BYTES) throw error(HttpStatus.BAD_REQUEST,"Ảnh phải nhỏ hơn 5 MB");
        byte[] bytes;
        try { bytes=file.getBytes(); } catch(IOException e) { throw error(HttpStatus.BAD_REQUEST,"Không đọc được ảnh"); }
        String type=imageType(bytes,file.getContentType());
        UUID workspace=workspaceForTask(taskId),actor=(UUID)auth.getPrincipal();
        if(DemoTokenPolicy.WORKSPACE.equals(workspace)) db.queryForObject("SELECT CAST(pg_advisory_xact_lock(hashtextextended(?::text,0)) AS text)",String.class,workspace);
        String digest;
        try { digest=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes)); }
        catch(Exception e) { throw new IllegalStateException(e); }
        return idempotency.run(workspace,actor,"evidence-image:"+taskId,key,Map.of("sha256",digest,"type",type),201,()->{
            var task=db.queryForList("SELECT current_assignee_user_id,plan_status,work_status FROM task WHERE id=? AND workspace_id=? FOR UPDATE",taskId,workspace);
            if(task.isEmpty()) throw error(HttpStatus.NOT_FOUND,"Không tìm thấy việc");
            var row=task.get(0);
            if(!actor.equals(row.get("current_assignee_user_id"))) throw error(HttpStatus.FORBIDDEN,"Chỉ người phụ trách được tải ảnh");
            if(!"APPROVED".equals(row.get("plan_status")) || !List.of("TODO","IN_PROGRESS","FIX_REQUIRED","UPDATE_REQUIRED").contains(row.get("work_status")))
                throw error(HttpStatus.CONFLICT,"Việc chưa thể nộp ảnh");
            UUID imageId=UUID.randomUUID();
            UUID run=DemoTokenPolicy.WORKSPACE.equals(workspace)?db.queryForObject("SELECT run_id FROM week6_demo_state WHERE workspace_id=?",UUID.class,workspace):null;
            boolean databaseStorage=local() && (supabaseUrl.isBlank() || serviceKey.isBlank() || bucket.isBlank());
            String objectKey=databaseStorage?null:(run==null?workspace.toString():run.toString())+"/"+taskId+"/"+imageId+(type.equals("image/png")?".png":".jpg");
            if(!databaseStorage) {
                try {
                    var response=http.send(request(storageUri(objectKey,false)).header("Content-Type",type).header("x-upsert","false").POST(HttpRequest.BodyPublishers.ofByteArray(bytes)).build(),HttpResponse.BodyHandlers.discarding());
                    if(response.statusCode()<200 || response.statusCode()>=300) throw error(HttpStatus.SERVICE_UNAVAILABLE,"Không tải được ảnh, vui lòng thử lại");
                    if(TransactionSynchronizationManager.isSynchronizationActive()) TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                        @Override public void afterCompletion(int status) { if(status!=STATUS_COMMITTED) removeUploaded(objectKey); }
                    });
                } catch(InterruptedException e) { Thread.currentThread().interrupt();throw error(HttpStatus.SERVICE_UNAVAILABLE,"Không tải được ảnh, vui lòng thử lại"); }
                  catch(IOException e) { throw error(HttpStatus.SERVICE_UNAVAILABLE,"Không tải được ảnh, vui lòng thử lại"); }
            }
            db.update("INSERT INTO task_evidence_image(id,workspace_id,task_id,owner_user_id,run_id,content_type,byte_size,storage_key,local_content) VALUES(?,?,?,?,?,?,?,?,?)",
                imageId,workspace,taskId,actor,run,type,bytes.length,objectKey,databaseStorage?bytes:null);
            return Map.of("evidenceImageUrl","/api/evidence-images/"+imageId);
        });
    }
    public void validateForSubmission(UUID workspace,UUID task,UUID actor,String imageUrl) {
        if(imageUrl==null || imageUrl.length()>2048) throw error(HttpStatus.BAD_REQUEST,"Chọn ảnh minh chứng");
        if(DemoTokenPolicy.WORKSPACE.equals(workspace) && !sampleUrl.isBlank() && imageUrl.equals(sampleUrl)) {
            try { URI u=URI.create(sampleUrl); if(!"https".equalsIgnoreCase(u.getScheme()) || u.getHost()==null || u.getUserInfo()!=null) throw new IllegalArgumentException(); }
            catch(RuntimeException e) { throw error(HttpStatus.BAD_REQUEST,"Ảnh mẫu không hợp lệ"); }
            return;
        }
        String prefix="/api/evidence-images/";
        if(!imageUrl.startsWith(prefix)) throw error(HttpStatus.BAD_REQUEST,"Ảnh minh chứng không hợp lệ");
        try {
            UUID id=UUID.fromString(imageUrl.substring(prefix.length()));
            Integer count=db.queryForObject("""
                SELECT count(*) FROM task_evidence_image i LEFT JOIN week6_demo_state d ON d.workspace_id=i.workspace_id
                WHERE i.id=? AND i.workspace_id=? AND i.task_id=? AND i.owner_user_id=?
                  AND (i.run_id IS NULL AND d.workspace_id IS NULL OR i.run_id=d.run_id)
                """,Integer.class,id,workspace,task,actor);
            if(count==null || count!=1) throw new IllegalArgumentException();
        } catch(IllegalArgumentException e) { throw error(HttpStatus.BAD_REQUEST,"Ảnh không thuộc công việc này"); }
    }
    public EvidenceImage read(UUID id,Authentication auth) {
        UUID actor=(UUID)auth.getPrincipal();
        var rows=db.queryForList("""
            SELECT i.content_type,i.storage_key,i.local_content FROM task_evidence_image i
            JOIN task t ON t.id=i.task_id AND t.workspace_id=i.workspace_id
            JOIN workspace_member m ON m.workspace_id=i.workspace_id AND m.user_id=?
            LEFT JOIN week6_demo_state d ON d.workspace_id=i.workspace_id
            WHERE i.id=? AND (m.role='LEAD' OR t.current_assignee_user_id=?)
              AND (i.run_id IS NULL AND d.workspace_id IS NULL OR i.run_id=d.run_id)
            """,actor,id,actor);
        if(rows.isEmpty()) throw error(HttpStatus.NOT_FOUND,"Không tìm thấy ảnh");
        var row=rows.get(0); byte[] bytes=(byte[])row.get("local_content");
        if(bytes==null) {
            try {
                var response=http.send(request(storageUri((String)row.get("storage_key"),true)).GET().build(),HttpResponse.BodyHandlers.ofInputStream());
                try(var stream=response.body()) {
                    if(response.statusCode()!=200) throw error(HttpStatus.SERVICE_UNAVAILABLE,"Không tải được ảnh");
                    bytes=stream.readNBytes(MAX_BYTES+1);
                }
                if(bytes.length==0 || bytes.length>MAX_BYTES) throw error(HttpStatus.SERVICE_UNAVAILABLE,"Không tải được ảnh");
            } catch(InterruptedException e) { Thread.currentThread().interrupt();throw error(HttpStatus.SERVICE_UNAVAILABLE,"Không tải được ảnh"); }
              catch(IOException e) { throw error(HttpStatus.SERVICE_UNAVAILABLE,"Không tải được ảnh"); }
        }
        return new EvidenceImage(bytes,(String)row.get("content_type"));
    }
}
