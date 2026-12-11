import { expect, test } from '@playwright/test';

test.skip(process.env.PHASE2_MUTATION_E2E!=='1','Run against an isolated temporary PostgreSQL database');

test('failed submission response keeps form and retries the same operation key',async({page,request})=>{
  const leadLogin=await request.post('http://127.0.0.1:8080/api/auth/login',{data:{email:'tl@hanare.local',password:process.env.DEV_SEED_PASSWORD||'Hanare@123'}});
  expect(leadLogin.status()).toBe(200);
  const leadToken=(await leadLogin.json()).accessToken;
  const schedule=await request.put('http://127.0.0.1:8080/api/workspaces/20000000-0000-4000-8000-000000000001/checkpoint-schedule',
    {headers:{Authorization:`Bearer ${leadToken}`},data:{weekday:5,localTime:'23:59',timezoneId:'Asia/Ho_Chi_Minh'}});
  expect(schedule.status()).toBe(200);
  await page.goto('/login');
  await page.getByRole('textbox',{name:'Email'}).fill('member1@hanare.local');
  await page.getByLabel('Mật khẩu').fill(process.env.DEV_SEED_PASSWORD||'Hanare@123');
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await expect(page).toHaveURL(/workspaces/);
  await page.evaluate(()=>localStorage.setItem('hanare_workspace','20000000-0000-4000-8000-000000000001'));
  await page.goto('/my-tasks');
  await page.locator('.task-row').filter({hasText:'Open support task'}).click();
  const drawer=page.locator('.ant-drawer-open');
  await drawer.getByPlaceholder('Tóm tắt phần đã hoàn thiện').fill('Result survives a lost network response');
  await drawer.getByPlaceholder('https://...').fill('https://example.test/phase2-retry');
  const keys:string[]=[];
  await page.route('**/tasks/60000000-0000-4000-8000-000000000005/submissions',async route=>{
    if(route.request().method()!=='POST'){await route.continue();return}
    keys.push(route.request().headers()['idempotency-key']);
    if(keys.length===1)await route.continue({postData:'{}'});
    else await route.continue();
  });
  await drawer.getByRole('button',{name:'Nộp kết quả',exact:true}).click();
  await expect(drawer.locator('.form-error')).toBeVisible();
  await expect(drawer.getByPlaceholder('Tóm tắt phần đã hoàn thiện')).toHaveValue('Result survives a lost network response');
  await drawer.getByRole('button',{name:'Nộp kết quả',exact:true}).click();
  await expect(page.locator('.ant-drawer-open')).toContainText('Đang chờ TL nghiệm thu');
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBeTruthy();
  expect(keys[1]).toBe(keys[0]);

  await page.locator('.ant-drawer-close').click();
  await page.getByRole('button',{name:'Báo cáo Checkpoint tuần'}).click();
  const modal=page.locator('.ant-modal');
  await expect(modal).toContainText('Open support task');
  const reportKeys:string[]=[];
  await page.route('**/report/submit',async route=>{
    reportKeys.push(route.request().headers()['idempotency-key']);
    if(reportKeys.length===1)await route.continue({postData:'{}'});
    else await route.continue();
  });
  await modal.getByRole('button',{name:'Gửi báo cáo kỳ'}).click();
  await expect(modal.locator('.form-error').last()).toBeVisible();
  await expect(modal).toContainText('Open support task');
  await modal.getByRole('button',{name:'Gửi báo cáo kỳ'}).click();
  await expect(modal).not.toBeVisible();
  expect(reportKeys).toHaveLength(2);
  expect(reportKeys[1]).toBe(reportKeys[0]);
});
