import { expect, test } from '@playwright/test';

test.use({storageState: {cookies: [], origins: []}});

test.beforeEach(async ({page}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
  await page.route('**/api-config.js', route => route.fulfill({
    contentType: 'application/javascript',
    body: 'window.API_BASE_URL = location.origin;'
  }));
  await page.route('**/api/demo/accounts', route => route.fulfill({json: {accounts: []}}));
});

test('a previous local preview session cannot open a private page', async ({page}) => {
  await page.addInitScript(() => sessionStorage.setItem('hanare_mock_role', 'LEAD'));
  await page.goto('/workspaces');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page).toHaveTitle('TeamPace');
  await expect(page.locator('.brand')).toHaveText('TeamPace');
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Mật khẩu')).toBeVisible();
  await expect(page.getByRole('button')).toHaveCount(1);
  await expect(page.getByRole('button', {name: 'Đăng nhập'})).toBeVisible();
  await expect(page.getByText('Dùng thử không cần đăng nhập')).toHaveCount(0);
  await page.getByRole('link', {name: /Đăng ký/}).click();
  await expect(page.getByRole('heading', {name: 'Tạo tài khoản'})).toBeVisible();
});

test('only accounts returned by the presentation API can be selected', async ({page}) => {
  await page.route('**/api/demo/accounts', route => route.fulfill({
    json: {accounts: [{accountKey: 'member', displayName: 'An', role: 'MEMBER'}]}
  }));
  await page.goto('/login');
  await expect(page.locator('.demo-account')).toHaveCount(1);
  await expect(page.getByRole('button', {name: 'Vào nhanh'})).toBeVisible();
  await expect(page.getByRole('button', {name: /Vào với vai trò/})).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Đăng nhập'})).toBeVisible();
});

test('the sidebar and workspace screens remain usable after signing in', async ({page}, info) => {
  const user = {id: 'member', displayName: 'An', email: 'an@example.test', role: 'MEMBER'};
  const workspace = {id: '20000000-0000-4000-8000-000000000001', name: 'TeamPace', role: user.role, memberCount: 1};
  const empty = {items: [], total: 0};
  const responses: Record<string, unknown> = {
    '/auth/me': user,
    '/workspaces': [workspace],
    '/notifications': [],
    '/dashboard': {progress: {done: 0, total: 0, percent: null}, priorityTasks: [], memberCards: []},
    '/tasks': empty, '/modules': empty, '/checkpoints/current': {status: 'OPEN', closesAt: '2030-01-01T00:00:00Z', timezoneId: 'UTC'},
    '/support-posts': empty, '/contributions/me': {}, '/contributions/me/history': empty,
    '/members': [user]
  };
  await page.route('**/api/**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname.slice('/api'.length);
    if (path === '/demo/accounts') return route.fallback();
    if (path === '/auth/login' && request.method() === 'POST') {
      return route.fulfill({json: {accessToken: 'ui-test-token'}});
    }
    const key = path.replace('/workspaces/' + workspace.id, '');
    if (request.headers()['authorization'] !== 'Bearer ui-test-token' || !(key in responses)) {
      return route.fulfill({status: 401});
    }
    return route.fulfill({json: responses[key]});
  });
  await page.goto('/login');
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Mật khẩu').fill('test-only');
  await page.getByRole('button', {name: 'Đăng nhập'}).click();
  await page.locator('.workspace-card').click();
  await expect(page.locator('.task-panel')).toBeVisible();
  const mobile = info.project.name === 'mobile';
  await expect(page.locator(mobile ? '.mobile-header strong' : '.workspace-switcher strong')).toHaveText('TeamPace');
  if (!mobile) {
    const sidebar = page.locator('.sidebar');
    const divider = page.getByRole('separator', { name: 'Độ rộng thanh điều hướng' });
    const width = () => sidebar.evaluate(el => el.getBoundingClientRect().width);
    const initial = await width();
    expect(initial).toBeGreaterThanOrEqual(360);
    expect(await sidebar.locator('nav a').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(24);
    await page.mouse.move(initial, 350);
    await page.mouse.down();
    await page.mouse.move(initial + 80, 350, { steps: 6 });
    await page.mouse.up();
    await expect.poll(width).toBe(initial + 80);
    await page.reload({waitUntil: 'domcontentloaded'});
    await expect(divider).toHaveAttribute('aria-valuenow', String(initial + 80));
    await divider.press('ArrowLeft');
    await expect.poll(width).toBe(initial + 64);
    await divider.dblclick();
    await expect.poll(width).toBe(initial);
  } else {
    await expect(page.locator('app-sidebar-resizer')).toBeHidden();
  }
  for (const [label,selector] of [['Việc của tôi','.task-table'],['Khu hỗ trợ','.p3-filter'],['Đóng góp của tôi','.p3-cards'],['Thành viên','.table-row']]) {
    if(mobile)await page.getByRole('button',{name:'Mở menu'}).click();
    await page.getByRole('link',{name:label,exact:true}).click();
    await expect(page.locator(selector).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (label === 'Việc của tôi') {
      await page.getByRole('button', {name: '+ Tạo task'}).click();
      const form = page.locator('.ant-modal .task-form');
      await expect(form).toBeVisible();
      expect(await form.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await form.getByRole('button', {name: 'Hủy'}).click();
      await expect(form).toBeHidden();
    }
  }
  if(mobile)await page.getByRole('button',{name:'Mở menu'}).click();
  await page.getByRole('button',{name:'Đăng xuất'}).click();
  await expect(page.getByRole('heading', {name: 'Đăng nhập'})).toBeVisible();
});
