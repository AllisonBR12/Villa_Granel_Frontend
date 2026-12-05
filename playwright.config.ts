import { defineConfig, devices } from '@playwright/test';

const base_url = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3001';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: base_url,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev',
    url: base_url,
    reuseExistingServer: !process.env.CI,
  },
});
