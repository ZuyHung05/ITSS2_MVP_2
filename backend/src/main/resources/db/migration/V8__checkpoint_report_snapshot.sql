ALTER TABLE checkpoint_report ADD COLUMN closed_at TIMESTAMPTZ;
ALTER TABLE checkpoint_report ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE checkpoint_report ADD COLUMN required_task_ids_at_submit JSONB;
ALTER TABLE checkpoint_report ADD COLUMN acknowledged_task_ids JSONB;
CREATE INDEX idx_report_checkpoint_status ON checkpoint_report(checkpoint_id,status);

ALTER TABLE checkpoint_report_task ADD COLUMN effective_deadline_at TIMESTAMPTZ;
ALTER TABLE checkpoint_report_task ADD COLUMN assignee_user_id UUID REFERENCES users(id);
ALTER TABLE checkpoint_report_task ADD COLUMN work_status_at_close VARCHAR(24);
ALTER TABLE checkpoint_report_task ADD COLUMN submission_id UUID REFERENCES task_submission(id);
ALTER TABLE checkpoint_report_task ADD COLUMN captured_at TIMESTAMPTZ;
ALTER TABLE checkpoint_report_task ADD COLUMN plan_snapshot JSONB;
ALTER TABLE checkpoint_report_task ADD COLUMN declared_state VARCHAR(16)
  CHECK (declared_state IN ('HAS_RESULT','NOT_FINISHED'));
ALTER TABLE checkpoint_report_task ADD COLUMN blocker_note TEXT;

-- Legacy V2 report rows intentionally retain NULL snapshot fields.
