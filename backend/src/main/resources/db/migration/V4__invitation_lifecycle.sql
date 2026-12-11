ALTER TABLE workspace_invitation ADD COLUMN responded_at TIMESTAMPTZ;
CREATE INDEX idx_invitation_workspace_status ON workspace_invitation(workspace_id, status);
