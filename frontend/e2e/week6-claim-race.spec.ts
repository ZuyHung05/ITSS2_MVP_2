import {expect,test,type Page} from '@playwright/test';
const api=(process.env.PLAYWRIGHT_API_BASE_URL||'http://127.0.0.1:8080').replace(/\/$/,'')+'/api';
test('Hai thành viên nhận cùng một việc, chỉ một người thành công',async({context,request},info)=>{
 test.setTimeout(60000);
 const reset=await request.post(api+'/demo/reset',{headers:{'X-Demo-Session':process.env.DEMO_SESSION_TOKEN!,'Idempotency-Key':crypto.randomUUID()},data:{}});expect(reset.ok()).toBeTruthy();
 const nam=await context.newPage(),lan=await context.newPage(),hoang=await context.newPage();
 for(const [page,name] of [[nam,'Nam'],[lan,'Lan'],[hoang,'Hoàng']] as const){await page.goto('/login');await page.locator('.demo-account').filter({hasText:name}).getByRole('button',{name:'Vào nhanh'}).click();await expect(page.getByRole('heading',{name:/Tổng quan/})).toBeVisible()}
 async function nav(page:Page,name:string){if(info.project.name==='mobile')await page.getByRole('button',{name:'Mở menu'}).click();await page.locator('nav').getByText(name,{exact:true}).click()}
 await nav(nam,'Việc của tôi');await nam.locator('.task-row').filter({hasText:'Hoàn thiện trang báo cáo'}).click();await nam.getByRole('button',{name:'Cần giúp đỡ'}).click();const [published]=await Promise.all([nam.waitForResponse(r=>r.url().endsWith('/help-request')&&r.request().method()==='POST'),nam.getByRole('button',{name:'Xác nhận',exact:true}).click()]);const postId=(await published.json()).requestId;await expect(nam.getByText('Đang cần hỗ trợ',{exact:true})).toBeVisible();
 for(const page of [lan,hoang]){await page.goto('/support-workspace?workspaceId=26000000-0000-4000-8000-000000000001&postId='+postId);await expect(page.getByRole('button',{name:'Nhận hỗ trợ'})).toBeVisible()}
 const claimResponse=(page:Page)=>page.waitForResponse(r=>r.url().includes('/support-requests/')&&r.url().endsWith('/claim')&&r.request().method()==='POST');
 const responses=Promise.all([claimResponse(lan),claimResponse(hoang)]);
 await Promise.all([lan.getByRole('button',{name:'Nhận hỗ trợ'}).click(),hoang.getByRole('button',{name:'Nhận hỗ trợ'}).click()]);
 const [a,b]=await responses;expect([a.status(),b.status()].sort()).toEqual([200,409]);
 const winner=a.status()===200?lan:hoang,loser=a.status()===409?lan:hoang;
 await expect(winner.getByText('Chưa tính điểm. Hãy nộp kết quả để trưởng nhóm duyệt.')).toBeVisible();
 await expect(loser.getByRole('alert')).toContainText('Đã có người nhận');
 await expect(loser.locator('.p3-drawer')).toHaveCount(0);await expect(loser).not.toHaveURL(/postId=/);
 await nam.keyboard.press('Escape');await nam.reload();await expect(nam.locator('.task-row').filter({hasText:'Hoàn thiện trang báo cáo'})).toHaveCount(0);
});
