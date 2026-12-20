import { expect, test } from '@playwright/test';

const profileUrl = 'https://www.yamang02.com/';

test('title template and profile icon remain stable', async ({ page }) => {
  await page.goto('/resume');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveTitle('이력 | 야망록');
  await page.goto('/projects/archive');
  await expect(page).toHaveTitle('기록 아카이브 | 야망록');

  for (const path of ['/resume', '/resume/developer', '/resume/educator', '/resume/entrepreneur']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const first = page.locator('main [class*="links"] a').first();
    await expect(first).toHaveAttribute('href', profileUrl);
    await expect(first).toHaveAttribute('aria-label', '프로필 사이트');
    await expect(first).toHaveAttribute('title', '프로필 사이트');
    await expect(first).toHaveAttribute('target', '_blank');
    await expect(first).toHaveAttribute('rel', 'noreferrer');
    await expect(first.locator('svg')).toHaveClass(/lucide-circle-user/);
    await expect(page.getByRole('link', { name: '개인 블로그', exact: true })).toHaveCount(0);
  }
});
