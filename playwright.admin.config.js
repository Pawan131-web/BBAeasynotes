import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/admin',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 60000,
  reporter: [
    ['list'],
    ['./e2e/adminMarkdownReporter.js'],
    ['html', { outputFolder: 'playwright-report-admin', open: 'never' }],
  ],
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'Desktop Chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: [
    {
      command: 'node --env-file=backend/.env.test backend/src/server.js',
      port: 4100,
      timeout: 60000,
      reuseExistingServer: true,
      cwd: '..',
    },
    {
      command: 'npx next dev -p 3100',
      port: 3100,
      timeout: 60000,
      reuseExistingServer: true,
      env: {
        PORT: '3100',
        API_URL: 'http://localhost:4100/api',
        NEXT_PUBLIC_API_URL: 'http://localhost:4100/api',
        SITE_URL: 'http://localhost:3100',
        NODE_ENV: 'test',
      },
    },
  ],
});
