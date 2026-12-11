import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from '@playwright/test';

const routes = (process.env.PLAYWRIGHT_ROUTES ?? '/dashboard,/my-tasks')
  .split(',')
  .map((route) => route.trim())
  .filter(Boolean);

for (const route of routes) {
  test(`capture ${route}`, async ({ page }, testInfo) => {
    await page.goto(route, { waitUntil: 'networkidle' });
    const name = route === '/' ? 'home' : route.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9-_]+/gi, '-');
    const directory = join('..', '.scratch', 'screenshots', testInfo.project.name);
    await mkdir(directory, { recursive: true });
    await page.screenshot({ path: join(directory, `${name}.png`), fullPage: true });
  });
}
