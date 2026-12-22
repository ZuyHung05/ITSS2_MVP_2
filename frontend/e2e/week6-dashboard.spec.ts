import { expect, test } from '@playwright/test';

test('mỗi cửa sổ chọn một người và đọc tổng quan tuần 6', async ({ context,request },testInfo) => {
 if(process.env.DEMO_SESSION_TOKEN){const reset=await request.post((process.env.PLAYWRIGHT_API_BASE_URL||'http://127.0.0.1:8080').replace(/\/$/,'')+'/api/demo/reset',{headers:{'X-Demo-Session':process.env.DEMO_SESSION_TOKEN,'Idempotency-Key':crypto.randomUUID()},data:{}});expect(reset.ok()).toBeTruthy()}
 const lead=await context.newPage(), member=await context.newPage(), other=await context.newPage();
 for(const page of [lead,member,other]) await page.goto('/login');
 await expect(lead.getByRole('heading',{name:'Vào bản mẫu'})).toBeVisible();
 for(const [page,name] of [[lead,'Minh'],[member,'Lan'],[other,'Nam']] as const) {
  await page.locator('.demo-account').filter({hasText:name}).getByRole('button',{name:'Vào nhanh'}).click();
  await expect(page.getByRole('heading',{name:/Tổng quan/})).toBeVisible();
 }
 await expect(lead.locator('.checkpoint')).toContainText('Tuần');
 await expect(lead.locator('.checkpoint')).toContainText('6/10');
 await expect(lead.locator('.week6-health')).toContainText('Hơi chậm');
 await expect(lead.locator('.week6-member')).toHaveCount(5);
 await expect(member.locator('.week6-member')).toHaveCount(5);
 for(const viewer of [lead,member,other]){
  const hai=viewer.locator('.member.red').filter({hasText:'Hải'});
  await expect(hai).toContainText('Trễ báo cáo');
  await expect(hai).toContainText('Đã xong 0/2 việc');
  await expect(hai).toHaveCSS('border-color','rgb(220, 38, 38)');
  await expect(hai).toHaveCSS('border-width','2px');
  await expect(viewer.locator('.member.red')).toHaveCount(1);
 }
 await expect(lead.locator('.week6-member').filter({hasText:'Hải'})).toContainText('Bỏ lỡ 2 kỳ · Trễ 2 việc');
 await member.screenshot({path:`../.scratch/screenshots-week6/member-${testInfo.project.name}.png`,fullPage:true});
 await lead.screenshot({path:`../.scratch/screenshots-week6/dashboard-${testInfo.project.name}.png`,fullPage:true});
 await lead.locator('.week6-member').filter({hasText:'Hải'}).click();
 await expect(lead.locator('.task-row')).toHaveCount(2);
 await member.reload();
 await expect(member.locator('.week6-member')).toHaveCount(5);
 await expect.poll(async()=>member.evaluate(()=>sessionStorage.getItem('hanare_demo_token'))).not.toBe(await lead.evaluate(()=>sessionStorage.getItem('hanare_demo_token')));
 if(testInfo.project.name==='mobile')await member.getByRole('button',{name:'Mở menu'}).click();
 await member.getByRole('button',{name:'Đăng xuất'}).click();await expect(member.getByRole('heading',{name:'Vào bản mẫu'})).toBeVisible();
 await expect(lead.locator('.week6-member')).toHaveCount(5);
 await member.locator('.demo-account').filter({hasText:'Lan'}).getByRole('button',{name:'Vào nhanh'}).click();await expect(member.getByRole('heading',{name:/Tổng quan/})).toBeVisible();

});
