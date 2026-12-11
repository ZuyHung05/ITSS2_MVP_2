ALTER TABLE task_review ADD COLUMN next_deadline_at TIMESTAMPTZ;
CREATE INDEX idx_review_reviewer_time ON task_review(reviewer_id,reviewed_at DESC);
