ALTER TABLE help_request ADD COLUMN requested_support TEXT;
ALTER TABLE help_request ADD COLUMN resolved_at TIMESTAMPTZ;
ALTER TABLE help_request ADD COLUMN resolved_by UUID REFERENCES users(id);
CREATE UNIQUE INDEX uq_open_help_request ON help_request(task_id,requester_id) WHERE status='OPEN';
