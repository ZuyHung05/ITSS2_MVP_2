package com.hanare.repository;

/** SQL statements used by SlackDeliveryWorker. */
public final class SlackDeliveryWorkerSql {
    private SlackDeliveryWorkerSql() {}
    public static final String Q1 = "SELECT id FROM notification_delivery WHERE channel='SLACK' AND (status='PENDING' OR (status='FAILED' AND next_attempt_at<=now())) ORDER BY next_attempt_at NULLS FIRST LIMIT 100";
    public static final String Q2 = "SELECT d.*,c.closes_at FROM notification_delivery d JOIN checkpoint c ON d.event_key='checkpoint:'||c.id::text||':reminder' WHERE d.id=? FOR UPDATE OF d";
    public static final String Q3 = "UPDATE notification_delivery SET status='FAILED',next_attempt_at=NULL,last_error='CHECKPOINT_CLOSED' WHERE id=?";
    public static final String Q4 = "UPDATE notification_delivery SET status=?,attempt_count=?,next_attempt_at=?,last_error=? WHERE id=?";
}
