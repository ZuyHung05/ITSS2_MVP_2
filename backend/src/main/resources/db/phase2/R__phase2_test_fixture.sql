-- Fixed-clock Phase 2 fixture for PostgreSQL integration tests only.
-- The V2 seed remains untouched because its checkpoint intervals are historical legacy data.
INSERT INTO workspace(id,name,tl_user_id,timezone_id,checkpoint_weekday,checkpoint_local_time)
VALUES ('21000000-0000-4000-8000-000000000001','Phase 2 fixed-clock fixture',
        '10000000-0000-4000-8000-000000000001','UTC',2,'00:00:00')
ON CONFLICT(id) DO NOTHING;

-- Decision fixture: two reviewed DONE, one SUBMITTED, one TODO and two drafts.
-- Difficulty differs deliberately; dashboard progress must be 2/4 = 50%.
INSERT INTO workspace(id,name,tl_user_id,timezone_id)
VALUES ('22000000-0000-4000-8000-000000000001','Phase 2 KPI decision fixture',
        '10000000-0000-4000-8000-000000000001','UTC')
ON CONFLICT(id) DO NOTHING;
INSERT INTO workspace_member(workspace_id,user_id,role,joined_at)
VALUES ('22000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','MEMBER','2029-12-01T00:00:00Z')
ON CONFLICT(workspace_id,user_id) DO NOTHING;
INSERT INTO module(id,workspace_id,title,assignee_user_id)
VALUES ('42000000-0000-4000-8000-000000000001','22000000-0000-4000-8000-000000000001',
        'KPI module','10000000-0000-4000-8000-000000000002')
ON CONFLICT(id) DO NOTHING;
INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status)
VALUES ('52000000-0000-4000-8000-000000000001','22000000-0000-4000-8000-000000000001',
        '2029-12-25T00:00:00Z','2030-01-01T00:00:00Z','UTC','CLOSED'),
       ('52000000-0000-4000-8000-000000000002','22000000-0000-4000-8000-000000000001',
        '2030-01-01T00:00:00Z','2030-01-08T00:00:00Z','UTC','OPEN')
ON CONFLICT(id) DO NOTHING;
INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,difficulty,
                 plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
SELECT ('62000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
       '22000000-0000-4000-8000-000000000001'::uuid,'42000000-0000-4000-8000-000000000001'::uuid,
       'KPI task ' || n,'2029-12-26T00:00:00Z'::timestamptz,
       CASE WHEN n=4 THEN '2030-01-01T00:00:00Z'::timestamptz ELSE '2030-01-07T00:00:00Z'::timestamptz END,
       CASE WHEN n=4 THEN '2030-01-01T00:00:00Z'::timestamptz ELSE '2030-01-07T00:00:00Z'::timestamptz END,
       (ARRAY['HARD','EASY','MEDIUM','HARD','EASY','MEDIUM'])[n],
       CASE WHEN n<=4 THEN 'APPROVED' ELSE 'DRAFT' END,
       CASE WHEN n<=2 THEN 'DONE' WHEN n=3 THEN 'SUBMITTED' ELSE 'TODO' END,
       '10000000-0000-4000-8000-000000000002'::uuid,'10000000-0000-4000-8000-000000000002'::uuid
FROM generate_series(1,6) AS n
ON CONFLICT(id) DO NOTHING;
INSERT INTO task_submission(id,task_id,checkpoint_id,submitted_by,result_text,evidence_url,submitted_at,deadline_at_submission)
SELECT ('92000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
       ('62000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
       '52000000-0000-4000-8000-000000000001'::uuid,
       '10000000-0000-4000-8000-000000000002'::uuid,'Fixture evidence ' || n,
       'https://example.test/phase2-kpi/' || n,'2029-12-31T12:00:00Z'::timestamptz,
       '2030-01-07T00:00:00Z'::timestamptz
FROM generate_series(1,3) AS n
ON CONFLICT(id) DO NOTHING;
INSERT INTO task_review(id,submission_id,reviewer_id,decision,reviewed_at)
SELECT ('a2000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
       ('92000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
       '10000000-0000-4000-8000-000000000001'::uuid,'ACCEPTED',
       '2030-01-01T00:01:00Z'::timestamptz
FROM generate_series(1,2) AS n
ON CONFLICT(id) DO NOTHING;
INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status,closed_at)
VALUES ('82000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000001',
        '10000000-0000-4000-8000-000000000002','MISSING','2030-01-01T00:00:00Z')
ON CONFLICT(id) DO NOTHING;
INSERT INTO checkpoint_report_task(report_id,task_id,effective_deadline_at,assignee_user_id,work_status_at_close,captured_at,plan_snapshot)
VALUES ('82000000-0000-4000-8000-000000000001','62000000-0000-4000-8000-000000000004',
        '2030-01-01T00:00:00Z','10000000-0000-4000-8000-000000000002','TODO','2030-01-01T00:00:00Z',
        '{"title":"KPI task 4","difficulty":"HARD"}'::jsonb)
ON CONFLICT(report_id,task_id) DO NOTHING;

INSERT INTO workspace_member(workspace_id,user_id,role,joined_at)
VALUES ('21000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','MEMBER','2029-12-01T00:00:00Z')
ON CONFLICT(workspace_id,user_id) DO NOTHING;

INSERT INTO module(id,workspace_id,title,assignee_user_id)
VALUES ('41000000-0000-4000-8000-000000000001','21000000-0000-4000-8000-000000000001',
        'Fixed-clock module','10000000-0000-4000-8000-000000000002')
ON CONFLICT(id) DO NOTHING;

INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status)
VALUES
 ('51000000-0000-4000-8000-000000000001','21000000-0000-4000-8000-000000000001',
  '2029-12-25T00:00:00Z','2030-01-01T00:00:00Z','UTC','OPEN'),
 ('51000000-0000-4000-8000-000000000002','21000000-0000-4000-8000-000000000001',
  '2030-01-01T00:00:00Z','2030-01-08T00:00:00Z','UTC','OPEN')
ON CONFLICT(id) DO NOTHING;

INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,difficulty,
                 plan_status,work_status,original_assignee_user_id,current_assignee_user_id)
VALUES
 ('61000000-0000-4000-8000-000000000001','21000000-0000-4000-8000-000000000001',
  '41000000-0000-4000-8000-000000000001','At previous close',
  '2029-12-26T00:00:00Z','2030-01-01T00:00:00Z','2030-01-01T00:00:00Z','EASY','APPROVED','TODO',
  '10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002'),
 ('61000000-0000-4000-8000-000000000002','21000000-0000-4000-8000-000000000001',
  '41000000-0000-4000-8000-000000000001','After previous close',
  '2029-12-26T00:00:00Z','2030-01-01T00:00:01Z','2030-01-01T00:00:01Z','MEDIUM','APPROVED','TODO',
  '10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002'),
 ('61000000-0000-4000-8000-000000000003','21000000-0000-4000-8000-000000000001',
  '41000000-0000-4000-8000-000000000001','At current close',
  '2029-12-26T00:00:00Z','2030-01-08T00:00:00Z','2030-01-08T00:00:00Z','HARD','APPROVED','TODO',
  '10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002'),
 ('61000000-0000-4000-8000-000000000004','21000000-0000-4000-8000-000000000001',
  '41000000-0000-4000-8000-000000000001','Needs update',
  '2029-12-26T00:00:00Z','2030-01-05T00:00:00Z','2030-01-05T00:00:00Z','MEDIUM','APPROVED','UPDATE_REQUIRED',
  '10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002')
ON CONFLICT(id) DO NOTHING;
