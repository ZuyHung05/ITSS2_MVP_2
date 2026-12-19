import { expect, test } from '@playwright/test';

const workspace='40000000-0000-4000-8000-000000000001';
const password=process.env.DEV_SEED_PASSWORD||'Hanare@123';
test.use({timezoneId:'UTC'});

test('TL configures Slack and can scan again in Demo mode',async({page,request},info)=>{
  const login=await request.post('http://127.0.0.1:8080/api/auth/login',{
    data:{email:'tl@hanare.local',password}
  });
  expect(login.status()).toBe(200);
  const headers={Authorization:'Bearer '+(await login.json()).accessToken};
  const settings=await request.get(`http://127.0.0.1:8080/api/workspaces/${workspace}/notifications/settings`,{headers});
  expect(settings.status()).toBe(200);
  await page.goto('/login');
  await page.getByRole('textbox',{name:'Email'}).fill('tl@hanare.local');
  await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await expect(page).toHaveURL(/workspaces/);
  await page.goto(`/workspaces/${workspace}/members`);
  await expect(page.getByRole('heading',{name:'Cấu hình Thông báo Slack'})).toBeVisible();
  const card=page.locator('app-slack-settings');
  await expect(card.getByLabel('Bỏ qua chống trùng (Chế độ Demo)')).not.toBeChecked();
  await card.getByRole('button',{name:'Quét & gửi cảnh báo hạn chót ngay'}).click();
  await expect(card.getByRole('status')).toContainText('Đã gửi');
  await card.getByLabel('Bỏ qua chống trùng (Chế độ Demo)').check();
  await card.getByRole('button',{name:'Quét & gửi cảnh báo hạn chót ngay'}).click();
  await expect(card.getByLabel('Bỏ qua chống trùng (Chế độ Demo)')).not.toBeChecked();
  await page.screenshot({path:`../.scratch/screenshots-phase4/members-${info.project.name}.png`,fullPage:true});
  await page.goto(`/workspaces/${workspace}/dashboard`);
  await page.getByRole('button',{name:'Checkpoint demo'}).click();
  await expect(page.locator('.ant-modal').last()).toContainText('Chốt lúc');
  const closeValue=await page.locator('.ant-modal').last().locator('input[type="datetime-local"]').last().inputValue();
  expect(Math.abs(new Date(closeValue+':00+07:00').getTime()-Date.now()-6*3600000)).toBeLessThan(2*60000);
  await page.screenshot({path:`../.scratch/screenshots-phase4/checkpoint-form-${info.project.name}.png`,animations:'disabled'});
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Task demo'}).click();
  await expect(page.locator('.ant-modal').last()).toContainText('Hạn chót');
  await expect(page.locator('.ant-modal').last().locator('select').first().locator('option')).toHaveCount(3);
  await page.screenshot({path:`../.scratch/screenshots-phase4/task-form-${info.project.name}.png`,animations:'disabled'});
});

test('Member cannot use Slack settings API or see its card',async({request,page},info)=>{
  const login=await request.post('http://127.0.0.1:8080/api/auth/login',{
    data:{email:'member1@hanare.local',password}
  });
  expect(login.status()).toBe(200);
  const headers={Authorization:'Bearer '+(await login.json()).accessToken};
  const base=`http://127.0.0.1:8080/api/workspaces/${workspace}/notifications`;
  for(const result of [
    await request.get(base+'/settings',{headers}),
    await request.put(base+'/settings',{headers,data:{slackEnabled:true,slackChannelId:'C12345678',members:[]}}),
    await request.post(base+'/test',{headers}),
    await request.post(base+'/check-deadlines',{headers,data:{forceResend:true}})
  ]) expect(result.status()).toBe(403);
  expect((await request.get(base+'/settings')).status()).toBe(401);
  await page.goto('/login');
  await page.getByRole('textbox',{name:'Email'}).fill('member1@hanare.local');
  await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await page.goto(`/workspaces/${workspace}/members`);
  await expect(page.getByRole('heading',{name:'Cấu hình Thông báo Slack'})).toHaveCount(0);
  await page.screenshot({path:`../.scratch/screenshots-phase4/members-member-${info.project.name}.png`,fullPage:true});
});

