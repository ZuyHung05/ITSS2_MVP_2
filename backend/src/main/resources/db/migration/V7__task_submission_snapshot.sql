ALTER TABLE task_submission ADD COLUMN plan_snapshot JSONB;
ALTER TABLE task_submission ADD COLUMN deadline_at_submission TIMESTAMPTZ;
CREATE INDEX idx_submission_task_time ON task_submission(task_id,submitted_at DESC);
CREATE INDEX idx_submission_checkpoint_task ON task_submission(checkpoint_id,task_id);

-- V2 rows remain explicitly legacy: NULL snapshots mean historical details are
-- unavailable, rather than silently using the task's current plan.
