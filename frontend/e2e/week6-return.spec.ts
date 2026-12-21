import { expect,test } from '@playwright/test';
const api=(process.env.PLAYWRIGHT_API_BASE_URL||'http://127.0.0.1:8080').replace(/\/$/,'')+'/api';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
test('Trả sửa, nộp lại và nhận việc Hải',async({context,request},info)=>{
 test.setTimeout(60000);const token=process.env.DEMO_SESSION_TOKEN!;
 expect((await request.post(api+'/demo/reset',{headers:{'X-Demo-Session':token,'Idempotency-Key':crypto.randomUUID()},data:{}})).ok()).toBeTruthy();
 const lan=await context.newPage(),minh=await context.newPage();
 for(const [page,name] of [[lan,'Lan'],[minh,'Minh']] as const){await page.goto('/login');await page.locator('.demo-account').filter({hasText:name}).getByRole('button',{name:'Vào nhanh'}).click();await expect(page.getByRole('heading',{name:/Tổng quan/})).toBeVisible()}
 if(info.project.name==='mobile')await lan.getByRole('button',{name:'Mở menu'}).click();await lan.locator('nav').getByText('Việc của tôi',{exact:true}).click();await lan.locator('.task-row').filter({hasText:'Hoàn thiện màn hình báo cáo'}).click();
 const choose=async()=>lan.locator('input[type=file]').setInputFiles({name:'minh-chung.png',mimeType:'image/png',buffer:png});await choose();await lan.getByRole('button',{name:'Nộp kết quả',exact:true}).click();
 const row=minh.locator('.task-row').filter({hasText:'Hoàn thiện màn hình báo cáo'});await expect(row.getByRole('button',{name:'Duyệt kết quả'})).toBeVisible();await row.getByRole('button',{name:'Duyệt kết quả'}).click();await minh.getByRole('button',{name:'Trả lại'}).click();await minh.getByLabel('Nhận xét').fill('Bổ sung nội dung');
 const tomorrow=new Date(Date.now()+86400000);const local=new Date(tomorrow.getTime()-tomorrow.getTimezoneOffset()*60000).toISOString().slice(0,16);await minh.getByLabel('Hạn xử lý tiếp',{exact:true}).fill(local);await minh.getByRole('button',{name:'Xác nhận trả lại'}).click();
 await lan.keyboard.press('Escape');await lan.reload();await lan.locator('.task-row').filter({hasText:'Hoàn thiện màn hình báo cáo'}).click();await expect(lan.getByText('Bổ sung nội dung',{exact:true})).toBeVisible();await choose();await lan.getByRole('button',{name:'Nộp lại kết quả'}).click();await expect(lan.getByText('Đang chờ duyệt, chưa tính điểm')).toBeVisible();
 await minh.locator('.week6-member').filter({hasText:'Hải'}).click();const hai=minh.locator('.task-row').filter({hasText:'Cập nhật tài liệu hướng dẫn'});await hai.getByRole('button',{name:'Đưa lên khu hỗ trợ'}).click();await minh.getByRole('button',{name:'Đăng hỗ trợ'}).click();await expect(hai.getByText('Đang cần hỗ trợ')).toBeVisible();
 await lan.keyboard.press('Escape');if(info.project.name==='mobile')await lan.getByRole('button',{name:'Mở menu'}).click();await lan.locator('nav').getByText('Khu hỗ trợ',{exact:true}).click();await lan.locator('.week6-support-card').filter({hasText:'Cập nhật tài liệu hướng dẫn'}).click();await lan.getByRole('button',{name:'Nhận hỗ trợ'}).click();await expect(lan.getByText('Chưa tính điểm. Hãy nộp kết quả để trưởng nhóm duyệt.')).toBeVisible();
});
