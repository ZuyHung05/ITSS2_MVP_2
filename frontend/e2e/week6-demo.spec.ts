import { expect, test, type Page } from '@playwright/test';
test.use({actionTimeout:10000});
test('Ba cửa sổ hoàn thành lượt trình diễn',async({context},info)=>{
 test.setTimeout(90000);
 async function checkWidth(page:Page){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy()}
 const minh=await context.newPage(),lan=await context.newPage(),nam=await context.newPage();
 if(process.env.DEMO_SESSION_TOKEN)await minh.addInitScript(token=>sessionStorage.setItem('hanare_demo_session',token),process.env.DEMO_SESSION_TOKEN);await minh.goto('/login');if(!process.env.DEMO_SESSION_TOKEN){await minh.getByText('Cấp quyền đặt lại').click();await minh.getByLabel('Mã trình diễn').fill(process.env.DEMO_SESSION_CODE!);await minh.getByRole('button',{name:'Xác nhận',exact:true}).click()}
 await minh.getByRole('button',{name:'Đặt lại bản mẫu'}).click();await expect(minh.getByText('Đã về tuần 6')).toBeVisible();
 await checkWidth(minh);await minh.screenshot({path:`../.scratch/screenshots-week6/accounts-${info.project.name}.png`,fullPage:true,animations:'disabled'});
 for(const [page,name] of [[minh,'Minh'],[lan,'Lan'],[nam,'Nam']] as const){if(page!==minh)await page.goto('/login');await page.locator('.demo-account').filter({hasText:name}).getByRole('button',{name:'Vào nhanh'}).click();await expect(page.getByRole('heading',{name:/Tổng quan/})).toBeVisible()}
 await expect(lan.getByRole('progressbar')).toHaveAttribute('aria-valuenow','60');
 const lanRemaining=lan.locator('.week6-member').filter({hasText:'Lan'}).locator('.remaining b');
 await expect(lanRemaining).toHaveText('1');
 await expect(minh.locator('.week6-member')).toHaveCount(5);await expect(minh.locator('.week6-health')).toContainText('Hơi chậm');
 await minh.bringToFront();
 const detailButton=minh.locator('.task-row').filter({hasText:'Cập nhật tài liệu hướng dẫn'}).getByRole('button',{name:'Xem chi tiết'});await detailButton.click();await expect(minh.locator('.ant-drawer-open')).toContainText('Chi tiết việc');await expect(minh.locator('.ant-drawer-open')).toContainText('Hải');await expect(minh.locator('.ant-drawer-open')).toContainText('Quá hạn');await checkWidth(minh);await minh.screenshot({path:`../.scratch/screenshots-week6/lead-detail-${info.project.name}.png`,animations:'disabled'});await minh.locator('.ant-drawer-open').getByRole('button',{name:'Đóng'}).click();await expect(minh.locator('.ant-drawer-open')).toHaveCount(0);await detailButton.click();await expect(minh.locator('.ant-drawer-open')).toBeVisible();await minh.keyboard.press('Escape');await expect(minh.locator('.ant-drawer-open')).toHaveCount(0);if(info.project.name==='desktop'){await detailButton.click();await expect(minh.locator('.ant-drawer-open')).toBeVisible();await minh.locator('.ant-drawer-mask').click({position:{x:20,y:20}});await expect(minh.locator('.ant-drawer-open')).toHaveCount(0)}
 const png=await minh.screenshot({animations:'disabled'});
 async function checkLabels(page:Page){expect(await page.locator('body').innerText()).not.toMatch(/\b(?:TODO|IN_PROGRESS|SUBMITTED|DONE|HARD|MEDIUM|EASY|Workspace|Member|Task|Deadline)\b/i)}
 async function nav(page:Page,name:string){if(info.project.name==='mobile')await page.getByRole('button',{name:'Mở menu'}).click();await page.locator('nav').getByText(name,{exact:true}).click()}
 await nav(minh,'Thành viên');await expect(minh.getByRole('heading',{name:'Thành viên',exact:true})).toBeVisible();await expect(minh.locator('.table-row')).toHaveCount(5);await checkLabels(minh);await expect(minh.getByText('Mời thành viên')).toHaveCount(0);await nav(minh,'Tổng quan');
 await lan.bringToFront();
 await nav(lan,'Thành viên');await expect(lan.locator('.table-row')).toHaveCount(5);await checkLabels(lan);await expect(lan.getByText('Trưởng nhóm',{exact:true})).toBeVisible();
 async function upload(page:Page){await page.locator('input[type=file]').setInputFiles({name:'minh-chung.png',mimeType:'image/png',buffer:png});await expect(page.getByAltText('Ảnh minh chứng',{exact:true})).toBeVisible();await checkWidth(page);await page.screenshot({path:`../.scratch/screenshots-week6/submission-${info.project.name}.png`,animations:'disabled'});await page.getByRole('button',{name:'Nộp kết quả',exact:true}).click();await expect(page.getByText('Đang chờ duyệt, chưa tính điểm')).toBeVisible()}
 await nav(lan,'Việc của tôi');const originalTask=lan.locator('.task-row').filter({hasText:'Hoàn thiện màn hình báo cáo'});await originalTask.click();await checkLabels(lan);await lan.getByRole('button',{name:'Đóng',exact:true}).click();await expect(lan.getByText('Chọn ảnh minh chứng')).toHaveCount(0);await originalTask.click();if(info.project.name==='desktop'){await lan.locator('.ant-drawer-mask').click({position:{x:20,y:20}});await expect(lan.getByText('Chọn ảnh minh chứng')).toHaveCount(0);await originalTask.click()}await upload(lan);
 await minh.bringToFront();
 await expect(minh.locator('.week6-member').filter({hasText:'Lan'})).toContainText('Chờ duyệt');
 await minh.getByRole('button',{name:/Thông báo/}).click();
 await minh.locator('.notification-link').filter({hasText:'Hoàn thiện màn hình báo cáo'}).click();
 await expect(minh.getByAltText('Ảnh minh chứng',{exact:true})).toBeVisible();await checkWidth(minh);await minh.screenshot({path:`../.scratch/screenshots-week6/review-${info.project.name}.png`,animations:'disabled'});await minh.getByRole('button',{name:'Duyệt đạt'}).click();
 await expect(minh.locator('.week6-member').filter({hasText:'Lan'})).toContainText('Đúng tiến độ');
 await lan.keyboard.press('Escape');
 await nav(lan,'Tổng quan');
 await expect(lanRemaining).toHaveText('0');
 await expect(lan.getByRole('progressbar')).toHaveAttribute('aria-valuenow','70');
 await nam.bringToFront();
 await nav(nam,'Việc của tôi');await nam.locator('.task-row').filter({hasText:'Hoàn thiện trang báo cáo'}).click();await nam.getByRole('button',{name:'Cần giúp đỡ'}).click();const [created]=await Promise.all([nam.waitForResponse(r=>r.url().endsWith('/help-request')&&r.request().method()==='POST'),nam.getByRole('button',{name:'Xác nhận',exact:true}).click()]);const oldPost=(await created.json()).requestId;await expect(nam.getByText('Đang cần hỗ trợ',{exact:true})).toBeVisible();
 await minh.bringToFront();
 await minh.locator('.week6-member').filter({hasText:'Hải'}).click();await checkWidth(minh);await minh.screenshot({path:`../.scratch/screenshots-week6/hai-${info.project.name}.png`,fullPage:true,animations:'disabled'});
 const hai=minh.locator('.task-row').filter({hasText:'Cập nhật tài liệu hướng dẫn'});await hai.getByRole('button',{name:'Đưa lên khu hỗ trợ'}).click();await minh.getByRole('button',{name:'Đăng hỗ trợ'}).click();await expect(hai.getByText('Đang cần hỗ trợ')).toBeVisible();
 await lan.bringToFront();
 await expect(lan.locator('.notification-wrap strong')).toHaveText('3',{timeout:12000});
 await lan.getByRole('button',{name:/Thông báo/}).click();
 const notice=lan.locator('.notification-link').filter({hasText:'Hoàn thiện trang báo cáo'});
 await expect(notice).toContainText('+10%');
 await expect(lan.locator('.notification-menu')).toContainText('Cập nhật tài liệu hướng dẫn');
 await checkWidth(lan);
 await lan.screenshot({path:`../.scratch/screenshots-week6/inbox-${info.project.name}.png`,animations:'disabled'});
 await notice.click();
 await expect(lan).toHaveURL(new RegExp('postId='+oldPost));
 await expect(lan.locator('.p3-drawer')).toContainText('Hoàn thiện trang báo cáo');
 await expect(lan.locator('.p3-drawer')).toContainText('bộ lọc theo tuần');
 await expect(lan.locator('.p3-drawer')).toContainText('+10%');
 await expect(lan.locator('.notification-wrap strong')).toHaveText('2');
 await checkLabels(lan);await checkWidth(lan);
 await lan.screenshot({path:`../.scratch/screenshots-week6/support-${info.project.name}.png`,fullPage:true,animations:'disabled'});
 await lan.getByRole('button',{name:'Nhận hỗ trợ'}).click();await expect(lan.getByText('Chưa tính điểm. Hãy nộp kết quả để trưởng nhóm duyệt.')).toBeVisible();await checkWidth(lan);await lan.screenshot({path:`../.scratch/screenshots-week6/received-${info.project.name}.png`,animations:'disabled'});
 await lan.keyboard.press('Escape');await nav(lan,'Đóng góp của tôi');await expect(lan.locator('.week6-contribution-cards')).toContainText('20%');await expect(lan.locator('.week6-contribution-cards')).toContainText('+10%');await checkLabels(lan);await checkWidth(lan);await lan.screenshot({path:`../.scratch/screenshots-week6/pending-points-${info.project.name}.png`,fullPage:true,animations:'disabled'});
 const supportPoints=lan.locator('.week6-history').filter({hasText:'Hoàn thiện trang báo cáo'});
 await expect(supportPoints).toContainText('10% chưa cộng');
 await expect(lan.locator('.week6-history').filter({hasText:'Thiết kế giao diện tổng quan'})).toContainText('Đã cộng điểm');
 await nav(lan,'Việc của tôi');await lan.locator('.task-row').filter({hasText:'Hoàn thiện trang báo cáo'}).click();await upload(lan);await lan.keyboard.press('Escape');await nav(lan,'Đóng góp của tôi');
 await minh.bringToFront();
 await minh.getByText('Xóa lọc thành viên').click();await expect(minh.locator('.task-row').filter({hasText:'Hoàn thiện trang báo cáo'}).getByRole('button',{name:'Duyệt kết quả'})).toBeVisible();await minh.locator('.task-row').filter({hasText:'Hoàn thiện trang báo cáo'}).getByRole('button',{name:'Duyệt kết quả'}).click();await minh.getByRole('button',{name:'Duyệt đạt'}).click();
 await lan.bringToFront();await expect(lan.locator('.week6-contribution-cards')).toContainText('30%');await expect(lan.locator('.week6-contribution-cards strong').last()).toHaveText('0%');await expect(supportPoints).toContainText('Đã cộng điểm');await checkWidth(lan);await lan.screenshot({path:`../.scratch/screenshots-week6/confirmed-points-${info.project.name}.png`,fullPage:true,animations:'disabled'});
 await nam.keyboard.press('Escape');await nav(nam,'Đóng góp của tôi');await expect(nam.locator('.week6-contribution-cards')).toContainText('10%');
 await minh.goto('/login');await minh.getByRole('button',{name:'Đặt lại bản mẫu'}).click();await expect(minh.getByText('Đã về tuần 6')).toBeVisible();
 await lan.goto('/support-workspace?workspaceId=26000000-0000-4000-8000-000000000001&postId='+oldPost);await expect(lan.getByRole('heading',{name:'Vào bản mẫu'})).toBeVisible();await lan.locator('.demo-account').filter({hasText:'Lan'}).getByRole('button',{name:'Vào nhanh'}).click();await expect(lan.getByText('Bài hỗ trợ không còn hiệu lực.')).toBeVisible();await expect(lan.locator('.p3-drawer')).toHaveCount(0);
});
