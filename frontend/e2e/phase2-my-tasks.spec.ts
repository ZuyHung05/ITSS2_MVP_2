import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const root=join('..','.scratch','screenshots-phase2');
const workspace='20000000-0000-4000-8000-000000000001';
const password=process.env.DEV_SEED_PASSWORD || 'Hanare@123';

async function login(page:any,email:string) {
  await page.goto('/login');
  await page.getByRole('textbox',{name:'Email'}).fill(email);
  await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await expect(page).toHaveURL(/workspaces/);
  await page.evaluate((id:string)=>localStorage.setItem('hanare_workspace',id),workspace);
  await page.goto('/my-tasks');
  await expect(page.getByRole('heading',{name:/My Tasks/})).toBeVisible();
}
async function waitForModal(page:any) {
  const modal=page.locator('.ant-modal').last();
  const mask=page.locator('.ant-modal-mask').last();
  await expect(modal).toBeVisible();
  await expect(mask).toBeVisible();
  await expect.poll(async()=>modal.evaluate((el:Element)=>{
    const style=getComputedStyle(el);const box=el.getBoundingClientRect();
    return style.opacity==='1' && (style.transform==='none'||style.transform==='matrix(1, 0, 0, 1, 0, 0)') && box.width>300;
  })).toBeTruthy();
  await expect.poll(async()=>mask.evaluate((el:Element)=>{
    const style=getComputedStyle(el);return style.opacity==='1' && style.visibility==='visible' && !style.backgroundColor.endsWith(', 0)');
  })).toBeTruthy();
}
async function shot(page:any,name:string,project:string) {
  const directory=join(root,project);await mkdir(directory,{recursive:true});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  if (name.startsWith('drawer-')) {
    const panel=page.locator('.ant-drawer-open .ant-drawer-content-wrapper');
    await expect.poll(async()=>{
      const box=await panel.boundingBox();
      const viewport=page.viewportSize();
      return !!box && !!viewport && box.x>=-1 && box.x+box.width<=viewport.width+1 &&
        box.width>=Math.min(350,viewport.width-2);
    }).toBeTruthy();
  }
  if (await page.locator('.ant-modal').count()) await waitForModal(page);
  await page.screenshot({path:join(directory,`${name}.png`),fullPage:!(await page.locator('.ant-modal').count())&&!name.startsWith('drawer-')});
}

test('member drawer states and help handoff rows',async({page},info)=>{
  const project=info.project.name;
  await login(page,'member3@hanare.local');
  await expect(page.locator('.task-row')).toHaveCount(3);
  await expect(page.locator('.task-row').first()).toContainText('Helper needs revision');
  await expect(page.locator('.task-row')).toHaveText([/Helper needs revision.*Nhận làm thay/s,/Helper submitted.*Nhận làm thay/s,/Helper accepted.*Nhận làm thay/s]);
  await expect(page.locator('.ant-drawer-open')).toHaveCount(0);
  await shot(page,'my-tasks',project);
  await page.locator('.task-row').filter({hasText:'Helper needs revision'}).click();
  const drawer=page.locator('.ant-drawer-open');
  await expect(drawer).toContainText('Cần sửa');
  await expect(drawer.locator('textarea')).toBeVisible();
  await shot(page,'drawer-can-sua',project);
  await drawer.getByRole('button',{name:'Close'}).click().catch(async()=>{await page.keyboard.press('Escape');});
  await page.locator('.task-row').filter({hasText:'Helper submitted'}).click();
  await expect(drawer).toContainText('Đang chờ TL nghiệm thu');
  await expect(drawer.locator('input,textarea')).toHaveCount(0);
  await expect(drawer.getByRole('button',{name:/Nộp kết quả|Cần giúp đỡ|Đổi deadline|Đề xuất sửa kế hoạch/})).toHaveCount(0);
  await shot(page,'drawer-submitted',project);
  await page.keyboard.press('Escape');
  await page.locator('.task-row').filter({hasText:'Helper accepted'}).click();
  await expect(drawer).toContainText('Đã nghiệm thu đạt');
  await expect(drawer.locator('input,textarea')).toHaveCount(0);
  await expect(drawer.getByRole('button',{name:/Nộp kết quả|Cần giúp đỡ|Đổi deadline|Đề xuất sửa kế hoạch/})).toHaveCount(0);
  await shot(page,'drawer-done',project);
});

test('member overdue drawer and lead task restriction',async({page},info)=>{
  const project=info.project.name;
  await login(page,'member1@hanare.local');
  await page.locator('.task-row').filter({hasText:'Overdue and needs help'}).click();
  const drawer=page.locator('.ant-drawer-open');
  await expect(drawer.locator('textarea')).toBeVisible();
  await expect(drawer.locator('.detail-tags')).toContainText('Quá hạn');
  await expect(drawer.locator('.detail-tags')).toContainText('Cần hỗ trợ');
  await expect(drawer).toContainText('Private blocker for TL');
  await shot(page,'drawer-qua-han',project);
  await page.evaluate(()=>localStorage.removeItem('hanare_token'));
  await login(page,'tl@hanare.local');
  await expect(page.getByText('TL quản lý và nghiệm thu task')).toBeVisible();
  await expect(page.getByRole('button',{name:'+ Tạo task'})).toHaveCount(0);
});

