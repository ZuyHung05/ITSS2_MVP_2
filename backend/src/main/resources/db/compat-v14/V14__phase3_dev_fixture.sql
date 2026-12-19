-- Phase 3 dev/test fixture extends the existing V2 Solution 2 examples.
-- A known five-member baseline is explicitly documented for this fixture only.
INSERT INTO workspace_point_baseline(workspace_id,participant_count,source)
VALUES ('20000000-0000-4000-8000-000000000001',5,'V2_DEMO_DECLARED') ON CONFLICT DO NOTHING;
INSERT INTO workspace_point_baseline_member(workspace_id,user_id,initial_share_percent)
SELECT '20000000-0000-4000-8000-000000000001'::uuid,id,20 FROM users
WHERE id::text IN ('10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000006') ON CONFLICT DO NOTHING;
