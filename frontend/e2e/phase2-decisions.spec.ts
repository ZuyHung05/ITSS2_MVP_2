import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const workspace='22000000-0000-4000-8000-000000000001';
const oldCheckpoint='52000000-0000-4000-8000-000000000001';

test('2A and risk decision 3 remain visible with a missing report',async({page,request},info)=>{
  await page.goto('/login');
  await page.getByRole('textbox',{name:'Email'}).fill('tl@hanare.local');
  await page.getByLabel('Mật khẩu').fill(process.env.DEV_SEED_PASSWORD||'Hanare@123');
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await expect(page).toHaveURL(/workspaces/);
  await page.evaluate(id=>localStorage.setItem('hanare_workspace',id),workspace);
  await page.goto('/dashboard');
  await expect(page.locator('.kpi')).toContainText('50% · 2/4 task DONE');
  await expect(page.locator('.metrics>div').filter({hasText:'Chờ TL duyệt'}).locator('strong')).toHaveText('1');
  const token=await page.evaluate(()=>localStorage.getItem('hanare_token'));
  const response=await request.get(`http://127.0.0.1:8080/api/workspaces/${workspace}/dashboard?checkpointId=${oldCheckpoint}`,
    {headers:{Authorization:`Bearer ${token}`}});
  expect(response.status()).toBe(200);
  const data=await response.json();
  expect(data.progress).toMatchObject({done:2,total:4,percent:50});
  const member=data.memberCards.find((card:any)=>card.id==='10000000-0000-4000-8000-000000000002');
  expect(member).toMatchObject({risk:'green',missingReport:true,overdueCount:0});
  const directory=join('..','.scratch','screenshots-phase2',info.project.name);await mkdir(directory,{recursive:true});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:join(directory,'team-dashboard-kpi-50.png'),fullPage:true});
});
