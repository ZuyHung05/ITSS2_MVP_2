package com.hanare;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

@Component
public class SlackDeliveryWorker {
    private static final Logger log=LoggerFactory.getLogger(SlackDeliveryWorker.class);
    private final Phase2JpaRepository db;private final TransactionTemplate transactions;private final Environment environment;
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    public SlackDeliveryWorker(Phase2JpaRepository db,TransactionTemplate transactions,Environment environment){this.db=db;this.transactions=transactions;this.environment=environment;}
    @Scheduled(fixedDelayString="${checkpoint.slack-delivery-delay-ms:30000}")
    public void tick(){
        List<UUID> ids=db.queryForList("SELECT id FROM notification_delivery WHERE channel='SLACK' AND (status='PENDING' OR (status='FAILED' AND next_attempt_at<=now())) ORDER BY next_attempt_at NULLS FIRST LIMIT 100",UUID.class);
        for(UUID id:ids)try{transactions.executeWithoutResult(status->deliver(id));}catch(RuntimeException ex){log.error("Slack delivery {} failed",id,ex);}
    }
    void deliver(UUID id){
        var rows=db.queryForList("SELECT d.*,c.closes_at FROM notification_delivery d JOIN checkpoint c ON d.event_key='checkpoint:'||c.id::text||':reminder' WHERE d.id=? FOR UPDATE OF d",id);
        if(rows.isEmpty())return;Map<String,Object> row=rows.get(0);
        String status=(String)row.get("status");
        if(!"PENDING".equals(status)&&!("FAILED".equals(status)&&row.get("next_attempt_at")!=null&& !((java.sql.Timestamp)row.get("next_attempt_at")).toInstant().isAfter(Instant.now())))return;
        if(!((java.sql.Timestamp)row.get("closes_at")).toInstant().isAfter(Instant.now())){db.update("UPDATE notification_delivery SET status='FAILED',next_attempt_at=NULL,last_error='CHECKPOINT_CLOSED' WHERE id=?",id);return;}
        UUID workspace=(UUID)row.get("workspace_id");int attempt=((Number)row.get("attempt_count")).intValue()+1;
        int code;
        try{code=send(workspace,(String)row.get("destination_key"));}
        catch(Exception ex){mark(id,"UNKNOWN",attempt,null,"DELIVERY_OUTCOME_UNKNOWN");return;}
        if(code>=200&&code<300)mark(id,"SENT",attempt,null,null);
        else mark(id,"FAILED",attempt,Instant.now().plusSeconds(Math.min(3600,60L*attempt)),"HTTP_"+code);
    }
    int send(UUID workspace,String destination) throws Exception {
        if(environment.acceptsProfiles(Profiles.of("dev","test"))){log.info("Fake Slack reminder for workspace {} destination {}",workspace,destination);return 200;}
        String key="SLACK_WEBHOOK_"+workspace.toString().replace("-","").toUpperCase();
        String webhook=System.getenv(key);
        if(webhook==null||webhook.isBlank())return 503;
        var request=HttpRequest.newBuilder(URI.create(webhook)).timeout(Duration.ofSeconds(5)).header("Content-Type","application/json")
            .POST(HttpRequest.BodyPublishers.ofString("{\"text\":\"Hanare: Checkpoint sắp chốt sau 6 giờ. Vui lòng hoàn thành báo cáo tuần.\"}")).build();
        return http.send(request,HttpResponse.BodyHandlers.discarding()).statusCode();
    }
    private void mark(UUID id,String status,int attempt,Instant next,String error){
        db.update("UPDATE notification_delivery SET status=?,attempt_count=?,next_attempt_at=?,last_error=? WHERE id=?",status,attempt,next==null?null:java.sql.Timestamp.from(next),error,id);
    }
}
