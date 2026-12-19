-- Keep the existing link field for submissions created before week 6.
ALTER TABLE task_submission ADD COLUMN evidence_image_url TEXT;
ALTER TABLE task ADD CONSTRAINT ck_week6_demo_task_points
    CHECK (workspace_id <> '26000000-0000-4000-8000-000000000001'::uuid OR points_percent = 10);

-- One stable workspace identity; each reset replaces its run identifier.
CREATE TABLE week6_demo_state (
    workspace_id UUID PRIMARY KEY REFERENCES workspace(id),
    run_id UUID NOT NULL,
    anchor_at TIMESTAMPTZ NOT NULL,
    total_weeks SMALLINT NOT NULL DEFAULT 10 CHECK (total_weeks = 10),
    CHECK (workspace_id = '26000000-0000-4000-8000-000000000001'::uuid)
);

-- The login used by the application must not be a member of this NOLOGIN role.
-- A separately owned SECURITY DEFINER reset function will be the only entry
-- point to it. Never accept a session variable as authority to change the ledger.
DO $migration$
DECLARE
    reset_role OID;
    app_schema TEXT := current_schema();
    migrator_is_superuser BOOLEAN;
BEGIN
    SELECT rolsuper INTO migrator_is_superuser FROM pg_catalog.pg_roles WHERE rolname = current_user;
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'hanare_week6_reset') THEN
        CREATE ROLE hanare_week6_reset NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
        -- PostgreSQL 16+ gives a non-superuser creator ADMIN membership with
        -- neither INHERIT nor SET. The application login must be separate.
    END IF;
    SELECT oid INTO reset_role FROM pg_catalog.pg_roles
      WHERE rolname = 'hanare_week6_reset' AND NOT rolcanlogin AND NOT rolsuper
        AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolbypassrls AND NOT rolinherit;
    IF reset_role IS NULL OR EXISTS (
        SELECT 1 FROM pg_catalog.pg_auth_members m
        WHERE m.member = reset_role OR (m.roleid = reset_role AND NOT (
          m.member = (SELECT oid FROM pg_catalog.pg_roles WHERE rolname=current_user)
          AND m.admin_option AND NOT m.inherit_option AND NOT m.set_option))
    ) THEN
        RAISE EXCEPTION 'hanare_week6_reset must be NOLOGIN and isolated from application roles';
    END IF;
    IF NOT migrator_is_superuser AND NOT EXISTS (
        SELECT 1 FROM pg_catalog.pg_auth_members m WHERE m.roleid=reset_role
          AND m.member=(SELECT oid FROM pg_catalog.pg_roles WHERE rolname=current_user)
          AND m.admin_option AND NOT m.inherit_option AND NOT m.set_option
    ) THEN
        RAISE EXCEPTION 'Flyway requires isolated ADMIN membership of hanare_week6_reset';
    END IF;

    EXECUTE format('GRANT USAGE ON SCHEMA %I TO hanare_week6_reset', app_schema);
    EXECUTE format('GRANT SELECT ON %I.task TO hanare_week6_reset', app_schema);
    EXECUTE format('GRANT SELECT, DELETE ON %I.point_ledger TO hanare_week6_reset', app_schema);
    EXECUTE format($function$
        CREATE OR REPLACE FUNCTION %I.protect_point_ledger() RETURNS trigger
        LANGUAGE plpgsql SET search_path = pg_catalog AS $body$
        BEGIN
            IF TG_OP = 'DELETE' AND current_user = 'hanare_week6_reset'
               AND EXISTS (SELECT 1 FROM %I.task t WHERE t.id = OLD.task_id
                           AND t.workspace_id = '26000000-0000-4000-8000-000000000001'::uuid) THEN
                RETURN OLD;
            END IF;
            RAISE EXCEPTION 'Point ledger is append only';
        END
        $body$
    $function$, app_schema, app_schema);
END
$migration$;
