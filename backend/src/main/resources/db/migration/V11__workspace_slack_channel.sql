CREATE TABLE workspace_slack_channel (
  workspace_id UUID PRIMARY KEY REFERENCES workspace(id) ON DELETE CASCADE,
  destination_key VARCHAR(160) NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  configured_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
