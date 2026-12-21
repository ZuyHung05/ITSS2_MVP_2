-- 02 · TeamPace | Kịch bản thuyết trình Tuần 6 · Chạy độc lập trong Supabase SQL Editor.
-- Lần đầu giữ false. Chỉ đổi thành true khi muốn XÓA tiến độ buổi demo cũ và diễn lại.
-- Chỉ áp dụng cho "Nhóm mẫu Tuần 6". Không chạy chung với file reset cũ.
-- Sau khi chạy, đăng nhập lại bằng "Vào nhanh" ở ba tab Lan, Minh và Nam.
DO $presentation$
DECLARE
  cho_phep_dat_lai boolean := false;
  demo_id constant uuid := '26000000-0000-4000-8000-000000000001';
  lan_id  constant uuid := '26100000-0000-4000-8000-000000000002';
  nam_id  constant uuid := '26100000-0000-4000-8000-000000000004';
  hai_id  constant uuid := '26100000-0000-4000-8000-000000000005';
  han_lan timestamptz;
  changed int;
BEGIN
  PERFORM set_config('search_path','pg_catalog,public,pg_temp',true);
  PERFORM set_config('TimeZone','Asia/Ho_Chi_Minh',true);
  IF to_regclass('public.week6_demo_state') IS NULL OR to_regnamespace('hanare_demo') IS NULL THEN
    RAISE EXCEPTION 'Thiếu schema Tuần 6. Kiểm tra đúng dự án và chạy Flyway của TeamPace đến V26.';
  END IF;
  IF NOT has_schema_privilege('hanare_demo','USAGE') THEN
    RAISE EXCEPTION 'Tài khoản SQL hiện tại thiếu quyền USAGE trên schema hanare_demo.';
  END IF;
  IF to_regprocedure('hanare_demo.reset_week6()') IS NULL THEN
    RAISE EXCEPTION 'Thiếu hàm hanare_demo.reset_week6(). Kiểm tra migration V23 của TeamPace.';
  END IF;
  IF NOT has_function_privilege('hanare_demo.reset_week6()','EXECUTE') THEN
    RAISE EXCEPTION 'Hãy chạy bằng tài khoản SQL được quản trị viên cấp quyền EXECUTE hàm hanare_demo.reset_week6().';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(demo_id::text,0));
  IF cho_phep_dat_lai IS NOT TRUE AND EXISTS (SELECT 1 FROM week6_demo_state WHERE workspace_id=demo_id) THEN
    RAISE EXCEPTION 'Nhóm Tuần 6 đã tồn tại. Để giữ tiến độ, không chạy lại. Muốn diễn lại từ đầu, đổi cho_phep_dat_lai thành true.';
  END IF;

  -- Flyway V23 tạo thành viên, 6 kỳ, 10 việc, 6 lần duyệt và 2 báo cáo thiếu.
  -- Dùng đúng hàm của backend để thay mã phiên, không tắt trigger bảo vệ sổ điểm.
  PERFORM * FROM hanare_demo.reset_week6();

  -- Lan báo cáo trong ngày chạy file. Giữ nguyên các kỳ 7 ngày và hạn hỗ trợ của Nam.
  han_lan := date_trunc('day',clock_timestamp()) + interval '1 day' - interval '1 second';
  UPDATE task t SET description=v.details,expected_output=v.output,
    deadline_at=CASE WHEN v.person=lan_id THEN han_lan ELSE t.deadline_at END,
    current_deadline_at=CASE WHEN v.person=lan_id THEN han_lan ELSE t.current_deadline_at END
  FROM (VALUES
    (lan_id,'Hoàn thiện màn hình báo cáo',
      'Hoàn thiện giao diện cập nhật tiến độ tuần 6. Hiển thị số việc còn lại và trạng thái chờ duyệt.',
      'Ảnh chụp màn hình báo cáo có danh sách việc và tiến độ của nhóm.'),
    (nam_id,'Hoàn thiện trang báo cáo',
      'Bổ sung bộ lọc theo tuần và nút xuất báo cáo cho trang tổng hợp tiến độ.',
      'Ảnh kết quả lọc tuần 6 và nút xuất báo cáo hoạt động.'),
    (hai_id,'Cập nhật tài liệu hướng dẫn',
      'Viết hướng dẫn nộp kết quả, đính kèm ảnh và xem phản hồi của trưởng nhóm.',
      'Một trang hướng dẫn có ảnh minh họa từng bước.'),
    (hai_id,'Kiểm thử luồng hỗ trợ',
      'Kiểm tra quy trình đăng việc, nhận hỗ trợ và ghi điểm sau khi duyệt.',
      'Bảng kết quả kiểm thử gồm ba tình huống và kết quả mong đợi.')
  ) AS v(person,title,details,output)
  WHERE t.workspace_id=demo_id AND t.current_assignee_user_id=v.person
    AND t.title=v.title AND t.work_status='IN_PROGRESS' AND t.plan_status='APPROVED';
  GET DIAGNOSTICS changed=ROW_COUNT;
  IF changed<>4 THEN
    RAISE EXCEPTION 'Dữ liệu Tuần 6 trên máy chủ khác kịch bản. Đã hủy lần nạp này.';
  END IF;

  UPDATE task_plan_revision r SET proposed_description=t.description,proposed_expected_output=t.expected_output,
    proposed_deadline_at=t.deadline_at,baseline_json=r.baseline_json||jsonb_build_object(
      'description',t.description,'expectedOutput',t.expected_output,'deadlineAt',t.deadline_at)
  FROM task t WHERE t.id=r.task_id AND t.workspace_id=demo_id
    AND t.work_status='IN_PROGRESS' AND r.is_migration_baseline;
  GET DIAGNOSTICS changed=ROW_COUNT;

  IF changed<>4
    OR (SELECT count(*) FROM checkpoint WHERE workspace_id=demo_id)<>6
    OR (SELECT count(*) FROM checkpoint c JOIN checkpoint_report r ON r.checkpoint_id=c.id
        WHERE c.workspace_id=demo_id AND r.user_id=hai_id AND r.status='MISSING' AND c.status='CLOSED')<>2
    OR (SELECT count(*) FROM task WHERE workspace_id=demo_id AND current_assignee_user_id=hai_id
        AND work_status<>'DONE' AND current_deadline_at<now())<>2
    OR (SELECT count(*) FROM task t JOIN checkpoint c ON c.workspace_id=t.workspace_id
        WHERE t.workspace_id=demo_id AND c.status='OPEN' AND t.current_assignee_user_id IN (lan_id,nam_id)
        AND t.current_deadline_at>now() AND t.current_deadline_at<=c.closes_at AND t.work_status<>'DONE')<>2
    OR (SELECT coalesce(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id
        WHERE t.workspace_id=demo_id AND l.beneficiary_user_id=lan_id)<>10
    OR EXISTS (SELECT 1 FROM support_post WHERE workspace_id=demo_id) THEN
    RAISE EXCEPTION 'Không khớp trạng thái mở đầu. Toàn bộ thay đổi của lần chạy đã được hủy.';
  END IF;
END
$presentation$;

-- Kiểm tra mở đầu. Chỉ phần SELECT dưới đây có thể chạy lại giữa buổi mà không đặt lại nhóm.
WITH members AS (
  SELECT m.user_id,m.role,u.display_name,m.workspace_id,c.opens_at,c.closes_at
  FROM public.workspace_member m JOIN public.users u ON u.id=m.user_id
  JOIN public.checkpoint c ON c.workspace_id=m.workspace_id AND c.status='OPEN'
  WHERE m.workspace_id='26000000-0000-4000-8000-000000000001'
)
SELECT m.display_name AS thanh_vien,CASE WHEN m.role='LEAD' THEN 'Trưởng nhóm' ELSE 'Thành viên' END AS vai_tro,
  count(t.id) FILTER (WHERE t.work_status<>'DONE' AND t.current_deadline_at>m.opens_at
    AND t.current_deadline_at<=m.closes_at) AS con_tuan_nay,
  count(t.id) FILTER (WHERE t.work_status NOT IN ('DONE','SUBMITTED') AND t.current_deadline_at<now()) AS tre_han,
  (SELECT count(*) FROM public.checkpoint_report r JOIN public.checkpoint c ON c.id=r.checkpoint_id
    WHERE c.workspace_id=m.workspace_id AND r.user_id=m.user_id AND r.status='MISSING') AS thieu_bao_cao,
  coalesce(sum(l.points_percent),0) AS diem_da_duyet,
  coalesce(sum(t.points_percent) FILTER (WHERE t.original_assignee_user_id<>m.user_id
    AND t.work_status<>'DONE'),0) AS diem_ho_tro_dang_cho,
  string_agg(t.title,' · ' ORDER BY t.current_deadline_at) FILTER (WHERE t.work_status<>'DONE') AS viec_con_lai
FROM members m LEFT JOIN public.task t ON t.workspace_id=m.workspace_id AND t.current_assignee_user_id=m.user_id
LEFT JOIN public.point_ledger l ON l.task_id=t.id AND l.beneficiary_user_id=m.user_id
GROUP BY m.user_id,m.role,m.display_name,m.workspace_id,m.opens_at,m.closes_at ORDER BY m.user_id;
