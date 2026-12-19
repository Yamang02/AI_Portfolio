import { expect, test } from '@playwright/test';

const hasApiEnvironment = Boolean(
  process.env.PUBLIC_API_E2E_ENABLED === '1' && process.env.PUBLIC_API_TEST_DATABASE_URL,
);
const apiIsStopped = process.env.PUBLIC_API_E2E_API_DOWN === '1';

test.skip(
  !hasApiEnvironment || !apiIsStopped,
  'Run this check with PUBLIC_API_E2E_API_DOWN=1 after stopping the API process started for P11.',
);

// API failures surface as a server error: never notFound, never fixture or empty data.
// Streaming (loading.tsx) fixes the HTTP status before data loads, so assert the rendered error.
test('API unavailable shows a server error for a data page', async ({ page }) => {
  const response = await page.goto('/projects');
  expect(response?.status()).not.toBe(404);
  await expect(page.getByText(/server error/i)).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: '프로젝트' })).toHaveCount(0);
});
