-- Opt-in only: include classpath:db/demo in Flyway locations and provide
-- demoownerid and demomemberid as distinct registered user UUIDs. This creates a new workspace;
-- it never changes an existing workspace or the week-6 reset fixture.
DO $seed$
DECLARE
  owner_id uuid := '${demoownerid}'::uuid;
  member_id uuid := '${demomemberid}'::uuid;
  v_workspace_id uuid := 'b097ec35-fc59-4ffb-a627-80d53b060001'::uuid;
  module_ids uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  module_titles text[] := ARRAY['Nghiên cứu & kế hoạch', 'Thiết kế trải nghiệm', 'Phát triển sản phẩm', 'Kiểm thử & bàn giao'];
  titles text[] := ARRAY[
    'Phỏng vấn nhu cầu người dùng', 'Tổng hợp vấn đề ưu tiên', 'Xác định mục tiêu sản phẩm', 'Lập kế hoạch triển khai', 'Thống nhất tiêu chí thành công',
    'Phác thảo hành trình người dùng', 'Thiết kế trang tổng quan', 'Thiết kế danh sách công việc', 'Rà soát trải nghiệm trên điện thoại', 'Hoàn thiện thư viện thành phần',
    'Xây dựng chức năng quản lý nhóm', 'Kết nối danh sách công việc', 'Hoàn thiện bộ lọc trạng thái', 'Xử lý thông báo trong ứng dụng', 'Tối ưu trạng thái tải dữ liệu',
    'Kiểm thử luồng tạo công việc', 'Kiểm thử phân quyền thành viên', 'Rà soát khả năng truy cập', 'Viết hướng dẫn sử dụng', 'Chuẩn bị buổi bàn giao'];
  task_id uuid;
  v_submission_id uuid;
  v_checkpoint_id uuid := gen_random_uuid();
  v_closed_checkpoint_id uuid := gen_random_uuid();
  task_status text;
  deadline timestamptz;
  v_difficulty text;
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM users WHERE id = owner_id AND password_hash IS NOT NULL) THEN
    RAISE EXCEPTION 'demoOwnerId phải là UUID của tài khoản đã đăng ký';
  END IF;
  IF member_id = owner_id OR NOT EXISTS (SELECT 1 FROM users WHERE id = member_id AND password_hash IS NOT NULL) THEN
    RAISE EXCEPTION 'demomemberid phải là UUID của tài khoản thành viên khác TL';
  END IF;
  IF EXISTS (SELECT 1 FROM workspace WHERE id = v_workspace_id) THEN
    IF EXISTS (SELECT 1 FROM workspace w WHERE w.id = v_workspace_id
               AND w.tl_user_id = owner_id AND w.name = 'Dự án mẫu · Trải nghiệm sản phẩm'
               AND EXISTS (SELECT 1 FROM workspace_member wm WHERE wm.workspace_id = w.id AND wm.user_id = member_id AND wm.role = 'MEMBER')) THEN
      RETURN;
    END IF;
    RAISE EXCEPTION 'Mã workspace mẫu đã được sử dụng';
  END IF;
  INSERT INTO workspace(id, name, tl_user_id, timezone_id)
  VALUES (v_workspace_id, 'Dự án mẫu · Trải nghiệm sản phẩm', owner_id, 'Asia/Ho_Chi_Minh');
  INSERT INTO workspace_member(workspace_id, user_id, role) VALUES (v_workspace_id, member_id, 'MEMBER');
  FOR i IN 1..4 LOOP
    INSERT INTO module(id, workspace_id, title, assignee_user_id)
    VALUES (module_ids[i], v_workspace_id, module_titles[i], member_id);
  END LOOP;
  INSERT INTO checkpoint(id, workspace_id, opens_at, closes_at, timezone_id, status)
  VALUES (v_closed_checkpoint_id, v_workspace_id, now() - interval '8 days', now() - interval '1 day', 'Asia/Ho_Chi_Minh', 'CLOSED'),
    (v_checkpoint_id, v_workspace_id, now() - interval '1 day', now() + interval '6 days', 'Asia/Ho_Chi_Minh', 'OPEN');
  FOR i IN 1..20 LOOP
    task_id := gen_random_uuid();
    deadline := now() + (i - 5) * interval '1 day';
    task_status := CASE WHEN i IN (6, 7, 8) THEN 'DONE' WHEN i IN (9, 10) THEN 'SUBMITTED' WHEN i = 11 THEN 'FIX_REQUIRED' WHEN i % 3 = 0 THEN 'TODO' ELSE 'IN_PROGRESS' END;
    v_difficulty := CASE WHEN i % 3 = 0 THEN 'HARD' WHEN i % 3 = 1 THEN 'EASY' ELSE 'MEDIUM' END;
    INSERT INTO task(id, workspace_id, module_id, title, description, expected_output,
      start_at, deadline_at, current_deadline_at, difficulty, plan_status, work_status,
      original_assignee_user_id, current_assignee_user_id, points_percent)
    VALUES (task_id, v_workspace_id, module_ids[((i - 1) / 5) + 1], titles[i],
      'Hoàn thiện công việc theo kế hoạch và ghi lại kết quả để cả nhóm cùng theo dõi.',
      'Kết quả được tổng hợp rõ ràng và sẵn sàng cho trưởng nhóm xem xét.',
      now() - interval '14 days', deadline, deadline, v_difficulty, 'APPROVED',
      task_status, member_id, member_id, 5);
    INSERT INTO task_plan_revision(id, task_id, proposed_title, proposed_description, proposed_expected_output,
      proposed_start_at, proposed_deadline_at, proposed_difficulty, status, base_version, baseline_json, is_migration_baseline)
    SELECT gen_random_uuid(), id, title, description, expected_output, start_at, current_deadline_at,
      difficulty, 'APPROVED', 0, jsonb_build_object('title', title, 'description', description,
        'expectedOutput', expected_output, 'startAt', start_at, 'deadlineAt', current_deadline_at,
        'difficulty', difficulty), true FROM task WHERE id = task_id;
    IF task_status IN ('DONE', 'SUBMITTED', 'FIX_REQUIRED') THEN
      v_submission_id := gen_random_uuid();
      INSERT INTO task_submission(id, task_id, checkpoint_id, submitted_by, result_text,
        submitted_at, deadline_at_submission, plan_snapshot)
      SELECT v_submission_id, id, v_closed_checkpoint_id, member_id, 'Kết quả minh họa đã được tổng hợp.',
        now() - interval '2 days', current_deadline_at,
        jsonb_build_object('title', title, 'description', description, 'expectedOutput', expected_output,
          'startAt', start_at, 'deadlineAt', current_deadline_at, 'difficulty', difficulty)
      FROM task WHERE id = task_id;
      IF task_status IN ('DONE', 'FIX_REQUIRED') THEN
        INSERT INTO task_review(id, submission_id, reviewer_id, decision, comment, reviewed_at)
        VALUES (gen_random_uuid(), v_submission_id, owner_id,
          CASE WHEN task_status = 'DONE' THEN 'ACCEPTED' ELSE 'FIX_REQUIRED' END,
          CASE WHEN task_status = 'DONE' THEN 'Kết quả đạt yêu cầu.' ELSE 'Vui lòng bổ sung ví dụ và hoàn thiện nội dung.' END,
          now() - interval '1 day');
      END IF;
    END IF;
  END LOOP;
END
$seed$;
