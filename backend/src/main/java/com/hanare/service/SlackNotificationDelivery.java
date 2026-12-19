package com.hanare.service;

import com.hanare.repository.NotificationLogRepository;
import com.hanare.repository.Phase2JpaRepository;
import java.util.UUID;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SlackNotificationDelivery {
    private final Phase2JpaRepository db;
    private final NotificationLogRepository logs;
    private final SlackClient client;
    private final SlackWebhookClient webhook;
    private final org.springframework.transaction.support.TransactionTemplate transactions;
    @Value("${APP_BASE_URL:http://127.0.0.1:4200}") private String appBase;
    public SlackNotificationDelivery(Phase2JpaRepository db,NotificationLogRepository logs,SlackClient client,SlackWebhookClient webhook,
                                     org.springframework.transaction.support.TransactionTemplate transactions) {
        this.db=db;this.logs=logs;this.client=client;this.webhook=webhook;this.transactions=transactions;
    }
    public String link(UUID workspace,String path) { return appBase.replaceAll("/+$","")+path; }
    public String send(UUID workspace,UUID recipient,String event,String identity,String destination,String body,
                       String source,boolean force,UUID run,UUID actor) {
        String key=event+":"+identity+":"+String.valueOf(destination);
        UUID id=UUID.randomUUID();
        try {
            if(!logs.claim(id,workspace,recipient,event,key,destination,source,force,run,actor)) return "DUPLICATE";
            SlackClient.Result result;
            if(destination==null||destination.isBlank()) result=new SlackClient.Result("SKIPPED","DESTINATION_MISSING");
            else result=client.postMessage(destination,body);
            logs.complete(id,result.status(),result.error(),result.retryAfterAt());
            return result.status();
        } catch(Exception ex) {
            try { logs.complete(id,"UNKNOWN","DELIVERY_OUTCOME_UNKNOWN"); } catch(Exception ignored) {}
            return "UNKNOWN";
        }
    }
    public String personal(UUID workspace,UUID recipient,String event,String identity,String body,String source) {
        try {
            body=body.replace(" /workspaces/"," "+appBase.replaceAll("/+$","")+"/workspaces/")
                .replace(" /my-tasks?"," "+appBase.replaceAll("/+$","")+"/my-tasks?")
                .replace(" /support-workspace?"," "+appBase.replaceAll("/+$","")+"/support-workspace?");
            var member=db.queryForList("""
                SELECT wm.slack_user_id,wm.role,u.display_name,w.slack_channel_id,w.slack_enabled
                FROM workspace_member wm JOIN users u ON u.id=wm.user_id JOIN workspace w ON w.id=wm.workspace_id
                WHERE wm.workspace_id=? AND wm.user_id=?
                """,workspace,recipient);
            if(member.isEmpty()) return "SKIPPED";
            var row=member.get(0);
            String destination=(String)row.get("slack_user_id");
            String message=body;
            if(destination==null||destination.isBlank()) {
                destination=(String)row.get("slack_channel_id");
                message="Gửi "+row.get("display_name")+": "+body;
            }
            if(!Boolean.TRUE.equals(row.get("slack_enabled"))) destination=null;
            return send(workspace,recipient,event,identity,destination,message,source,false,UUID.randomUUID(),null);
        } catch(Exception ex) { return "UNKNOWN"; }
    }
    public String supportOpened(UUID workspace,UUID run,UUID post,int round,String title,Instant deadline,Instant target) {
        try {
            return transactions.execute(status->{
                db.queryForObject("SELECT CAST(pg_advisory_xact_lock(hashtextextended(?::text,0)) AS text)",String.class,workspace);
                Integer current=db.queryForObject("SELECT count(*) FROM week6_demo_state WHERE workspace_id=? AND run_id=?",Integer.class,workspace,run);
                if(current==null || current!=1) return "SKIPPED";
                String event="SUPPORT_POST_OPENED", key=event+":"+run+":"+post+":"+round+":WEBHOOK";
                UUID id=UUID.randomUUID();
                if(!logs.claim(id,workspace,null,event,key,"WEBHOOK","EVENT",false,run,null)) return "DUPLICATE";
                var format=DateTimeFormatter.ofPattern("dd/MM HH:mm").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));
                String safeTitle=title.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;").replace('\n',' ').replace('\r',' ');
                String times=target.isAfter(deadline)?"Hạn cũ "+format.format(deadline)+" · Hạn xử lý "+format.format(target):"Hạn "+format.format(deadline);
                String url=appBase.replaceAll("/+$","")+"/support-workspace?workspaceId="+workspace+"&postId="+post;
                var outcome=webhook.send(workspace,"Cần hỗ trợ · "+safeTitle+" · "+times+" · +10% · <"+url+"|Mở khu hỗ trợ>");
                logs.complete(id,outcome.status(),outcome.error());
                return outcome.status();
            });
        } catch(Exception ex) { return "UNKNOWN"; }
    }
}
