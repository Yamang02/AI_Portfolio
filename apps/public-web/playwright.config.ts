import { defineConfig, devices } from '@playwright/test';

const port = 3110;
const baseURL = `http://localhost:${port}`;

// 운영 빌드를 띄워 확인한다. 넓음(1280)·좁음(375) 두 폭에서 같은 흐름을 돌린다.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'wide',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'narrow',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, hasTouch: true },
    },
  ],
  webServer: {
    command: `pnpm run build && pnpm run start --port ${port}`,
    env: {
      ...process.env,
      PUBLIC_WEB_DATA_ADAPTER: 'fixture',
      PUBLIC_WEB_DEV_ROUTES: '1',
    },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
