import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const workspace='20000000-0000-4000-8000-000000000001';
const root=join('..','.scratch','screenshots-phase2');
const password=process.env.DEV_SEED_PASSWORD||'Hanare@123';
async function login(page:any,email:string){
  await page.goto('/login');await page.getByRole('textbox',{name:'Email'}).fill(email);
  await page.getByLabel('Mật khẩu').fill(password);await page.getByRole('button',{name:'Đăng nhập'}).click();
  await expect(page).toHaveURL(/workspaces/);
  await page.evaluate((id:string)=>localStorage.setItem('hanare_workspace',id),workspace);
  await page.goto('/dashboard');await expect(page.getByRole('heading',{name:/Team Dashboard/})).toBeVisible();
}
async function waitForModal(page:any) {
  const modal=page.locator('.ant-modal').last();
  const content=page.locator('.ant-modal-content').last();
  const mask=page.locator('.ant-modal-mask').last();
  await expect(modal).toBeVisible();
  await expect(content).toBeVisible();
  await expect(mask).toBeVisible();
  await expect.poll(async()=>page.evaluate(()=>{
    const modals=Array.from(document.querySelectorAll('.ant-modal'));
    const masks=Array.from(document.querySelectorAll('.ant-modal-mask'));
    const m=modals[modals.length-1];
    const mk=masks[masks.length-1];
    if(!m||!mk) return false;
    const mc=m.querySelector('.ant-modal-content')||m;
    const ms=getComputedStyle(m);
    const mcs=getComputedStyle(mc);
    const mks=getComputedStyle(mk);
    const box=m.getBoundingClientRect();
    const noAnimClass=![m,mk].some((el)=>/-(enter|appear|leave)/.test(el.className));
    const runningAnims=[m,mc,mk].flatMap((el)=>el.getAnimations()).filter((a)=>a.playState==='running');
    return noAnimClass && runningAnims.length===0 && ms.opacity==='1' && mcs.opacity==='1'
      && (ms.transform==='none'||ms.transform==='matrix(1, 0, 0, 1, 0, 0)')
      && mks.opacity==='1' && mks.visibility==='visible' && !mks.backgroundColor.endsWith(', 0)')
      && box.width>300;
  }),{timeout:10000}).toBeTruthy();
}
async function shot(page:any,name:string,project:string){
  await mkdir(join(root,project),{recursive:true});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const hasModal=(await page.locator('.ant-modal').count())>0;
  if (hasModal) await waitForModal(page);
  await page.screenshot({path:join(root,project,`${name}.png`),fullPage:!hasModal,animations:'disabled'});
}
test('lead dashboard shows real progress, risk and review',async({page},info)=>{
  await login(page,'tl@hanare.local');
  await expect(page.locator('.kpi')).toContainText('1/7 task DONE');
  const overdue=page.locator('.task-row').filter({hasText:'Overdue and needs help'});
  await expect(overdue).toContainText('Cần hỗ trợ');
  await expect(page.locator('.ant-drawer-open')).toHaveCount(0);
  await overdue.click();
  await expect(page.locator('.ant-drawer-open')).toContainText('Overdue and needs help');
  await page.keyboard.press('Escape');
  await expect(page.locator('.ant-drawer-open')).toHaveCount(0);
  await shot(page,'team-dashboard-tl',info.project.name);
  await page.getByRole('button',{name:'Lịch Checkpoint'}).click();
  await expect(page.locator('.ant-modal')).toContainText('Đặt lịch chốt tuần');
  await shot(page,'lich-checkpoint',info.project.name);
  await page.keyboard.press('Escape');
  await expect(page.locator('.ant-modal')).toHaveCount(0);
  await page.getByRole('button',{name:'Duyệt kế hoạch'}).click();
  await expect(page.locator('.ant-modal')).toContainText('Ordinary submitted');
  await shot(page,'duyet-ke-hoach',info.project.name);
  await page.keyboard.press('Escape');
  await expect(page.locator('.ant-modal')).toHaveCount(0);
  await page.locator('.task-row').filter({hasText:'Helper submitted'}).getByRole('button',{name:'Nghiệm thu'}).click();
  await expect(page.locator('.ant-modal')).toContainText('Submitted by helper');
  await shot(page,'nghiem-thu',info.project.name);
});
test('member dashboard hides lead actions',async({page},info)=>{
  await login(page,'member1@hanare.local');
  await expect(page.locator('.kpi')).toBeVisible();
  await expect(page.locator('.task-panel')).toContainText('Task của bạn trong kỳ');
  await expect(page.getByRole('button',{name:'Duyệt kế hoạch'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Nghiệm thu'})).toHaveCount(0);
  await shot(page,'team-dashboard-member',info.project.name);
});
