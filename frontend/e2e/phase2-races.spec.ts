import { expect, test } from '@playwright/test';

test.skip(process.env.PHASE2_MUTATION_E2E!=='1','Run against an isolated temporary PostgreSQL database');
const api='http://127.0.0.1:8080/api';
const workspace='20000000-0000-4000-8000-000000000001';
const task='60000000-0000-4000-8000-000000000007';
const submission='90000000-0000-4000-8000-000000000001';

test('competing review decisions produce exactly one winner',async({request})=>{
  const login=await request.post(`${api}/auth/login`,{data:{email:'tl@hanare.local',password:process.env.DEV_SEED_PASSWORD||'Hanare@123'}});
  expect(login.status()).toBe(200);
  const headers={Authorization:`Bearer ${(await login.json()).accessToken}`};
  const before=await request.get(`${api}/workspaces/${workspace}/tasks/${task}`,{headers});
  expect(before.status()).toBe(200);
  const version=(await before.json()).version;
  const endpoint=`${api}/workspaces/${workspace}/submissions/${submission}/reviews`;
  const nextDeadlineAt=new Date(Date.now()+4*86400000).toISOString();
  const [accepted,rejected]=await Promise.all([
    request.post(endpoint,{headers:{...headers,'Idempotency-Key':'race-accepted'},data:{expectedVersion:version,decision:'ACCEPTED'}}),
    request.post(endpoint,{headers:{...headers,'Idempotency-Key':'race-returned'},data:{expectedVersion:version,decision:'FIX_REQUIRED',comment:'Race fixture correction',nextDeadlineAt}}),
  ]);
  expect([accepted.status(),rejected.status()].sort()).toEqual([200,409]);
  const winner=accepted.status()===200?accepted:rejected;
  const winnerBody=await winner.json();
  const replay=await request.post(endpoint,{headers:{...headers,'Idempotency-Key':accepted.status()===200?'race-accepted':'race-returned'},data:accepted.status()===200?
    {expectedVersion:version,decision:'ACCEPTED'}:
    {expectedVersion:version,decision:'FIX_REQUIRED',comment:'Race fixture correction',nextDeadlineAt}});
  expect(replay.status()).toBe(200);
  expect((await replay.json()).reviewId).toBe(winnerBody.reviewId);
  const detail=await request.get(`${api}/workspaces/${workspace}/tasks/${task}`,{headers});
  expect((await detail.json()).workStatus).toBe(winnerBody.workStatus);
});
