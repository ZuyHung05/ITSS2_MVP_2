import { expect, test } from '@playwright/test';

const api=(process.env.PLAYWRIGHT_API_BASE_URL||'http://127.0.0.1:8080').replace(/\/$/,'')+'/api';
test('Lan nộp ảnh và Minh duyệt ngay', async ({ context,request },info) => {
 const code=process.env.DEMO_SESSION_CODE!;
 const token=process.env.DEMO_SESSION_TOKEN || (await (await request.post(api+'/demo/session',{data:{code}})).json()).sessionToken;
 const reset=await request.post(api+'/demo/reset',{headers:{'X-Demo-Session':token,'Idempotency-Key':crypto.randomUUID()},data:{}});expect(reset.ok()).toBeTruthy();
 const lan=await context.newPage(),minh=await context.newPage();
 for(const [page,name] of [[lan,'Lan'],[minh,'Minh']] as const){await page.goto('/login');await page.locator('.demo-account').filter({hasText:name}).getByRole('button',{name:'Vào nhanh'}).click();await expect(page.getByRole('heading',{name:/Tổng quan/})).toBeVisible()}
 if(info.project.name==='mobile') await lan.getByRole('button',{name:'Mở menu'}).click();
 await lan.locator('nav').getByText('Việc của tôi',{exact:true}).click();
 await lan.locator('.task-row').filter({hasText:'Hoàn thiện màn hình báo cáo'}).click();
 await expect(lan.getByText('Chọn ảnh minh chứng')).toBeVisible();
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
 await lan.locator('input[type=file]').setInputFiles({name:'minh-chung.png',mimeType:'image/png',buffer:png});
 await expect(lan.getByAltText('Ảnh minh chứng',{exact:true})).toBeVisible();
 await lan.screenshot({path:`../.scratch/screenshots-week6/evidence-small-submission-${info.project.name}.png`});
 await lan.getByRole('button',{name:'Nộp kết quả',exact:true}).click();
 await expect(lan.getByText('Đang chờ duyệt, chưa tính điểm')).toBeVisible();
 await minh.bringToFront();await minh.reload();
 await expect(minh.locator('.week6-member').filter({hasText:'Lan'})).toContainText('Chờ duyệt');
 await minh.locator('.task-row').filter({hasText:'Hoàn thiện màn hình báo cáo'}).getByRole('button',{name:'Duyệt kết quả'}).click();
 await expect(minh.getByAltText('Ảnh minh chứng',{exact:true})).toBeVisible();
 await minh.screenshot({path:`../.scratch/screenshots-week6/evidence-small-review-${info.project.name}.png`});
 await minh.getByRole('button',{name:'Duyệt đạt'}).click();
 await expect(minh.locator('.week6-member').filter({hasText:'Lan'})).toContainText('Đúng tiến độ');
 await expect(minh.locator('.week6-member').filter({hasText:'Lan'})).toContainText('0');
 await minh.screenshot({path:`../.scratch/screenshots-week6/evidence-small-approved-${info.project.name}.png`,fullPage:true});
});
