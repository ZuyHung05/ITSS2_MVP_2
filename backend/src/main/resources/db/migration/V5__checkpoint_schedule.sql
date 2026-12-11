ALTER TABLE workspace ADD COLUMN timezone_id VARCHAR(64) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh';
ALTER TABLE workspace ADD COLUMN checkpoint_weekday SMALLINT;
ALTER TABLE workspace ADD COLUMN checkpoint_local_time TIME;
ALTER TABLE workspace ADD CONSTRAINT ck_checkpoint_schedule_pair CHECK ((checkpoint_weekday IS NULL) = (checkpoint_local_time IS NULL));
ALTER TABLE workspace ADD CONSTRAINT ck_checkpoint_weekday CHECK (checkpoint_weekday BETWEEN 1 AND 7);

ALTER TABLE checkpoint ADD COLUMN opens_at TIMESTAMPTZ;
ALTER TABLE checkpoint ADD COLUMN timezone_id VARCHAR(64);
WITH bounds AS (
    SELECT id, workspace_id, closes_at,
           LAG(closes_at) OVER (PARTITION BY workspace_id ORDER BY closes_at) AS previous_close
    FROM checkpoint
)
UPDATE checkpoint c SET opens_at = COALESCE(b.previous_close, c.closes_at - INTERVAL '7 days'),
                        timezone_id = w.timezone_id
FROM bounds b JOIN workspace w ON w.id = b.workspace_id WHERE c.id = b.id;
ALTER TABLE checkpoint ALTER COLUMN opens_at SET NOT NULL;
ALTER TABLE checkpoint ALTER COLUMN timezone_id SET NOT NULL;
ALTER TABLE checkpoint ADD CONSTRAINT ck_checkpoint_bounds CHECK (opens_at < closes_at);
CREATE INDEX idx_checkpoint_workspace_close ON checkpoint(workspace_id, closes_at DESC);

CREATE TABLE api_idempotency (
  workspace_id UUID NOT NULL REFERENCES workspace(id),
  actor_id UUID NOT NULL REFERENCES users(id),
  operation VARCHAR(100) NOT NULL,
  request_key VARCHAR(160) NOT NULL,
  request_hash VARCHAR(64) NOT NULL,
  response_status SMALLINT NOT NULL,
  response_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, actor_id, operation, request_key)
);

CREATE TABLE app_notification (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES workspace(id),
  recipient_user_id UUID NOT NULL REFERENCES users(id),
  type VARCHAR(48) NOT NULL,
  dedupe_key VARCHAR(240) NOT NULL UNIQUE,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read_at TIMESTAMPTZ
);
CREATE INDEX idx_notification_recipient ON app_notification(recipient_user_id, created_at DESC);

CREATE TABLE notification_delivery (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES workspace(id),
  event_key VARCHAR(240) NOT NULL,
  channel VARCHAR(24) NOT NULL,
  destination_key VARCHAR(160) NOT NULL,
  status VARCHAR(16) NOT NULL CHECK (status IN ('PENDING','SENT','FAILED','UNKNOWN')),
  attempt_count INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ,
  last_error TEXT,
  UNIQUE (event_key, channel, destination_key)
);
