import { expect, test } from '@playwright/test';

const profileUrl = 'https://www.yamang02.com/';

test('brand name, font, titles, and shell header dimensions are stable', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';
  await page.goto('/resume');
  await page.evaluate(() => document.fonts.ready);

  const brand = page.getByRole('link', { name: '야망록', exact: true });
  await expect(brand).toBeVisible();
  await expect(brand).toHaveCSS('font-family', /Griun PolSensibility/);
  expect(await page.evaluate(() => document.fonts.check('16px "Griun PolSensibility"', '야망록'))).toBe(true);
  await expect(page.locator('header')).toHaveCSS('height', narrow ? '89px' : '45px');
  await expect(page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '이력' }))
    .toHaveCSS('min-height', '44px');
  await expect(page.locator('header').getByRole('link', { name: '프로필' })).toHaveCount(0);
  await expect(page).toHaveTitle('YamangLog');

  await page.goto('/projects/archive');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveTitle('기록 아카이브 | YamangLog');
});

test('profile is the first resume head icon link on every resume tab', async ({ page }) => {
  for (const path of ['/resume', '/resume/developer', '/resume/educator', '/resume/entrepreneur']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const headLinks = page.locator('main [class*="links"] a');
    const first = headLinks.first();
    await expect(first).toHaveAttribute('href', profileUrl);
    await expect(first).toHaveAttribute('aria-label', '프로필');
    await expect(first).toHaveAttribute('title', '프로필');
    await expect(first).toHaveAttribute('target', '_blank');
    await expect(first).toHaveAttribute('rel', 'noreferrer');
    await expect(first.locator('svg')).toHaveCount(1);
    await expect(page.getByRole('link', { name: '개인 블로그', exact: true })).toHaveCount(0);
  }
});
