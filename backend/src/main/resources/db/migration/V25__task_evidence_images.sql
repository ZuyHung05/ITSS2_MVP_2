CREATE TABLE task_evidence_image (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL,
    task_id UUID NOT NULL,
    owner_user_id UUID NOT NULL REFERENCES users(id),
    run_id UUID,
    content_type VARCHAR(20) NOT NULL CHECK (content_type IN ('image/png','image/jpeg')),
    byte_size INTEGER NOT NULL CHECK (byte_size BETWEEN 1 AND 5242880),
    storage_key TEXT,
    local_content BYTEA,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY(task_id,workspace_id) REFERENCES task(id,workspace_id) ON DELETE CASCADE,
    CHECK ((storage_key IS NULL) <> (local_content IS NULL))
);
CREATE INDEX idx_task_evidence_image_task ON task_evidence_image(task_id,owner_user_id);
