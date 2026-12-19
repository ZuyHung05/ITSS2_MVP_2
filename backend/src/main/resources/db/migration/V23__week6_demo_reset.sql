-- A fixed-scope reset. It is never invoked by Flyway itself.
-- Non-public schemas get an isolated companion schema for upgrade tests.
DO $migration$
DECLARE
  app_schema text := current_schema();
  demo_schema text := CASE WHEN current_schema() = 'public' THEN 'hanare_demo'
                           ELSE current_schema() || '_demo' END;
  definition text;
  migrator_is_superuser boolean;
BEGIN
  SELECT rolsuper INTO migrator_is_superuser FROM pg_catalog.pg_roles WHERE rolname=current_user;
  IF NOT migrator_is_superuser THEN
    EXECUTE format('GRANT hanare_week6_reset TO %I WITH SET TRUE, INHERIT FALSE',current_user);
  END IF;
  EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', demo_schema);
  EXECUTE format('REVOKE ALL ON SCHEMA %I FROM PUBLIC', demo_schema);
  EXECUTE format('GRANT USAGE, CREATE ON SCHEMA %I TO hanare_week6_reset', demo_schema);
  EXECUTE format('GRANT SELECT, INSERT ON %I.users, %I.workspace_member TO hanare_week6_reset',app_schema,app_schema);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE ON %I.workspace, %I.week6_demo_state TO hanare_week6_reset',app_schema,app_schema);
  EXECUTE format('GRANT SELECT, INSERT, DELETE ON %I.module, %I.checkpoint, %I.task, %I.task_plan_revision, %I.task_submission, %I.task_review, %I.checkpoint_report, %I.workspace_point_baseline, %I.workspace_point_baseline_member TO hanare_week6_reset',
    app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema);
  EXECUTE format('GRANT SELECT, UPDATE, DELETE ON %I.support_post TO hanare_week6_reset',app_schema);
  EXECUTE format('GRANT SELECT, DELETE ON %I.checkpoint_report_task, %I.help_request, %I.support_offer, %I.support_consent, %I.support_event, %I.task_handoff, %I.task_deadline_event, %I.app_notification, %I.notification_delivery, %I.notification_logs, %I.api_idempotency TO hanare_week6_reset',
    app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema,app_schema);
  -- INSERT is needed for the six seeded awards; UPDATE remains forbidden.
  EXECUTE format('GRANT INSERT ON %I.point_ledger TO hanare_week6_reset', app_schema);
  definition := replace(replace($definition$
CREATE FUNCTION __DEMO__.reset_week6()
RETURNS TABLE("workspaceId" uuid, "runId" uuid, week integer, "totalWeeks" integer,
              "memberCount" integer, "taskCount" integer, "confirmedPoints" numeric)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, __APP__
AS $body$
DECLARE
  w constant uuid := '26000000-0000-4000-8000-000000000001';
  people uuid[] := ARRAY[
    '26100000-0000-4000-8000-000000000001'::uuid,
    '26100000-0000-4000-8000-000000000002'::uuid,
    '26100000-0000-4000-8000-000000000003'::uuid,
    '26100000-0000-4000-8000-000000000004'::uuid,
    '26100000-0000-4000-8000-000000000005'::uuid];
  names text[] := ARRAY['Minh','Lan','Hoàng','Nam','Hải'];
  emails text[] := ARRAY['minh@week6.demo.invalid','lan@week6.demo.invalid',
                         'hoang@week6.demo.invalid','nam@week6.demo.invalid','hai@week6.demo.invalid'];
  titles text[] := ARRAY['Lập kế hoạch dự án','Thống nhất phạm vi',
    'Thiết kế giao diện tổng quan','Hoàn thiện màn hình báo cáo',
    'Thiết kế dữ liệu','Xây dựng API nhóm',
    'Kiểm thử đăng nhập','Hoàn thiện trang báo cáo',
    'Cập nhật tài liệu hướng dẫn','Kiểm thử luồng hỗ trợ'];
  r uuid := gen_random_uuid();
  anchor_time timestamptz := clock_timestamp();
  start_time timestamptz := (date_trunc('day',anchor_time AT TIME ZONE 'Asia/Ho_Chi_Minh') AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '37 days';
  tasks uuid[] := ARRAY[]::uuid[];
  checkpoints uuid[] := ARRAY[]::uuid[];
  module_id uuid := gen_random_uuid();
  v_submission_id uuid;
  v_review_id uuid;
  done boolean;
  idx integer;
  person integer;
  due_at timestamptz;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(w::text, 0));
  IF EXISTS (SELECT 1 FROM workspace x WHERE x.id=w AND
      (x.tl_user_id <> people[1] OR NOT EXISTS (SELECT 1 FROM week6_demo_state d WHERE d.workspace_id=w))) THEN
    RAISE EXCEPTION 'Mã nhóm mẫu đã thuộc nhóm khác';
  END IF;
  FOR idx IN 1..5 LOOP
    IF EXISTS (SELECT 1 FROM users u WHERE (u.id=people[idx] AND
          (lower(u.email)<>emails[idx] OR u.display_name<>names[idx] OR NOT EXISTS
            (SELECT 1 FROM week6_demo_state d WHERE d.workspace_id=w)))
       OR (lower(u.email)=emails[idx] AND u.id<>people[idx])) THEN
      RAISE EXCEPTION 'Danh tính tài khoản mẫu bị trùng';
    END IF;
    IF EXISTS (SELECT 1 FROM workspace_member wm WHERE wm.user_id=people[idx] AND wm.workspace_id<>w) THEN
      RAISE EXCEPTION 'Tài khoản mẫu thuộc nhóm khác';
    END IF;
  END LOOP;
  -- Reject corrupt cross-workspace references rather than modifying other groups.
  IF EXISTS (SELECT 1 FROM checkpoint_report_task rt JOIN task t ON t.id=rt.task_id
      JOIN checkpoint_report cr ON cr.id=rt.report_id JOIN checkpoint c ON c.id=cr.checkpoint_id
      WHERE (t.workspace_id=w) <> (c.workspace_id=w))
     OR EXISTS (SELECT 1 FROM task_handoff h JOIN task t ON t.id=h.task_id
       JOIN support_offer o ON o.id=h.offer_id JOIN support_post p ON p.id=o.post_id
       WHERE (t.workspace_id=w) <> (p.workspace_id=w)) THEN
    RAISE EXCEPTION 'Dữ liệu liên kết sang nhóm khác';
  END IF;

  DELETE FROM app_notification WHERE workspace_id=w;
  DELETE FROM notification_delivery WHERE workspace_id=w;
  DELETE FROM notification_logs WHERE workspace_id=w;
  DELETE FROM api_idempotency WHERE workspace_id=w;
  DELETE FROM checkpoint_report_task WHERE report_id IN
    (SELECT cr.id FROM checkpoint_report cr JOIN checkpoint c ON c.id=cr.checkpoint_id WHERE c.workspace_id=w);
  DELETE FROM task_deadline_event WHERE task_id IN (SELECT id FROM task WHERE workspace_id=w);
  DELETE FROM point_ledger WHERE task_id IN (SELECT id FROM task WHERE workspace_id=w);
  DELETE FROM task_review WHERE submission_id IN
    (SELECT s.id FROM task_submission s JOIN task t ON t.id=s.task_id WHERE t.workspace_id=w);
  DELETE FROM task_submission WHERE task_id IN (SELECT id FROM task WHERE workspace_id=w);
  DELETE FROM checkpoint_report WHERE checkpoint_id IN (SELECT id FROM checkpoint WHERE workspace_id=w);
  UPDATE support_post SET proposed_offer_id=NULL WHERE workspace_id=w;
  DELETE FROM support_event WHERE post_id IN (SELECT id FROM support_post WHERE workspace_id=w);
  DELETE FROM task_handoff WHERE task_id IN (SELECT id FROM task WHERE workspace_id=w);
  DELETE FROM support_consent WHERE post_id IN (SELECT id FROM support_post WHERE workspace_id=w);
  DELETE FROM support_offer WHERE post_id IN (SELECT id FROM support_post WHERE workspace_id=w);
  DELETE FROM support_post WHERE workspace_id=w;
  DELETE FROM help_request WHERE task_id IN (SELECT id FROM task WHERE workspace_id=w);
  DELETE FROM task_plan_revision WHERE task_id IN (SELECT id FROM task WHERE workspace_id=w);
  DELETE FROM task WHERE workspace_id=w;
  DELETE FROM checkpoint WHERE workspace_id=w;
  DELETE FROM module WHERE workspace_id=w;
  DELETE FROM workspace_point_baseline_member WHERE workspace_id=w;
  DELETE FROM workspace_point_baseline WHERE workspace_id=w;

  FOR idx IN 1..5 LOOP
    INSERT INTO users(id,email,display_name) VALUES(people[idx],emails[idx],names[idx]) ON CONFLICT (id) DO NOTHING;
  END LOOP;
  INSERT INTO workspace(id,name,tl_user_id,timezone_id) VALUES(w,'Nhóm mẫu Tuần 6',people[1],'Asia/Ho_Chi_Minh') ON CONFLICT (id) DO NOTHING;
  INSERT INTO week6_demo_state(workspace_id,run_id,anchor_at,total_weeks) VALUES(w,r,anchor_time,10)
    ON CONFLICT (workspace_id) DO UPDATE SET run_id=EXCLUDED.run_id,anchor_at=EXCLUDED.anchor_at,total_weeks=10;
  FOR idx IN 2..5 LOOP
    INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(w,people[idx],'MEMBER') ON CONFLICT (workspace_id,user_id) DO NOTHING;
  END LOOP;
  IF (SELECT count(*) FROM workspace_member WHERE workspace_id=w) <> 5 OR
     EXISTS (SELECT 1 FROM workspace_member WHERE workspace_id=w AND NOT(user_id=ANY(people))) OR
     (SELECT count(*) FROM workspace_member WHERE workspace_id=w AND user_id=people[1] AND role='LEAD')<>1 OR
     (SELECT count(*) FROM workspace_member WHERE workspace_id=w AND user_id=ANY(people[2:5]) AND role='MEMBER')<>4 THEN
    RAISE EXCEPTION 'Thành viên nhóm mẫu không hợp lệ';
  END IF;
  INSERT INTO workspace_point_baseline(workspace_id,participant_count,source) VALUES(w,5,'DU_LIEU_MAU_TUAN_6');
  INSERT INTO workspace_point_baseline_member(workspace_id,user_id,initial_share_percent)
    SELECT w, unnest(people), 20;
  INSERT INTO module(id,workspace_id,title,assignee_user_id) VALUES(module_id,w,'Công việc dự án',people[1]);
  FOR idx IN 1..6 LOOP
    checkpoints := array_append(checkpoints,gen_random_uuid());
    INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status)
    VALUES(checkpoints[idx],w,start_time+(idx-1)*interval '7 days',start_time+idx*interval '7 days',
           'Asia/Ho_Chi_Minh',CASE WHEN idx<6 THEN 'CLOSED' ELSE 'OPEN' END);
  END LOOP;
  FOR idx IN 1..10 LOOP
    person := (idx+1)/2;
    done := idx IN (1,2,3,5,6,7);
    due_at := CASE WHEN idx IN (4,8) THEN start_time+interval '40 days'
                   WHEN idx=9 THEN start_time+interval '27 days'
                   WHEN idx=10 THEN start_time+interval '34 days'
                   ELSE start_time+interval '20 days' END;
    tasks := array_append(tasks,gen_random_uuid());
    INSERT INTO task(id,workspace_id,module_id,title,description,expected_output,start_at,deadline_at,current_deadline_at,
        difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id,points_percent)
    VALUES(tasks[idx],w,module_id,titles[idx],'Hoàn thành công việc được giao.','Kết quả hoàn chỉnh.',
        start_time,due_at,due_at,'MEDIUM','APPROVED',CASE WHEN done THEN 'DONE' ELSE 'IN_PROGRESS' END,
        people[person],people[person],10);
    INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,
      proposed_start_at,proposed_deadline_at,proposed_difficulty,status,base_version,baseline_json,is_migration_baseline)
    VALUES(gen_random_uuid(),tasks[idx],titles[idx],'Hoàn thành công việc được giao.','Kết quả hoàn chỉnh.',
      start_time,due_at,'MEDIUM','APPROVED',0,jsonb_build_object('title',titles[idx],
      'description','Hoàn thành công việc được giao.','expectedOutput','Kết quả hoàn chỉnh.',
      'startAt',start_time,'deadlineAt',due_at,'difficulty','MEDIUM'),true);
    IF done THEN
      v_submission_id := gen_random_uuid(); v_review_id := gen_random_uuid();
      INSERT INTO task_submission(id,task_id,checkpoint_id,submitted_by,result_text,submitted_at)
      VALUES(v_submission_id,tasks[idx],checkpoints[3],people[person],'Kết quả mẫu đã hoàn thành.',start_time+interval '19 days');
      INSERT INTO task_review(id,submission_id,reviewer_id,decision,comment,reviewed_at)
      VALUES(v_review_id,v_submission_id,CASE WHEN person=1 THEN people[2] ELSE people[1] END,
        'ACCEPTED',CASE WHEN person=1 THEN 'Lịch sử dữ liệu mẫu.' ELSE 'Đạt yêu cầu.' END,start_time+interval '20 days');
      INSERT INTO point_ledger(id,task_id,review_id,beneficiary_user_id,points_percent,recorded_at)
      VALUES(gen_random_uuid(),tasks[idx],v_review_id,people[person],10,start_time+interval '20 days');
    END IF;
  END LOOP;
  FOR idx IN 4..5 LOOP
    INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status,closed_at)
    VALUES(gen_random_uuid(),checkpoints[idx],people[5],'MISSING',start_time+idx*interval '7 days');
  END LOOP;
  IF (SELECT count(*) FROM task WHERE workspace_id=w)<>10 OR
     (SELECT coalesce(sum(points_percent),0) FROM task WHERE workspace_id=w)<>100 OR
     (SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=w)<>6 OR
     (SELECT coalesce(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=w)<>60 OR
     (SELECT count(*) FROM checkpoint WHERE workspace_id=w AND status='OPEN' AND opens_at<=anchor_time AND closes_at>anchor_time)<>1 THEN
    RAISE EXCEPTION 'Đối soát dữ liệu mẫu không thành công';
  END IF;
  RETURN QUERY SELECT w,r,6,10,5,10,60::numeric;
END
$body$
$definition$, '__DEMO__', quote_ident(demo_schema)), '__APP__', quote_ident(app_schema));
  EXECUTE definition;
  EXECUTE format('REVOKE ALL ON FUNCTION %I.reset_week6() FROM PUBLIC',demo_schema);
  EXECUTE format('ALTER FUNCTION %I.reset_week6() OWNER TO hanare_week6_reset',demo_schema);
  EXECUTE format('REVOKE CREATE ON SCHEMA %I FROM hanare_week6_reset',demo_schema);
  IF NOT migrator_is_superuser THEN
    EXECUTE format('REVOKE hanare_week6_reset FROM %I GRANTED BY %I',current_user,current_user);
  END IF;
END
$migration$;
