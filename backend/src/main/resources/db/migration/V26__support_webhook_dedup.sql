-- A support-open event is never sent twice, including after skipped or failed attempts.
CREATE UNIQUE INDEX uq_support_post_opened_notification
ON notification_logs(workspace_id,dedup_key)
WHERE event_type='SUPPORT_POST_OPENED' AND NOT force_resend;
