import { expect, test } from '@playwright/test';

test('header appearance and brand alternation are stable', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';
  await page.clock.install();
  await page.goto('/resume');
  await page.evaluate(() => document.fonts.ready);

  const header = page.locator('header').first();
  await expect(header).toHaveCSS('height', narrow ? '89px' : '45px');
  const background = await header.evaluate((element) => getComputedStyle(element).backgroundColor);
  const alpha = background.match(/\/\s*([0-9.]+)\s*\)?$/)?.[1];
  expect(alpha).toBeDefined();
  expect(Number(alpha)).toBeGreaterThan(0);
  expect(Number(alpha)).toBeLessThan(1);
  expect(await header.evaluate((element) => getComputedStyle(element).backdropFilter)).toContain('blur(16px)');
  await expect(header).toHaveCSS('border-bottom-width', '1px');
  await expect(header).toHaveCSS('border-bottom-color', 'rgb(227, 232, 234)');

  const nav = page.getByRole('navigation', { name: '주 메뉴' });
  const current = nav.getByRole('link', { name: '이력' });
  await expect(current).toHaveCSS('color', 'rgb(56, 104, 75)');
  expect(await current.evaluate((element) => getComputedStyle(element, '::after').borderBottomWidth)).toBe('1px');
  expect(await current.evaluate((element) => getComputedStyle(element, '::after').borderBottomColor)).toBe('rgb(56, 104, 75)');
  const inactive = nav.getByRole('link', { name: '프로젝트' });
  await inactive.hover();
  await expect(inactive).toHaveCSS('text-decoration-line', 'none');
  await expect(inactive).toHaveCSS('color', 'rgb(56, 104, 75)');

  const brand = page.getByRole('link', { name: '야망록', exact: true });
  await expect(brand).toBeVisible();
  const firstNavX = await nav.getByRole('link').first().evaluate((element) => element.getBoundingClientRect().x);
  await page.clock.fastForward(3500);
  await expect(brand.locator('span').nth(1)).toHaveCSS('opacity', '1');
  await expect(brand.locator('span').nth(0)).toHaveCSS('opacity', '0');
  expect(await nav.getByRole('link').first().evaluate((element) => element.getBoundingClientRect().x)).toBe(firstNavX);
  await expect(brand).toHaveCSS('font-family', /Pretendard/);
});

test('reduced motion keeps the Korean brand name', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/resume');
  const brand = page.getByRole('link', { name: '야망록', exact: true });
  await page.clock.fastForward(3500);
  await expect(brand.locator('span').nth(0)).toHaveCSS('opacity', '1');
  await expect(brand.locator('span').nth(1)).toHaveCSS('opacity', '0');
});
