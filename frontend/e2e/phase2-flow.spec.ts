import { expect, test } from '@playwright/test';

const api='http://127.0.0.1:8080/api';
const password='Hanare@123';

test('module → plan approval → early submission → weekly report uses one task ID',async({request})=>{
  const suffix=`${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const leadEmail=`phase2-lead-${suffix}@example.test`,memberEmail=`phase2-member-${suffix}@example.test`;
  for(const [email,name] of [[leadEmail,'Phase 2 TL'],[memberEmail,'Phase 2 Member']]){
    const r=await request.post(`${api}/auth/register`,{data:{email,displayName:name,password}});expect(r.status()).toBe(201);
  }
  async function auth(email:string){const r=await request.post(`${api}/auth/login`,{data:{email,password}});expect(r.status()).toBe(200);return {Authorization:`Bearer ${(await r.json()).accessToken}`};}
  const lead=await auth(leadEmail),member=await auth(memberEmail);
  const me=await request.get(`${api}/auth/me`,{headers:member});const memberId=(await me.json()).id;
  const created=await request.post(`${api}/workspaces`,{headers:lead,data:{name:`Phase 2 flow ${suffix}`}});expect(created.status()).toBe(201);
  const workspace=(await created.json()).id;
  const invitation=await request.post(`${api}/workspaces/${workspace}/invitations`,{headers:lead,data:{email:memberEmail}});expect(invitation.status()).toBe(201);
  const token=new URL((await invitation.json()).inviteLink).searchParams.get('token');
  expect((await request.post(`${api}/invitations/accept`,{headers:member,data:{token}})).status()).toBe(200);
  const now=new Date();const day=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Ho_Chi_Minh',weekday:'short'}).format(now);
  const weekday=({Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6,Sun:7} as Record<string,number>)[day];
  const schedule=await request.put(`${api}/workspaces/${workspace}/checkpoint-schedule`,{headers:lead,data:{weekday:weekday%7+1,localTime:'23:59',timezoneId:'Asia/Ho_Chi_Minh'}});
  expect(schedule.status()).toBe(200);const checkpoint=await schedule.json();
  const moduleUrl=`${api}/workspaces/${workspace}/modules`;
  const moduleRequest={headers:{...lead,'Idempotency-Key':`module-${suffix}`},data:{title:'E2E module',assigneeUserId:memberId}};
  const module=await request.post(moduleUrl,moduleRequest);
  expect(module.status()).toBe(201);const moduleId=(await module.json()).id;
  const moduleReplay=await request.post(moduleUrl,moduleRequest);
  expect(moduleReplay.status()).toBe(201);expect((await moduleReplay.json()).id).toBe(moduleId);
  const deadline=new Date(new Date(checkpoint.closesAt).getTime()-3600000).toISOString();
  const taskUrl=`${api}/workspaces/${workspace}/tasks`;
  const taskRequest={headers:{...member,'Idempotency-Key':`task-${suffix}`},data:{moduleId,title:'E2E Phase 2 task',description:'Implement the end to end task',expectedOutput:'Evidence and acceptance criteria',startAt:new Date().toISOString(),deadlineAt:deadline,difficulty:'MEDIUM'}};
  const taskResponse=await request.post(taskUrl,taskRequest);
  expect(taskResponse.status()).toBe(201);const taskId=(await taskResponse.json()).id;
  const taskReplay=await request.post(taskUrl,taskRequest);
  expect(taskReplay.status()).toBe(201);expect((await taskReplay.json()).id).toBe(taskId);
  const planUrl=`${api}/workspaces/${workspace}/tasks/${taskId}/plan-submit`;
  const planRequest={headers:{...member,'Idempotency-Key':`plan-${suffix}`},data:{}};
  const submittedPlan=await request.post(planUrl,planRequest);expect(submittedPlan.status()).toBe(201);
  const planReplay=await request.post(planUrl,planRequest);
  expect(planReplay.status()).toBe(201);expect((await planReplay.json()).revisionId).toBe((await submittedPlan.json()).revisionId);
  const leadTasks=await request.get(`${api}/workspaces/${workspace}/tasks?assignee=me`,{headers:lead});
  expect(leadTasks.status()).toBe(200);expect((await leadTasks.json()).items).toHaveLength(0);
  const leadInbox=await request.get(`${api}/workspaces/${workspace}/notifications`,{headers:lead});
  expect(leadInbox.status()).toBe(200);
  expect((await leadInbox.json()).items.some((n:any)=>n.type==='PLAN_PENDING')).toBe(true);
  const approveUrl=`${api}/workspaces/${workspace}/plan-revisions/${(await submittedPlan.json()).revisionId}/approve`;
  const approveRequest={headers:{...lead,'Idempotency-Key':`approve-${suffix}`},data:{}};
  const approved=await request.post(approveUrl,approveRequest);expect(approved.status()).toBe(200);
  const approveReplay=await request.post(approveUrl,approveRequest);
  expect(approveReplay.status()).toBe(200);expect(await approveReplay.json()).toEqual(await approved.json());
  const task=await request.get(`${api}/workspaces/${workspace}/tasks/${taskId}`,{headers:member});const version=(await task.json()).version;
  const result=await request.post(`${api}/workspaces/${workspace}/tasks/${taskId}/submissions`,{headers:{...member,'Idempotency-Key':`flow-${suffix}`},data:{expectedVersion:version,resultText:'Finished before checkpoint close',evidenceUrl:'https://example.test/evidence/flow'}});
  expect(result.status()).toBe(201);const submission=await result.json();expect(submission.taskId).toBe(taskId);expect(submission.workStatus).toBe('SUBMITTED');
  const reportResponse=await request.get(`${api}/workspaces/${workspace}/checkpoints/${checkpoint.id}/report`,{headers:member});expect(reportResponse.status()).toBe(200);
  const report=await reportResponse.json();expect(report.items.map((i:any)=>i.id)).toContain(taskId);
  const sent=await request.post(`${api}/workspaces/${workspace}/checkpoints/${checkpoint.id}/report/submit`,{headers:{...member,'Idempotency-Key':`report-${suffix}`},data:{expectedVersion:report.version,items:[{taskId,declaredState:'HAS_RESULT',submissionId:submission.submissionId,progressNote:null,blockerNote:null}]}});
  expect(sent.status()).toBe(200);expect((await sent.json()).status).toBe('SUBMITTED');
  const dashboard=await request.get(`${api}/workspaces/${workspace}/dashboard`,{headers:lead});expect(dashboard.status()).toBe(200);
  const data=await dashboard.json();expect(data.progress).toMatchObject({done:0,total:1,percent:0});expect(data.pendingReviewCount).toBe(1);
});
