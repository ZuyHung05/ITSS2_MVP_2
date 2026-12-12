-- V13/V14 may already be applied. This migration only extends them.
ALTER TABLE support_post ADD COLUMN target_deadline_at TIMESTAMPTZ;
ALTER TABLE support_offer ADD COLUMN scope_snapshot JSONB;
ALTER TABLE support_offer DROP CONSTRAINT support_offer_status_check;
ALTER TABLE support_offer ADD CONSTRAINT support_offer_status_check CHECK (status IN ('PENDING','WITHDRAWN','SELECTED','NOT_SELECTED','STALE'));
ALTER TABLE support_event ADD COLUMN event_key VARCHAR(240);
CREATE UNIQUE INDEX uq_support_event_key ON support_event(event_key) WHERE event_key IS NOT NULL;
ALTER TABLE task_deadline_event ADD COLUMN source_handoff_id UUID REFERENCES task_handoff(id);
ALTER TABLE task_deadline_event DROP CONSTRAINT task_deadline_event_kind_check;
ALTER TABLE task_deadline_event ADD CONSTRAINT task_deadline_event_kind_check CHECK (kind IN ('PLAN_APPROVED','FOLLOW_UP','HANDOFF'));
CREATE INDEX idx_handoff_task_latest ON task_handoff(task_id,confirmed_at DESC,id DESC);
CREATE INDEX idx_offer_post_round ON support_offer(post_id,round_no,status);

CREATE FUNCTION guard_task_points() RETURNS trigger AS $$
DECLARE total NUMERIC(7,4);
BEGIN
  -- Serialize all budget writes per Workspace. Never create a second project fund.
  PERFORM 1 FROM workspace WHERE id=NEW.workspace_id FOR UPDATE;
  IF TG_OP='UPDATE' AND NEW.points_percent IS DISTINCT FROM OLD.points_percent
     AND (EXISTS(SELECT 1 FROM support_post WHERE task_id=OLD.id)
          OR EXISTS(SELECT 1 FROM point_ledger WHERE task_id=OLD.id)) THEN
    RAISE EXCEPTION 'POINTS_FIXED_AFTER_SUPPORT';
  END IF;
  SELECT COALESCE(SUM(points_percent),0) INTO total FROM task
   WHERE workspace_id=NEW.workspace_id AND id<>NEW.id;
  IF total+NEW.points_percent>100 THEN
    RAISE EXCEPTION 'POINT_BUDGET_EXCEEDED';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_guard_task_points BEFORE INSERT OR UPDATE OF points_percent ON task
FOR EACH ROW EXECUTE FUNCTION guard_task_points();