test('TL can create and edit hour-level demo checkpoint and task',async({request})=>{
  const login=await request.post('http://127.0.0.1:8080/api/auth/login',{
    data:{email:'tl@hanare.local',password}
  });
  const headers={Authorization:'Bearer '+(await login.json()).accessToken};
  const base=`http://127.0.0.1:8080/api/workspaces/${workspace}/demo`;
  const start=new Date(Date.now()+(48+Math.floor(Math.random()*1000)*4)*3600000);
  const close=new Date(start.getTime()+2*3600000);
  const checkpoint=await request.post(base+'/checkpoints',{headers,data:{opensAt:start.toISOString(),closesAt:close.toISOString()}});
  expect(checkpoint.status()).toBe(201);
  const checkpointId=(await checkpoint.json()).id;
  const changedClose=new Date(close.getTime()+30*60000);
  const updated=await request.patch(base+'/checkpoints/'+checkpointId,{headers,data:{opensAt:start.toISOString(),closesAt:changedClose.toISOString()}});
  expect(updated.status()).toBe(200);
  const overlap=await request.post(base+'/checkpoints',{headers,data:{opensAt:start.toISOString(),closesAt:changedClose.toISOString()}});
  expect(overlap.status()).toBe(409);
  const reversed=await request.post(base+'/checkpoints',{headers,data:{opensAt:changedClose.toISOString(),closesAt:start.toISOString()}});
  expect(reversed.status()).toBe(400);
  const module={id:'b7109dd4-4c90-84ff-0feb-de41df299009',assigneeUserId:'10000000-0000-4000-8000-000000000002'};
  const deadline=new Date(start.getTime()+60*60000);
  const task=await request.post(base+'/tasks',{headers,data:{
    moduleId:module.id,assigneeUserId:module.assigneeUserId,title:'Task live demo',
    description:'Tạo tại buổi demo',expectedOutput:'Minh chứng',
    startAt:start.toISOString(),deadlineAt:deadline.toISOString(),difficulty:'EASY'
  }});
  expect(task.status()).toBe(201);
  const taskId=(await task.json()).id;
  const edit=await request.patch(base+'/tasks/'+taskId,{headers,data:{
    moduleId:module.id,assigneeUserId:module.assigneeUserId,title:'Task live demo',
    description:'Tạo tại buổi demo',expectedOutput:'Minh chứng',
    startAt:start.toISOString(),deadlineAt:new Date(deadline.getTime()+30*60000).toISOString(),difficulty:'EASY'
  }});
  expect(edit.status()).toBe(200);
  const memberLogin=await request.post('http://127.0.0.1:8080/api/auth/login',{
    data:{email:'member1@hanare.local',password}
  });
  const memberHeaders={Authorization:'Bearer '+(await memberLogin.json()).accessToken};
  expect((await request.post(base+'/checkpoints',{headers:memberHeaders,data:{opensAt:start.toISOString(),closesAt:close.toISOString()}})).status()).toBe(403);
  expect((await request.post(base+'/tasks',{headers:memberHeaders,data:{moduleId:module.id,assigneeUserId:module.assigneeUserId,title:'Denied',startAt:start.toISOString(),deadlineAt:deadline.toISOString(),difficulty:'EASY'}})).status()).toBe(403);
  expect((await request.post(`http://127.0.0.1:8080/api/workspaces/20000000-0000-4000-8000-000000000001/demo/checkpoints`,{
    headers,data:{opensAt:start.toISOString(),closesAt:close.toISOString()}
  })).status()).toBe(404);
});

test('Member task link selects its Workspace and opens the drawer',async({page})=>{
  await page.goto('/login');
  await page.getByRole('textbox',{name:'Email'}).fill('member1@hanare.local');
  await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await expect(page).toHaveURL(/workspaces/);
  await page.goto('/my-tasks?workspaceId='+workspace+'&taskId=a145fe43-d842-d43c-f810-5455ba1066d4');
  await expect(page.locator('app-my-tasks')).toBeVisible();
  await expect(page.locator('.sidebar')).toContainText('Hanare Demo - Slack Alert');
  await expect(page.locator('.ant-drawer').last()).toContainText('Member nộp bài Slack');
});
