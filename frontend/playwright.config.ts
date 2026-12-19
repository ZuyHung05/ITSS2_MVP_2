import { defineConfig, devices } from '@playwright/test';

const externalBase = !!process.env.PLAYWRIGHT_BASE_URL &&
  !/^http:\/\/(?:127\.0\.0\.1|localhost):4200\/?$/.test(process.env.PLAYWRIGHT_BASE_URL);

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  workers: 1,
  outputDir: '../.scratch/playwright-results',
  reporter: [['list'], ['html', { outputFolder: '../.scratch/playwright-report', open: 'never' }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4200',
    trace: 'retain-on-failure',
    storageState: process.env.PLAYWRIGHT_STORAGE_STATE || undefined,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: externalBase ? [] : [
    { command: 'cd ../backend && SPRING_PROFILES_ACTIVE=dev MAVEN_USER_HOME=.m2 ./mvnw -Dmaven.repo.local=.m2 spring-boot:run', url: 'http://127.0.0.1:8080/api/health', reuseExistingServer: !process.env.CI, timeout: 120000 },
    { command: 'npm start', url: 'http://127.0.0.1:4200', reuseExistingServer: !process.env.CI, timeout: 120000 },
  ],
});
