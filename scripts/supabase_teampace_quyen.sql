-- TeamPace / Supabase SQL Editor. Chạy toàn bộ một lần bằng role postgres.
-- PostgreSQL 16+, Flyway V26. Chỉ cấp quyền, KHÔNG gọi reset_week6().
-- Kết quả có mật khẩu mới của backend. Lưu riêng, không chụp màn hình hay commit.
BEGIN;
SET LOCAL search_path = pg_catalog, public;
SET LOCAL password_encryption = 'scram-sha-256';

DO $setup$
DECLARE
  new_password text;
BEGIN
  IF current_user <> 'postgres' OR current_setting('server_version_num')::int < 160000 THEN
    RAISE EXCEPTION 'Chạy bằng postgres trên dự án TeamPace dùng PostgreSQL 16 trở lên.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.flyway_schema_history WHERE version='26' AND success)
     OR NOT EXISTS (
       SELECT 1 FROM pg_proc p JOIN pg_roles r ON p.proowner=r.oid
       WHERE p.oid='hanare_demo.reset_week6()'::regprocedure AND p.prosecdef
         AND r.rolname='hanare_week6_reset' AND NOT r.rolcanlogin
     ) THEN
    RAISE EXCEPTION 'Kiểm tra lại đúng database và các migration TeamPace V22–V26.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_auth_members
    WHERE roleid='hanare_week6_reset'::regrole AND member='postgres'::regrole
      AND admin_option AND NOT inherit_option AND NOT set_option
      AND grantor <> 'postgres'::regrole
  ) OR pg_has_role('postgres','hanare_week6_reset','SET') THEN
    RAISE EXCEPTION 'Quyền quản trị khác cấu hình đã kiểm tra. Dừng để tránh thay đổi quyền hiện có.';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='teampace_app') THEN
    RAISE EXCEPTION 'teampace_app đã tồn tại. Không đổi mật khẩu hoặc cấp lại quyền.';
  END IF;
  new_password := replace(gen_random_uuid()::text || gen_random_uuid()::text,'-','');
  EXECUTE format('CREATE ROLE teampace_app LOGIN NOINHERIT NOCREATEDB NOCREATEROLE PASSWORD %L',new_password);
  PERFORM set_config('teampace.new_password',new_password,true);
END
$setup$;

GRANT CONNECT ON DATABASE postgres TO teampace_app;
GRANT USAGE ON SCHEMA public, hanare_demo TO teampace_app;

-- Giới hạn trong các bảng của TeamPace. Không cấp quyền quản lý schema, Flyway hay DELETE.
GRANT SELECT, INSERT, UPDATE ON TABLE
  public.workspace, public.workspace_member, public.workspace_invitation, public.workspace_slack_channel,
  public.module, public.checkpoint, public.task, public.task_plan_revision,
  public.checkpoint_report, public.checkpoint_report_task, public.help_request,
  public.support_post, public.support_offer, public.support_consent,
  public.app_notification, public.notification_delivery, public.notification_logs,
  public.week6_demo_reset_request
TO teampace_app;

GRANT SELECT, INSERT ON TABLE
  public.users, public.task_submission, public.task_review, public.task_deadline_event,
  public.task_evidence_image, public.support_event, public.task_handoff,
  public.point_ledger, public.api_idempotency, public.week6_demo_session, public.week6_demo_used_code
TO teampace_app;

GRANT SELECT ON TABLE public.workspace_point_baseline, public.workspace_point_baseline_member,
  public.week6_demo_state TO teampace_app;

-- Giống V23, postgres dùng ADMIN OPTION hiện có trong giao dịch này.
-- Chỉ chủ hàm cấp EXECUTE. Không gán vai trò chủ hàm cho tài khoản backend.
GRANT hanare_week6_reset TO postgres WITH SET TRUE, INHERIT FALSE;
SET LOCAL ROLE hanare_week6_reset;
GRANT EXECUTE ON FUNCTION hanare_demo.reset_week6() TO postgres, teampace_app;
RESET ROLE;
REVOKE hanare_week6_reset FROM postgres GRANTED BY postgres;

DO $verify$
BEGIN
  IF pg_has_role('postgres','hanare_week6_reset','SET')
     OR pg_has_role('teampace_app','hanare_week6_reset','MEMBER')
     OR (SELECT rolsuper OR rolcreaterole FROM pg_roles WHERE rolname='teampace_app')
     OR EXISTS (
       SELECT 1 FROM pg_class WHERE oid IN ('public.task'::regclass,'public.point_ledger'::regclass,'public.workspace'::regclass)
       AND pg_has_role('teampace_app',relowner,'MEMBER')
     )
     OR has_table_privilege('teampace_app','public.point_ledger','UPDATE,DELETE,TRUNCATE')
     OR NOT has_schema_privilege('teampace_app','hanare_demo','USAGE')
     OR NOT has_function_privilege('teampace_app','hanare_demo.reset_week6()','EXECUTE')
     OR NOT has_function_privilege('postgres','hanare_demo.reset_week6()','EXECUTE') THEN
    RAISE EXCEPTION 'Phân quyền không đúng yêu cầu TeamPace. Hủy thay đổi.';
  END IF;
END
$verify$;

SELECT 'teampace_app.jhwmdifxrflwrrvchbpf' AS db_username,
       current_setting('teampace.new_password') AS db_password,
       has_function_privilege('teampace_app','hanare_demo.reset_week6()','EXECUTE') AS backend_reset,
       has_function_privilege('postgres','hanare_demo.reset_week6()','EXECUTE') AS sql_editor_reset;
COMMIT;
