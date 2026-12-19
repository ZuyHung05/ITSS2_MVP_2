ALTER TABLE workspace ADD COLUMN slack_enabled BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE workspace ADD COLUMN slack_channel_id VARCHAR(64);
ALTER TABLE workspace_member ADD COLUMN slack_user_id VARCHAR(64);
CREATE TABLE notification_logs (
 id UUID PRIMARY KEY,
 workspace_id UUID NOT NULL REFERENCES workspace(id) ON DELETE CASCADE,
 recipient_user_id UUID REFERENCES users(id),
 event_type VARCHAR(40) NOT NULL,
 dedup_key TEXT NOT NULL,
 target_channel VARCHAR(64),
 status VARCHAR(12) NOT NULL CHECK (status IN ('PENDING','SENT','FAILED','SKIPPED','UNKNOWN')),
 error_message TEXT,
 source VARCHAR(12) NOT NULL CHECK (source IN ('EVENT','SCHEDULER','MANUAL','TEST')),
 force_resend BOOLEAN NOT NULL DEFAULT false,
 run_id UUID NOT NULL,
 actor_id UUID REFERENCES users(id),
 retry_after_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (NOT force_resend OR (source='MANUAL' AND actor_id IS NOT NULL))
);
CREATE UNIQUE INDEX uq_notification_normal ON notification_logs(workspace_id,dedup_key) WHERE NOT force_resend AND status IN ('PENDING','SENT','UNKNOWN');
CREATE UNIQUE INDEX uq_notification_demo ON notification_logs(workspace_id,run_id,dedup_key) WHERE force_resend;
CREATE INDEX idx_notification_logs_recent ON notification_logs(workspace_id,created_at DESC,id DESC);
