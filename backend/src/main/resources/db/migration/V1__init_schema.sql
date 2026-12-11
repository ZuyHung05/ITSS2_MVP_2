CREATE TABLE app_user (
    id UUID PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(120) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE workspace (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    tl_user_id UUID NOT NULL REFERENCES app_user(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE workspace_member (
    workspace_id UUID NOT NULL REFERENCES workspace(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES app_user(id),
    role VARCHAR(16) NOT NULL CHECK (role IN ('LEAD', 'MEMBER')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (workspace_id, user_id)
);
CREATE UNIQUE INDEX uq_workspace_lead ON workspace_member(workspace_id) WHERE role = 'LEAD';

CREATE FUNCTION add_workspace_lead() RETURNS trigger AS $$
BEGIN
    INSERT INTO workspace_member(workspace_id, user_id, role) VALUES (NEW.id, NEW.tl_user_id, 'LEAD');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_add_workspace_lead AFTER INSERT ON workspace
FOR EACH ROW EXECUTE FUNCTION add_workspace_lead();

CREATE FUNCTION protect_workspace_lead() RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'DELETE' AND OLD.role = 'LEAD'
       AND EXISTS (SELECT 1 FROM workspace WHERE id = OLD.workspace_id) THEN
        RAISE EXCEPTION 'Workspace requires a TL';
    END IF;
    IF TG_OP = 'UPDATE' AND OLD.role = 'LEAD'
       AND (NEW.role <> 'LEAD' OR NEW.user_id <> OLD.user_id OR NEW.workspace_id <> OLD.workspace_id) THEN
        RAISE EXCEPTION 'Workspace requires a TL';
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_protect_workspace_lead BEFORE UPDATE OR DELETE ON workspace_member
FOR EACH ROW EXECUTE FUNCTION protect_workspace_lead();

CREATE FUNCTION prevent_tl_change() RETURNS trigger AS $$
BEGIN
    IF NEW.tl_user_id <> OLD.tl_user_id THEN
        RAISE EXCEPTION 'TL transfer requires an explicit workflow';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_prevent_tl_change BEFORE UPDATE OF tl_user_id ON workspace
FOR EACH ROW EXECUTE FUNCTION prevent_tl_change();

CREATE TABLE workspace_invitation (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspace(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(16) NOT NULL CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'REVOKED', 'EXPIRED')),
    invited_by UUID NOT NULL REFERENCES app_user(id),
    accepted_by UUID REFERENCES app_user(id),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_pending_invitation ON workspace_invitation(workspace_id, lower(email)) WHERE status = 'PENDING';

CREATE TABLE module (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspace(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    assignee_user_id UUID NOT NULL REFERENCES app_user(id),
    UNIQUE (id, workspace_id)
);

CREATE TABLE checkpoint (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspace(id) ON DELETE CASCADE,
    closes_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(16) NOT NULL CHECK (status IN ('OPEN', 'CLOSED')),
    UNIQUE (id, workspace_id),
    UNIQUE (workspace_id, closes_at)
);

CREATE TABLE task (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspace(id) ON DELETE CASCADE,
    module_id UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    expected_output TEXT NOT NULL DEFAULT '',
    start_at TIMESTAMPTZ NOT NULL,
    deadline_at TIMESTAMPTZ NOT NULL,
    current_deadline_at TIMESTAMPTZ NOT NULL,
    difficulty VARCHAR(8) NOT NULL CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    plan_status VARCHAR(24) NOT NULL CHECK (plan_status IN ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REVISION_REQUIRED')),
    work_status VARCHAR(24) NOT NULL CHECK (work_status IN ('TODO', 'IN_PROGRESS', 'SUBMITTED', 'FIX_REQUIRED', 'UPDATE_REQUIRED', 'DONE')),
    original_assignee_user_id UUID NOT NULL REFERENCES app_user(id),
    current_assignee_user_id UUID NOT NULL REFERENCES app_user(id),
    points_percent NUMERIC(7,4) NOT NULL DEFAULT 0 CHECK (points_percent >= 0 AND points_percent <= 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (start_at <= deadline_at),
    FOREIGN KEY (module_id, workspace_id) REFERENCES module(id, workspace_id),
    UNIQUE (id, workspace_id)
);
CREATE INDEX idx_task_workspace_assignee ON task(workspace_id, current_assignee_user_id);

CREATE TABLE task_plan_revision (
    id UUID PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    proposed_deadline_at TIMESTAMPTZ,
    proposed_description TEXT,
    status VARCHAR(24) NOT NULL CHECK (status IN ('PENDING_APPROVAL', 'APPROVED', 'REVISION_REQUIRED')),
    reviewer_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE checkpoint_report (
    id UUID PRIMARY KEY,
    checkpoint_id UUID NOT NULL REFERENCES checkpoint(id),
    user_id UUID NOT NULL REFERENCES app_user(id),
    status VARCHAR(16) NOT NULL CHECK (status IN ('DRAFT', 'SUBMITTED', 'MISSING')),
    submitted_at TIMESTAMPTZ,
    UNIQUE (checkpoint_id, user_id)
);

CREATE TABLE checkpoint_report_task (
    report_id UUID NOT NULL REFERENCES checkpoint_report(id) ON DELETE CASCADE,
    task_id UUID NOT NULL REFERENCES task(id),
    progress_note TEXT,
    PRIMARY KEY (report_id, task_id)
);

CREATE TABLE task_submission (
    id UUID PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES task(id),
    checkpoint_id UUID REFERENCES checkpoint(id),
    submitted_by UUID NOT NULL REFERENCES app_user(id),
    result_text TEXT NOT NULL,
    evidence_url TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE task_review (
    id UUID PRIMARY KEY,
    submission_id UUID NOT NULL UNIQUE REFERENCES task_submission(id),
    reviewer_id UUID NOT NULL REFERENCES app_user(id),
    decision VARCHAR(24) NOT NULL CHECK (decision IN ('ACCEPTED', 'FIX_REQUIRED', 'UPDATE_REQUIRED')),
    comment TEXT,
    reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (decision = 'ACCEPTED' OR comment IS NOT NULL)
);

CREATE TABLE help_request (
    id UUID PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES task(id),
    requester_id UUID NOT NULL REFERENCES app_user(id),
    private_reason TEXT NOT NULL,
    status VARCHAR(16) NOT NULL CHECK (status IN ('OPEN', 'RESOLVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE support_post (
    id UUID PRIMARY KEY,
    task_id UUID NOT NULL UNIQUE REFERENCES task(id),
    workspace_id UUID NOT NULL,
    posted_by UUID NOT NULL REFERENCES app_user(id),
    public_description TEXT NOT NULL,
    status VARCHAR(16) NOT NULL CHECK (status IN ('OPEN', 'ASSIGNED', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY (task_id, workspace_id) REFERENCES task(id, workspace_id)
);

CREATE TABLE support_offer (
    id UUID PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES support_post(id),
    helper_user_id UUID NOT NULL REFERENCES app_user(id),
    status VARCHAR(16) NOT NULL CHECK (status IN ('PENDING', 'WITHDRAWN', 'SELECTED', 'NOT_SELECTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (post_id, helper_user_id)
);
CREATE UNIQUE INDEX uq_selected_offer ON support_offer(post_id) WHERE status = 'SELECTED';

CREATE TABLE task_handoff (
    id UUID PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES task(id),
    offer_id UUID NOT NULL UNIQUE REFERENCES support_offer(id),
    from_user_id UUID NOT NULL REFERENCES app_user(id),
    to_user_id UUID NOT NULL REFERENCES app_user(id),
    confirmed_by UUID NOT NULL REFERENCES app_user(id),
    confirmed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE point_ledger (
    id UUID PRIMARY KEY,
    task_id UUID NOT NULL UNIQUE REFERENCES task(id),
    review_id UUID NOT NULL UNIQUE REFERENCES task_review(id),
    beneficiary_user_id UUID NOT NULL REFERENCES app_user(id),
    points_percent NUMERIC(7,4) NOT NULL CHECK (points_percent > 0),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE FUNCTION validate_point_award() RETURNS trigger AS $$
DECLARE
    reviewed_task UUID;
    decision_value VARCHAR(24);
    assignee UUID;
    submitter UUID;
    task_status VARCHAR(24);
    task_points NUMERIC(7,4);
BEGIN
    SELECT s.task_id, r.decision, t.current_assignee_user_id, s.submitted_by, t.work_status, t.points_percent
      INTO reviewed_task, decision_value, assignee, submitter, task_status, task_points
      FROM task_review r
      JOIN task_submission s ON s.id = r.submission_id
      JOIN task t ON t.id = s.task_id
      WHERE r.id = NEW.review_id;
    IF reviewed_task IS DISTINCT FROM NEW.task_id
       OR decision_value IS DISTINCT FROM 'ACCEPTED'
       OR assignee IS DISTINCT FROM NEW.beneficiary_user_id
       OR submitter IS DISTINCT FROM NEW.beneficiary_user_id
       OR task_status IS DISTINCT FROM 'DONE'
       OR task_points IS DISTINCT FROM NEW.points_percent THEN
        RAISE EXCEPTION 'Point award must match an accepted task review and current assignee';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_validate_point_award BEFORE INSERT OR UPDATE ON point_ledger
FOR EACH ROW EXECUTE FUNCTION validate_point_award();
