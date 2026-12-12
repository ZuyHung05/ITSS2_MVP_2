-- Dev/test-only declared initial allocation for the isolated Phase 3 flow fixture.
INSERT INTO workspace_point_baseline(workspace_id,participant_count,source)
VALUES ('23000000-0000-4000-8000-000000000001',5,'V16_FLOW_FIXTURE_DECLARED');
INSERT INTO workspace_point_baseline_member(workspace_id,user_id,initial_share_percent)
SELECT '23000000-0000-4000-8000-000000000001'::uuid,id,20 FROM users
WHERE id::text IN ('10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000006');
