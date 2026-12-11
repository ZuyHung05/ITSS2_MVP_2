-- Dev/test-only repeatable fixture. V2 provides the TL, five members and historical invitations.
INSERT INTO workspace_invitation(id,workspace_id,email,token_hash,status,invited_by,expires_at,responded_at)
VALUES ('30000000-0000-4000-8000-000000000005','20000000-0000-4000-8000-000000000001','revoked@example.test',
        'seed-revoked-hash','REVOKED','10000000-0000-4000-8000-000000000001',now()+interval '7 days',now())
ON CONFLICT (id) DO NOTHING;

UPDATE workspace_invitation SET token_hash='5e73af1382f83d4a493c8db76d6a1e0235e49a4ce41edf8932e086fbe13e7a07' WHERE id='30000000-0000-4000-8000-000000000001';
UPDATE workspace_invitation SET token_hash='d8d09164cd7fe5ad5131917985c7c94a6a277996064497e16ea4e669f68b51be' WHERE id='30000000-0000-4000-8000-000000000004';
