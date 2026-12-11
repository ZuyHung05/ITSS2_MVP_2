ALTER TABLE task ADD COLUMN version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE task_plan_revision ADD COLUMN proposed_title VARCHAR(255);
ALTER TABLE task_plan_revision ADD COLUMN proposed_expected_output TEXT;
ALTER TABLE task_plan_revision ADD COLUMN proposed_start_at TIMESTAMPTZ;
ALTER TABLE task_plan_revision ADD COLUMN proposed_difficulty VARCHAR(8);
ALTER TABLE task_plan_revision ADD COLUMN submitted_by UUID REFERENCES users(id);
ALTER TABLE task_plan_revision ADD COLUMN reviewed_by UUID REFERENCES users(id);
ALTER TABLE task_plan_revision ADD COLUMN reviewed_at TIMESTAMPTZ;
ALTER TABLE task_plan_revision ADD COLUMN base_version BIGINT;
ALTER TABLE task_plan_revision ADD COLUMN baseline_json JSONB;
ALTER TABLE task_plan_revision ADD COLUMN is_migration_baseline BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX uq_pending_plan_revision ON task_plan_revision(task_id) WHERE status='PENDING_APPROVAL';

CREATE TABLE task_deadline_event (
  id UUID PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES task(id),
  old_deadline_at TIMESTAMPTZ NOT NULL,
  new_deadline_at TIMESTAMPTZ NOT NULL,
  kind VARCHAR(24) NOT NULL CHECK (kind IN ('PLAN_APPROVED','FOLLOW_UP')),
  actor_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  note TEXT,
  source_revision_id UUID REFERENCES task_plan_revision(id),
  source_review_id UUID REFERENCES task_review(id)
);
CREATE INDEX idx_deadline_event_task_time ON task_deadline_event(task_id, created_at DESC);

-- V1 validated against the initial deadline. After approval the effective deadline
-- may move, while deadline_at remains the original audit value.
DO $$
DECLARE constraint_name TEXT;
BEGIN
  SELECT c.conname INTO constraint_name
    FROM pg_constraint c
    WHERE c.conrelid='task'::regclass AND c.contype='c'
      AND pg_get_constraintdef(c.oid) LIKE '%start_at <= deadline_at%';
  IF constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE task DROP CONSTRAINT %I', constraint_name);
  END IF;
END $$;
ALTER TABLE task ADD CONSTRAINT ck_task_start_before_effective_deadline CHECK (start_at <= current_deadline_at);

-- Mark imported, incomplete history explicitly; never invent a reviewer or approval time.
INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,
  proposed_expected_output,proposed_start_at,proposed_deadline_at,proposed_difficulty,
  status,base_version,baseline_json,is_migration_baseline)
SELECT gen_random_uuid(),t.id,t.title,t.description,t.expected_output,t.start_at,
       t.current_deadline_at,t.difficulty,'APPROVED',0,
       jsonb_build_object('title',t.title,'description',t.description,
         'expectedOutput',t.expected_output,'startAt',t.start_at,
         'deadlineAt',t.current_deadline_at,'difficulty',t.difficulty),true
FROM task t WHERE t.plan_status='APPROVED';

UPDATE task_plan_revision r SET
  proposed_title=COALESCE(r.proposed_title,t.title),
  proposed_description=COALESCE(r.proposed_description,t.description),
  proposed_expected_output=COALESCE(r.proposed_expected_output,t.expected_output),
  proposed_start_at=COALESCE(r.proposed_start_at,t.start_at),
  proposed_difficulty=COALESCE(r.proposed_difficulty,t.difficulty),
  base_version=COALESCE(r.base_version,0),
  baseline_json=COALESCE(r.baseline_json,
    jsonb_build_object('title',t.title,'description',t.description,
      'expectedOutput',t.expected_output,'startAt',t.start_at,
      'deadlineAt',t.current_deadline_at,'difficulty',t.difficulty)),
  is_migration_baseline=true
FROM task t WHERE r.task_id=t.id;
