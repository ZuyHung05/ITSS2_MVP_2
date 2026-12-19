-- Đối soát nhóm mẫu sau mỗi lần gọi hàm đặt lại.
WITH demo AS (
  SELECT d.workspace_id,d.run_id,d.anchor_at,d.total_weeks
  FROM week6_demo_state d
  WHERE d.workspace_id='26000000-0000-4000-8000-000000000001'::uuid
), current_period AS (
  SELECT c.* FROM checkpoint c JOIN demo d ON d.workspace_id=c.workspace_id
  WHERE c.status='OPEN' AND c.opens_at<=d.anchor_at AND c.closes_at>d.anchor_at
)
SELECT d.workspace_id,d.run_id,6 AS tuan,d.total_weeks AS tong_tuan,
 (SELECT count(*) FROM workspace_member m WHERE m.workspace_id=d.workspace_id) AS thanh_vien,
 (SELECT count(*) FROM workspace_member m WHERE m.workspace_id=d.workspace_id AND m.role='LEAD') AS truong_nhom,
 (SELECT count(*) FROM task t WHERE t.workspace_id=d.workspace_id) AS cong_viec,
 (SELECT coalesce(sum(t.points_percent),0) FROM task t WHERE t.workspace_id=d.workspace_id) AS quy_goc,
 (SELECT count(*) FROM task t WHERE t.workspace_id=d.workspace_id AND t.work_status='DONE') AS da_xong,
 (SELECT count(*) FROM task t WHERE t.workspace_id=d.workspace_id AND t.points_percent<>10) AS sai_diem,
 (SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=d.workspace_id) AS but_toan,
 (SELECT coalesce(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=d.workspace_id) AS diem_da_xac_nhan,
 (SELECT count(*) FROM support_post p WHERE p.workspace_id=d.workspace_id) AS bai_ho_tro,
 (SELECT count(*) FROM checkpoint c WHERE c.workspace_id=d.workspace_id AND c.status='OPEN') AS ky_dang_mo
FROM demo d;

WITH demo AS (SELECT workspace_id,anchor_at FROM week6_demo_state WHERE workspace_id='26000000-0000-4000-8000-000000000001'::uuid),
 current_period AS (SELECT c.* FROM checkpoint c JOIN demo d ON d.workspace_id=c.workspace_id WHERE c.status='OPEN' AND c.opens_at<=d.anchor_at AND c.closes_at>d.anchor_at)
SELECT u.display_name AS thanh_vien, CASE WHEN wm.role='LEAD' THEN 'Trưởng nhóm' ELSE 'Thành viên' END AS vai_tro,
 (SELECT count(*) FROM task t WHERE t.workspace_id=wm.workspace_id AND t.original_assignee_user_id=u.id) AS viec_goc,
 (SELECT count(*) FROM task t WHERE t.workspace_id=wm.workspace_id AND t.current_assignee_user_id=u.id AND t.work_status='DONE') AS viec_xong,
 (SELECT coalesce(sum(l.points_percent),0) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=wm.workspace_id AND l.beneficiary_user_id=u.id) AS diem_xac_nhan,
 (SELECT count(*) FROM task t JOIN current_period c ON t.workspace_id=c.workspace_id WHERE t.current_assignee_user_id=u.id AND t.work_status<>'DONE' AND t.current_deadline_at>c.opens_at AND t.current_deadline_at<=c.closes_at) AS con_tuan_nay,
 (SELECT count(*) FROM task t JOIN current_period c ON t.workspace_id=c.workspace_id WHERE t.current_assignee_user_id=u.id AND t.work_status<>'DONE' AND t.current_deadline_at<=c.opens_at) AS tre_ky_cu,
 (SELECT count(*) FROM checkpoint_report r JOIN checkpoint c ON c.id=r.checkpoint_id WHERE c.workspace_id=wm.workspace_id AND r.user_id=u.id AND r.status='MISSING') AS bao_cao_thieu,
 b.initial_share_percent AS quy_goc
FROM workspace_member wm JOIN users u ON u.id=wm.user_id
JOIN workspace_point_baseline_member b ON b.workspace_id=wm.workspace_id AND b.user_id=u.id
WHERE wm.workspace_id='26000000-0000-4000-8000-000000000001'::uuid
ORDER BY CASE u.display_name WHEN 'Minh' THEN 1 WHEN 'Lan' THEN 2 WHEN 'Hoàng' THEN 3 WHEN 'Nam' THEN 4 ELSE 5 END;
