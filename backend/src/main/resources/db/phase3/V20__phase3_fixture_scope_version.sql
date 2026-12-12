-- Bring the isolated dev/test scope fixture to the final snapshot contract.
UPDATE support_post p
SET scope_snapshot = p.scope_snapshot || jsonb_build_object('taskVersion',t.version)
FROM task t
WHERE p.id='c3000000-0000-4000-8000-000000000001'
  AND p.task_id=t.id AND p.scope_snapshot IS NOT NULL;
