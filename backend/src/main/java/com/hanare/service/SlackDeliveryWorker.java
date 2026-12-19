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


import java.io.IOException;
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
    private final SlackWebhookClient webhook;
    @org.springframework.beans.factory.annotation.Autowired
    public SlackDeliveryWorker(Phase2JpaRepository db,TransactionTemplate transactions,Environment environment,SlackWebhookClient webhook){this.db=db;this.transactions=transactions;this.environment=environment;this.webhook=webhook;}
    public SlackDeliveryWorker(Phase2JpaRepository db,TransactionTemplate transactions,Environment environment){this(db,transactions,environment,new SlackWebhookClient(environment,new com.fasterxml.jackson.databind.ObjectMapper()));}
    @Scheduled(fixedDelayString="${checkpoint.slack-delivery-delay-ms:30000}")
    public void tick(){
        List<UUID> ids=db.queryForList(SlackDeliveryWorkerSql.Q1,UUID.class);
        for(UUID id:ids)try{transactions.executeWithoutResult(status->deliver(id));}catch(RuntimeException ex){log.error("Slack delivery {} failed",id,ex);}
    }
    public void deliver(UUID id){
        var rows=db.queryForList(SlackDeliveryWorkerSql.Q2,id);
        if(rows.isEmpty())return;Map<String,Object> row=rows.get(0);
        String status=(String)row.get("status");
        if(!"PENDING".equals(status)&&!("FAILED".equals(status)&&row.get("next_attempt_at")!=null&& !((java.sql.Timestamp)row.get("next_attempt_at")).toInstant().isAfter(Instant.now())))return;
        if(!((java.sql.Timestamp)row.get("closes_at")).toInstant().isAfter(Instant.now())){db.update(SlackDeliveryWorkerSql.Q3,id);return;}
        UUID workspace=(UUID)row.get("workspace_id");int attempt=((Number)row.get("attempt_count")).intValue()+1;
        int code;
        try{code=send(workspace,(String)row.get("destination_key"));}
        catch(Exception ex){mark(id,"UNKNOWN",attempt,null,"DELIVERY_OUTCOME_UNKNOWN");return;}
        if(code>=200&&code<300)mark(id,"SENT",attempt,null,null);
        else mark(id,"FAILED",attempt,Instant.now().plusSeconds(Math.min(3600,60L*attempt)),"HTTP_"+code);
    }
    protected int send(UUID workspace,String destination) throws Exception {
        if(environment.acceptsProfiles(Profiles.of("dev","test"))){log.info("Fake Slack reminder for workspace {} destination {}",workspace,destination);return 200;}
        var result=webhook.send(workspace,"Hanare: Kỳ báo cáo sắp chốt sau 6 giờ. Vui lòng hoàn thành báo cáo tuần.");
        if("SKIPPED".equals(result.status())) return 503;
        if(result.httpCode()==null) throw new IOException("Không xác định kết quả gửi");
        return result.httpCode();
    }
    private void mark(UUID id,String status,int attempt,Instant next,String error){
        db.update(SlackDeliveryWorkerSql.Q4,status,attempt,next==null?null:java.sql.Timestamp.from(next),error,id);
    }
}
