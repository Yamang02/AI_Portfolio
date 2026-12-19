import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3120';
const apiBaseURL = process.env.PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? 'http://127.0.0.1:3201';

export default defineConfig({
  testDir: './e2e/api',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'pnpm run start --port 3120',
    env: {
      PUBLIC_API_BASE_URL: apiBaseURL,
      PUBLIC_WEB_DATA_ADAPTER: 'api',
      PUBLIC_API_DATABASE_URL: '',
      PUBLIC_API_TEST_DATABASE_URL: '',
      PORT: '3120',
    },
    url: `${baseURL}/robots.txt`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
