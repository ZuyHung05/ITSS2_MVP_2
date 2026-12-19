import {expect,test} from '@playwright/test';
const api=(process.env.PLAYWRIGHT_API_BASE_URL||'http://127.0.0.1:8080').replace(/\/$/,'')+'/api';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
test('Lỗi tải ảnh giữ ghi chú và cho chọn lại',async({page,request},info)=>{
 const reset=await request.post(api+'/demo/reset',{headers:{'X-Demo-Session':process.env.DEMO_SESSION_TOKEN!,'Idempotency-Key':crypto.randomUUID()},data:{}});expect(reset.ok()).toBeTruthy();
 await page.goto('/login');await page.locator('.demo-account').filter({hasText:'Lan'}).getByRole('button',{name:'Vào nhanh'}).click();await expect(page.getByRole('heading',{name:/Tổng quan/})).toBeVisible();
 if(info.project.name==='mobile')await page.getByRole('button',{name:'Mở menu'}).click();await page.locator('nav').getByText('Việc của tôi',{exact:true}).click();await page.locator('.task-row').filter({hasText:'Hoàn thiện màn hình báo cáo'}).click();
 const note=page.getByLabel('Ghi chú (không bắt buộc)');await note.fill('Ghi chú cần giữ lại');
 const file={name:'minh-chung.png',mimeType:'image/png',buffer:png};await page.locator('input[type=file]').setInputFiles(file);
 let attempted=0;await page.route('**/api/tasks/*/evidence-image',async route=>{if(attempted++===0)await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({detail:'Không tải được ảnh, vui lòng thử lại'})});else await route.continue()});
 await page.getByRole('button',{name:'Nộp kết quả',exact:true}).click();await expect(page.getByText('Không tải được ảnh, vui lòng thử lại')).toBeVisible();await expect(note).toHaveValue('Ghi chú cần giữ lại');
 await page.locator('input[type=file]').setInputFiles(file);await expect(note).toHaveValue('Ghi chú cần giữ lại');await page.getByRole('button',{name:'Nộp kết quả',exact:true}).click();await expect(page.getByText('Đang chờ duyệt, chưa tính điểm')).toBeVisible();
});
