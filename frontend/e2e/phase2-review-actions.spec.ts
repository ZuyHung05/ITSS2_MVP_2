import { expect, test } from '@playwright/test';

test.skip(process.env.PHASE2_MUTATION_E2E!=='1','Run against an isolated temporary PostgreSQL database');
const workspace='20000000-0000-4000-8000-000000000001';
const password=process.env.DEV_SEED_PASSWORD||'Hanare@123';
async function login(page:any,email:string){
  await page.goto('/login');await page.getByRole('textbox',{name:'Email'}).fill(email);await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button',{name:'Đăng nhập'}).click();await expect(page).toHaveURL(/workspaces/);
  await page.evaluate((id:string)=>localStorage.setItem('hanare_workspace',id),workspace);
  await page.goto('/dashboard');await expect(page.getByRole('heading',{name:/Team Dashboard/})).toBeVisible();
}
test('TL accepts one submission and returns another with a new deadline',async({page})=>{
  await login(page,'tl@hanare.local');
  await page.locator('.task-row').filter({hasText:'Helper submitted'}).getByRole('button',{name:'Nghiệm thu'}).click();
  await page.locator('.ant-modal').getByRole('button',{name:'Xác nhận'}).click();
  await expect(page.locator('.task-row').filter({hasText:'Helper submitted'})).toContainText('DONE');
  await expect(page.locator('.kpi')).toContainText('2/7 task DONE');
  await page.locator('.task-row').filter({hasText:'Ordinary submitted'}).getByRole('button',{name:'Nghiệm thu'}).click();
  const modal=page.locator('.ant-modal');
  await modal.locator('select').selectOption('FIX_REQUIRED');
  await modal.locator('textarea').fill('Cần sửa tiêu chí đầu ra');
  const next=new Date(Date.now()+4*86400000);const local=new Date(next.getTime()-next.getTimezoneOffset()*60000).toISOString().slice(0,16);
  await modal.locator('input[type="datetime-local"]').fill(local);
  await modal.getByRole('button',{name:'Xác nhận'}).click();
  await expect(page.locator('.task-row').filter({hasText:'Ordinary submitted'})).toContainText('Cần sửa');
  await page.evaluate(()=>localStorage.removeItem('hanare_token'));
  await login(page,'member2@hanare.local');
  await page.goto('/my-tasks');
  await page.locator('.task-row').filter({hasText:'Ordinary submitted'}).click();
  await expect(page.locator('.ant-drawer-open')).toContainText('Cần sửa tiêu chí đầu ra');
});
test('browser can set schedule, request private help and propose a deadline',async({page})=>{
  await login(page,'tl@hanare.local');
  await page.getByRole('button',{name:'Lịch Checkpoint'}).click();
  await page.locator('.ant-modal').getByRole('button',{name:'Lưu lịch'}).click();
  await expect(page.locator('.ant-modal')).not.toBeVisible();
  await page.evaluate(()=>localStorage.removeItem('hanare_token'));
  await login(page,'member1@hanare.local');
  await page.goto('/my-tasks');
  await page.locator('.task-row').filter({hasText:'Open support task'}).click();
  const drawer=page.locator('.ant-drawer-open');
  await drawer.getByRole('button',{name:'Cần giúp đỡ'}).click();
  await drawer.locator('.help-form textarea').nth(0).fill('Private E2E blocker');
  await drawer.locator('.help-form textarea').nth(1).fill('Need pairing');
  await drawer.getByRole('button',{name:'Gửi yêu cầu'}).click();
  await expect(drawer).toContainText('Đang chờ TL');
  await drawer.getByRole('button',{name:'Đổi deadline'}).click();
  const next=new Date(Date.now()+4*86400000);const local=new Date(next.getTime()-next.getTimezoneOffset()*60000).toISOString().slice(0,16);
  await drawer.locator('input[type="datetime-local"]').fill(local);
  await drawer.getByRole('button',{name:'Gửi TL duyệt'}).click();
  await expect(drawer).toContainText('Đã gửi TL duyệt');
  await page.evaluate(()=>localStorage.removeItem('hanare_token'));
  await login(page,'tl@hanare.local');
  await page.getByRole('button',{name:'Cần hỗ trợ'}).click();
  await expect(page.locator('.ant-modal')).toContainText('Private E2E blocker');
});
test('Member edits a returned plan in the browser',async({page})=>{
  await login(page,'member1@hanare.local');
  await page.goto('/my-tasks');
  await page.locator('.task-row').filter({hasText:'Plan needs revision'}).click();
  await page.locator('.ant-drawer-open').getByRole('button',{name:'Sửa kế hoạch và gửi lại'}).click();
  const modal=page.locator('.ant-modal');
  await modal.getByRole('textbox',{name:'Mô tả công việc'}).fill('Updated plan from browser');
  await modal.getByRole('textbox',{name:'Đầu ra / tiêu chí nghiệm thu'}).fill('Updated criteria from browser');
  await modal.getByRole('button',{name:'Gửi TL duyệt'}).click();
  await expect(page.locator('.task-row').filter({hasText:'Plan needs revision'})).toContainText('Chờ duyệt KH');
});
test('TL assigns and reassigns a module in the browser',async({page})=>{
  await login(page,'tl@hanare.local');
  await page.getByRole('button',{name:'Giao module'}).click();
  const modal=page.locator('.ant-modal');
  await modal.locator('input[maxlength="255"]').fill('Module E2E mới');
  await modal.locator('select').selectOption('10000000-0000-4000-8000-000000000002');
  await modal.getByRole('button',{name:'Giao module'}).click();
  await expect(modal.locator('.plan-item').filter({hasText:'Module E2E mới'})).toBeVisible();
  await modal.locator('.plan-item').filter({hasText:'Module E2E mới'}).getByRole('button',{name:'Sửa module'}).click();
  await modal.locator('select').selectOption('10000000-0000-4000-8000-000000000003');
  await modal.getByRole('button',{name:'Lưu module'}).click();
  await expect(modal.locator('.plan-item').filter({hasText:'Module E2E mới'})).toContainText('Seed Member 2');
});
test('4A publishes OPEN without moving the task or changing its deadline and points',async({page,request})=>{
  await login(page,'tl@hanare.local');
  const token=await page.evaluate(()=>localStorage.getItem('hanare_token'));
  const task='60000000-0000-4000-8000-000000000004';
  const endpoint=`http://127.0.0.1:8080/api/workspaces/${workspace}/tasks/${task}`;
  const beforeResponse=await request.get(endpoint,{headers:{Authorization:`Bearer ${token}`}});
  expect(beforeResponse.status()).toBe(200);const before=await beforeResponse.json();
  const row=page.locator('.task-row').filter({hasText:'Overdue and needs help'});
  await row.getByRole('button',{name:'Đưa lên Workspace'}).click();
  const modal=page.locator('.ant-modal');
  await modal.locator('textarea').fill('Cần hỗ trợ công khai cho phần kiểm thử E2E');
  const [published]=await Promise.all([
    page.waitForResponse(response=>response.url().endsWith(`/tasks/${task}/support-post`)&&response.request().method()==='POST'),
    modal.getByRole('button',{name:'Đăng OPEN'}).click(),
  ]);
  expect(published.status()).toBe(201);expect((await published.json()).status).toBe('OPEN');
  await expect(row.getByRole('button',{name:'Đưa lên Workspace'})).toHaveCount(0);
  const afterResponse=await request.get(endpoint,{headers:{Authorization:`Bearer ${token}`}});
  expect(afterResponse.status()).toBe(200);const after=await afterResponse.json();
  expect(after.assigneeUserId).toBe(before.assigneeUserId);
  expect(after.currentDeadlineAt).toBe(before.currentDeadlineAt);
  expect(after.pointsPercent).toBe(before.pointsPercent);
  await expect(page.getByRole('button',{name:/Đề nghị nhận|Chọn Helper|Bàn giao task/})).toHaveCount(0);
});
