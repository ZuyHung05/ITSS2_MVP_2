-- Separate from per-run data, so reset retries and one-time codes survive reset.
CREATE TABLE week6_demo_used_code (
    code_hash CHAR(64) PRIMARY KEY,
    used_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE week6_demo_session (
    token_hash CHAR(64) PRIMARY KEY,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE week6_demo_reset_request (
    request_key VARCHAR(160) PRIMARY KEY,
    session_hash CHAR(64) NOT NULL REFERENCES week6_demo_session(token_hash),
    response_json JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
