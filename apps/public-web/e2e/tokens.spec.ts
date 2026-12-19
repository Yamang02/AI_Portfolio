import { expect, test } from '@playwright/test';

test('token specimen renders with mono names and fits a narrow viewport', async ({ page }) => {
  await page.goto('/dev/tokens');
  await expect(page.getByRole('heading', { name: '토큰 견본' })).toBeVisible();
  const token = page.locator('code').filter({ hasText: '--ds-color-bg-base' }).first();
  await expect(token).toBeVisible();
  expect(await token.evaluate((element) => getComputedStyle(element).fontFamily)).toMatch(/^"?IBM Plex Mono"?/);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
