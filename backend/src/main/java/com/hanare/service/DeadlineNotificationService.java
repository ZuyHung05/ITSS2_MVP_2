package com.hanare.service;

import com.hanare.repository.Phase2JpaRepository;
import com.hanare.security.DemoTokenPolicy;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class DeadlineNotificationService {
    private final Phase2JpaRepository db;
    private final SlackNotificationDelivery delivery;
    public DeadlineNotificationService(Phase2JpaRepository db,SlackNotificationDelivery delivery) {
        this.db=db;this.delivery=delivery;
    }
    public Map<String,Object> scan(UUID workspace,Instant now,String source,boolean force,UUID actor) {
        UUID run=UUID.randomUUID();
        if (DemoTokenPolicy.WORKSPACE.equals(workspace)) {
            return Map.of("runId",run,"forceResend",force,"sent",0,"duplicates",0,"skipped",0,"failed",0,"unknown",0);
        }
        Map<String,Integer> counts=new HashMap<>();
        for(String name:new String[]{"SENT","DUPLICATE","SKIPPED","FAILED","UNKNOWN"}) counts.put(name,0);
        var settings=db.queryForMap("SELECT slack_enabled,slack_channel_id,timezone_id FROM workspace WHERE id=?",workspace);
        String channel=Boolean.TRUE.equals(settings.get("slack_enabled"))?(String)settings.get("slack_channel_id"):null;
        ZoneId zone=ZoneId.of((String)settings.get("timezone_id"));
        var tasks=db.queryForList("""
            SELECT t.id,t.title,t.current_deadline_at,t.current_assignee_user_id,u.display_name,wm.slack_user_id
            FROM task t JOIN users u ON u.id=t.current_assignee_user_id
            JOIN workspace_member wm ON wm.workspace_id=t.workspace_id AND wm.user_id=t.current_assignee_user_id
            WHERE t.workspace_id=? AND t.plan_status='APPROVED' AND t.work_status NOT IN ('SUBMITTED','DONE')
              AND t.current_deadline_at<? ORDER BY t.current_deadline_at,t.id
            """,workspace,Timestamp.from(now));
        for(var t:tasks) {
            String identity=t.get("id")+":"+t.get("current_deadline_at")+":"+t.get("current_assignee_user_id");
            String body="Công việc quá hạn: "+t.get("title")+" · "+t.get("display_name")+" · hạn "+format(((Timestamp)t.get("current_deadline_at")).toInstant(),zone)
                +" "+delivery.link(workspace,"/workspaces/"+workspace+"/dashboard?taskId="+t.get("id"));
            String dm=(String)t.get("slack_user_id");
            if(dm!=null&&!dm.isBlank()) count(counts,delivery.send(workspace,(UUID)t.get("current_assignee_user_id"),"TASK_OVERDUE",identity,dm,body,source,force,run,actor));
            count(counts,delivery.send(workspace,(UUID)t.get("current_assignee_user_id"),"TASK_OVERDUE",identity,channel,body,source,force,run,actor));
        }
        var checkpoints=db.queryForList("""
            SELECT c.id,c.closes_at,c.opens_at,count(DISTINCT t.id) AS remaining
            FROM checkpoint c LEFT JOIN task t ON t.workspace_id=c.workspace_id AND t.current_deadline_at>c.opens_at
              AND t.current_deadline_at<=c.closes_at AND t.plan_status='APPROVED' AND t.work_status<>'DONE'
            WHERE c.workspace_id=? AND c.status='OPEN' AND c.opens_at<=?
            GROUP BY c.id,c.closes_at,c.opens_at ORDER BY c.closes_at
            """,workspace,Timestamp.from(now));
        for(var c:checkpoints) {
            Instant close=((Timestamp)c.get("closes_at")).toInstant();
            long seconds=Duration.between(now,close).getSeconds();
            boolean soon=seconds>0&&seconds<=86400;
            boolean overdue=seconds<0&&((Number)c.get("remaining")).longValue()>0;
            if(!soon&&!overdue) continue;
            String event=soon?"CHECKPOINT_DUE_SOON":"CHECKPOINT_OVERDUE";
            long minutes=Math.abs(seconds)/60;
            String body="Kỳ báo cáo chốt "+format(close,zone)+" · "+(soon?"còn ":"đã trễ ")
                +(minutes/60)+" giờ "+(minutes%60)+" phút · "+c.get("remaining")+" việc chưa hoàn thành "
                +delivery.link(workspace,"/workspaces/"+workspace+"/dashboard?checkpointId="+c.get("id"));
            count(counts,delivery.send(workspace,null,event,c.get("id")+":"+close,channel,body,source,force,run,actor));
        }
        return Map.of("runId",run,"forceResend",force,"sent",counts.get("SENT"),"duplicates",counts.get("DUPLICATE"),
            "skipped",counts.get("SKIPPED"),"failed",counts.get("FAILED"),"unknown",counts.get("UNKNOWN"));
    }
    private static void count(Map<String,Integer> counts,String status) { counts.merge(status,1,Integer::sum); }
    private static String format(Instant instant,ZoneId zone) {
        return DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm z").withZone(zone).format(instant);
    }
}