test('weekly report preloads due tasks',async({page,request},info)=>{
  const lead=await request.post('http://127.0.0.1:8080/api/auth/login',{data:{email:'tl@hanare.local',password}});
  const token=(await lead.json()).accessToken;
  const schedule=await request.put(`http://127.0.0.1:8080/api/workspaces/${workspace}/checkpoint-schedule`,{
    headers:{Authorization:`Bearer ${token}`},data:{weekday:5,localTime:'23:59',timezoneId:'Asia/Ho_Chi_Minh'}});
  expect(schedule.status()).toBe(200);
  await login(page,'member1@hanare.local');
  await page.getByRole('button',{name:'Báo cáo Checkpoint tuần'}).click();
  const modal=page.locator('.ant-modal');
  await expect(modal).toContainText('Open support task');
  await expect(modal).toContainText('Chưa hoàn thành');
  await shot(page,'bao-cao-checkpoint',info.project.name);
});
test('empty and API error states remain readable',async({page},info)=>{
  await login(page,'member1@hanare.local');
  await page.getByRole('textbox',{name:'Tìm nhanh tên task'}).fill('khong-co-task-nay');
  await expect(page.getByText('Chưa có task phù hợp.')).toBeVisible();
  await shot(page,'my-tasks-empty',info.project.name);
  await page.locator('.empty-row').getByRole('button',{name:'Xóa bộ lọc'}).click();
  await expect(page.getByRole('textbox',{name:'Tìm nhanh tên task'})).toHaveValue('');
  await expect(page.locator('.task-row')).not.toHaveCount(0);
  await page.route(/\/api\/workspaces\/[^/]+\/tasks(?:\?.*)?$/,route=>route.fulfill({status:503,contentType:'application/json',body:'{"detail":"Dịch vụ tạm thời không khả dụng"}'}));
  await page.reload();
  await expect(page.locator('.api-error')).toBeVisible();
  await expect(page.getByText('Chưa có task phù hợp.')).toHaveCount(0);
  await shot(page,'my-tasks-error',info.project.name);
});

test('weekly report shows loading and retries a failed read in place',async({page,request})=>{
  const lead=await request.post('http://127.0.0.1:8080/api/auth/login',{data:{email:'tl@hanare.local',password}});
  const token=(await lead.json()).accessToken;
  const schedule=await request.put(`http://127.0.0.1:8080/api/workspaces/${workspace}/checkpoint-schedule`,{
    headers:{Authorization:`Bearer ${token}`},data:{weekday:5,localTime:'23:59',timezoneId:'Asia/Ho_Chi_Minh'}});
  expect(schedule.status()).toBe(200);
  await login(page,'member1@hanare.local');
  let reads=0;
  await page.route(/\/checkpoints\/[^/]+\/report$/,async route=>{
    reads++;
    if(reads===1){await new Promise(resolve=>setTimeout(resolve,200));await route.fulfill({status:503,contentType:'application/json',body:'{"detail":"Tạm thời không tải được kỳ"}'});}
    else await route.continue();
  });
  await page.getByRole('button',{name:'Báo cáo Checkpoint tuần'}).click();
  const modal=page.locator('.ant-modal');
  await expect(modal).toContainText('Đang tải báo cáo kỳ');
  await expect(modal).toContainText('Tạm thời không tải được kỳ');
  await modal.getByRole('button',{name:'Thử lại'}).click();
  await expect(modal).toContainText('Open support task');
  expect(reads).toBe(2);
});

test('weekly report empty state has no submit action',async({page,request})=>{
  const lead=await request.post('http://127.0.0.1:8080/api/auth/login',{data:{email:'tl@hanare.local',password}});
  const token=(await lead.json()).accessToken;
  const schedule=await request.put(`http://127.0.0.1:8080/api/workspaces/${workspace}/checkpoint-schedule`,{
    headers:{Authorization:`Bearer ${token}`},data:{weekday:5,localTime:'23:59',timezoneId:'Asia/Ho_Chi_Minh'}});
  expect(schedule.status()).toBe(200);
  await login(page,'member1@hanare.local');
  await page.route(/\/checkpoints\/[^/]+\/report$/,route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:'DRAFT',version:0,notRequired:true,items:[],complete:true,closesAt:new Date(Date.now()+86400000).toISOString()})}));
  await page.getByRole('button',{name:'Báo cáo Checkpoint tuần'}).click();
  const modal=page.locator('.ant-modal');
  await expect(modal).toContainText('Kỳ này chưa có task cần báo cáo.');
  await expect(modal.getByRole('button',{name:'Gửi báo cáo kỳ'})).toHaveCount(0);
});
