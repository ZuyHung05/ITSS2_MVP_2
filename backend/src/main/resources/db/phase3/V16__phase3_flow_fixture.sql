-- Isolated, fixed-clock Phase 3 fixture for dev/test. V2 examples remain untouched.
INSERT INTO workspace(id,name,tl_user_id,timezone_id,checkpoint_weekday,checkpoint_local_time)
VALUES ('23000000-0000-4000-8000-000000000001','Phase 3 flow fixture','10000000-0000-4000-8000-000000000001','UTC',2,'00:00:00') ON CONFLICT DO NOTHING;
INSERT INTO workspace_member(workspace_id,user_id,role)
SELECT '23000000-0000-4000-8000-000000000001',id,'MEMBER' FROM users
WHERE id::text BETWEEN '10000000-0000-4000-8000-000000000002' AND '10000000-0000-4000-8000-000000000006'
ON CONFLICT DO NOTHING;
INSERT INTO module(id,workspace_id,title,assignee_user_id)
VALUES ('43000000-0000-4000-8000-000000000001','23000000-0000-4000-8000-000000000001','Phase 3 module','10000000-0000-4000-8000-000000000002') ON CONFLICT DO NOTHING;
INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status)
VALUES ('53000000-0000-4000-8000-000000000001','23000000-0000-4000-8000-000000000001','2029-12-25T00:00:00Z','2030-01-01T00:00:00Z','UTC','CLOSED'),
('53000000-0000-4000-8000-000000000002','23000000-0000-4000-8000-000000000001','2030-01-01T00:00:00Z','2030-01-08T00:00:00Z','UTC','OPEN') ON CONFLICT DO NOTHING;
INSERT INTO task(id,workspace_id,module_id,title,description,expected_output,start_at,deadline_at,current_deadline_at,difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id,points_percent)
VALUES ('63000000-0000-4000-8000-000000000001','23000000-0000-4000-8000-000000000001','43000000-0000-4000-8000-000000000001','Phase 3 handoff task','Public technical scope','Reviewed deliverable','2029-12-26T00:00:00Z','2030-01-06T12:00:00Z','2030-01-06T12:00:00Z','MEDIUM','APPROVED','IN_PROGRESS','10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002',10),
('63000000-0000-4000-8000-000000000002','23000000-0000-4000-8000-000000000001','43000000-0000-4000-8000-000000000001','Phase 3 zero point','Needs allocation','Result','2029-12-26T00:00:00Z','2030-01-06T12:00:00Z','2030-01-06T12:00:00Z','EASY','APPROVED','IN_PROGRESS','10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002',0)
ON CONFLICT DO NOTHING;
INSERT INTO support_post(id,task_id,workspace_id,posted_by,public_description,status,scope_snapshot,legacy_incomplete,target_deadline_at)
VALUES ('c3000000-0000-4000-8000-000000000001','63000000-0000-4000-8000-000000000001','23000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Full task takeover requested','OPEN',jsonb_build_object('title','Phase 3 handoff task','description','Public technical scope','expectedOutput','Reviewed deliverable','startAt','2029-12-26T00:00:00Z','taskDeadlineAt','2030-01-06T12:00:00Z','effectiveDeadlineAt','2030-01-06T12:00:00Z','difficulty','MEDIUM','pointsPercent',10),false,'2030-01-06T12:00:00Z') ON CONFLICT DO NOTHING;
