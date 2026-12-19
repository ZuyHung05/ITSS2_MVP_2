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


import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

@Component
public class CheckpointScheduler {
    @Autowired(required=false) private DeadlineNotificationService slackDeadlines;
    private static final Logger log = LoggerFactory.getLogger(CheckpointScheduler.class);
    private final Phase2JpaRepository db;
    private final TransactionTemplate transactions;
    private final CheckpointController checkpoints;
    private final CheckpointReportController reports;
    private final Clock clock;

    @Autowired public CheckpointScheduler(Phase2JpaRepository db, TransactionTemplate transactions, CheckpointController checkpoints, CheckpointReportController reports) {
        this(db, transactions, checkpoints, reports, Clock.systemUTC());
    }
    public CheckpointScheduler(Phase2JpaRepository db, TransactionTemplate transactions, CheckpointController checkpoints, CheckpointReportController reports, Clock clock) {
        this.db=db; this.transactions=transactions; this.checkpoints=checkpoints; this.reports=reports; this.clock=clock;
    }

    @Scheduled(fixedDelayString = "${checkpoint.scheduler-delay-ms:60000}")
    public void tick() {
        List<UUID> workspaces = db.queryForList(CheckpointSchedulerSql.Q1, UUID.class);
        for (UUID id: workspaces) {
            try { if(slackDeadlines!=null) slackDeadlines.scan(id,clock.instant(),"SCHEDULER",false,null); }
            catch(RuntimeException ex) { log.warn("Slack deadline scan failed for workspace {}",id); }
            try { transactions.executeWithoutResult(status -> processWorkspace(id)); }
            catch (RuntimeException ex) { log.error("Checkpoint scheduler failed for workspace {}", id, ex); }
        }
    }

    public void processWorkspace(UUID workspaceId) {
        Map<String,Object> w = db.queryForMap(CheckpointSchedulerSql.Q2, workspaceId);
        Instant now=clock.instant();
        List<Map<String,Object>> expired=db.queryForList(CheckpointSchedulerSql.Q3, workspaceId,Timestamp.from(now));
        for (Map<String,Object> c:expired) {
            UUID checkpointId=(UUID)c.get("id");
            boolean recoveredLate=((Timestamp)c.get("closes_at")).toInstant().isBefore(now.minusSeconds(60));
            if(recoveredLate) reports.markRecoveredLate(checkpointId,now);
            else reports.captureAtClose(workspaceId,checkpointId,now);
            db.update(CheckpointSchedulerSql.Q4,recoveredLate,checkpointId);
            UUID tl=(UUID)w.get("tl_user_id");
            notify(workspaceId,tl,"CHECKPOINT_CLOSED", "checkpoint:"+checkpointId+":close-summary:"+tl, "{\"checkpointId\":\""+checkpointId+"\"}");
        }
        if (w.get("checkpoint_weekday")==null) return;
        recoverSkipped(workspaceId,(UUID)w.get("tl_user_id"),ZoneId.of((String)w.get("timezone_id")),now);
        Map<String,Object> current=checkpoints.currentUnlocked(workspaceId, ZoneId.of((String)w.get("timezone_id")), ((Number)w.get("checkpoint_weekday")).intValue(), ((java.sql.Time)w.get("checkpoint_local_time")).toLocalTime(),now);
        UUID checkpointId=(UUID)current.get("id");
        Instant closesAt=((Timestamp)current.get("closesAt")).toInstant();
        if (!now.isBefore(closesAt.minusSeconds(6*3600)) || !now.isBefore(closesAt)) {
            if (now.isBefore(closesAt)) {
                List<UUID> members=db.queryForList(CheckpointSchedulerSql.Q5,UUID.class,workspaceId,Timestamp.from(closesAt));
                for(UUID member:members) notify(workspaceId,member,"CHECKPOINT_REMINDER", "checkpoint:"+checkpointId+":reminder:"+member, "{\"checkpointId\":\""+checkpointId+"\"}");
                var slack=db.queryForList(CheckpointSchedulerSql.Q6,String.class,workspaceId);
                if(!slack.isEmpty()) db.update(CheckpointSchedulerSql.Q7,UUID.randomUUID(),workspaceId,"checkpoint:"+checkpointId+":reminder",slack.get(0));
            }
        }
    }

    private void recoverSkipped(UUID workspace,UUID lead,ZoneId zone,Instant now){
        var last=db.queryForList(CheckpointSchedulerSql.Q8,Timestamp.class,workspace);
        if(last.isEmpty())return;
        ZonedDateTime close=last.get(0).toInstant().atZone(zone);
        for(int count=0;count<104;count++){
            ZonedDateTime next=close.plusWeeks(1);
            if(next.toInstant().isAfter(now))break;
            UUID id=UUID.randomUUID();
            var created=db.queryForList(CheckpointSchedulerSql.Q9,UUID.class,id,workspace,Timestamp.from(close.toInstant()),Timestamp.from(next.toInstant()),zone.getId());
            if(!created.isEmpty()){
                notify(workspace,lead,"CHECKPOINT_CLOSED","checkpoint:"+id+":close-summary:"+lead,"{\"checkpointId\":\""+id+"\",\"recoveredLate\":true}");
            }
            close=next;
        }
    }

    private void notify(UUID workspaceId,UUID recipient,String type,String key,String payload) {
        db.update(CheckpointSchedulerSql.Q10,UUID.randomUUID(),workspaceId,recipient,type,key,payload);
    }
}
