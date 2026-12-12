package com.hanare.repository;

/** SQL statements used by CheckpointScheduler. */
public final class CheckpointSchedulerSql {
    private CheckpointSchedulerSql() {}
    public static final String Q1 = "SELECT id FROM workspace WHERE checkpoint_weekday IS NOT NULL";
    public static final String Q2 = "SELECT timezone_id,checkpoint_weekday,checkpoint_local_time,tl_user_id FROM workspace WHERE id=? FOR UPDATE";
    public static final String Q3 = "SELECT id,closes_at FROM checkpoint WHERE workspace_id=? AND status='OPEN' AND closes_at<=? ORDER BY closes_at";
    public static final String Q4 = "UPDATE checkpoint SET status='CLOSED',recovered_late=? WHERE id=? AND status='OPEN'";
    public static final String Q5 = "SELECT user_id FROM workspace_member WHERE workspace_id=? AND joined_at<=?";
    public static final String Q6 = "SELECT destination_key FROM workspace_slack_channel WHERE workspace_id=? AND enabled=true";
    public static final String Q7 = "INSERT INTO notification_delivery(id,workspace_id,event_key,channel,destination_key,status) VALUES(?,?,?,'SLACK',?,'PENDING') ON CONFLICT (event_key,channel,destination_key) DO NOTHING";
    public static final String Q8 = "SELECT closes_at FROM checkpoint WHERE workspace_id=? ORDER BY closes_at DESC LIMIT 1";
    public static final String Q9 = "INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status,recovered_late) VALUES(?,?,?,?,?,'CLOSED',true) ON CONFLICT(workspace_id,closes_at) DO NOTHING RETURNING id";
    public static final String Q10 = "INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json) VALUES(?,?,?,?,?,?::jsonb) ON CONFLICT (dedupe_key) DO NOTHING";
}
