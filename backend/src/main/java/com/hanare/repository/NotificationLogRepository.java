package com.hanare.repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.time.Instant;
import java.sql.Timestamp;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.support.TransactionTemplate;

@Repository
public class NotificationLogRepository {
    private final Phase2JpaRepository db;
    private final TransactionTemplate tx;
    public NotificationLogRepository(Phase2JpaRepository db,TransactionTemplate tx) { this.db=db;this.tx=tx; }
    public boolean claim(UUID id,UUID workspace,UUID recipient,String event,String key,String target,String source,boolean force,UUID run,UUID actor) {
        return Boolean.TRUE.equals(tx.execute(s -> !db.queryForList("""
            INSERT INTO notification_logs(id,workspace_id,recipient_user_id,event_type,dedup_key,target_channel,status,source,force_resend,run_id,actor_id)
            VALUES (?,?,?,?,?,?,'PENDING',?,?,?,?) ON CONFLICT DO NOTHING RETURNING id
            """,UUID.class,id,workspace,recipient,event,key,target,source,force,run,actor).isEmpty()));
    }
    public void complete(UUID id, String status,String error) {
        complete(id,status,error,null);
    }
    public void complete(UUID id,String status,String error,Instant retryAfterAt) {
        tx.executeWithoutResult(s -> db.update("UPDATE notification_logs SET status=?,error_message=?,retry_after_at=?,updated_at=now() WHERE id=?",
            status,error,retryAfterAt==null?null:Timestamp.from(retryAfterAt),id));
    }
    public List<Map<String,Object>> recent(UUID workspace) {
        return db.queryForList("""
          SELECT id,event_type AS "eventType",target_channel AS "targetChannel",status,error_message AS "errorMessage",
          source,force_resend AS "forceResend",run_id AS "runId",created_at AS "createdAt"
          FROM notification_logs WHERE workspace_id=? ORDER BY created_at DESC,id DESC LIMIT 20
          """,workspace);
    }
    public void recoverPending() {
        tx.executeWithoutResult(s -> db.update("""
            UPDATE notification_logs SET status='UNKNOWN',error_message='DELIVERY_OUTCOME_UNKNOWN',updated_at=now()
            WHERE status='PENDING' AND created_at<now()-interval '2 minutes'
            """));
    }
}
