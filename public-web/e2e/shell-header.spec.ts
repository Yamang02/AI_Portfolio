import { expect, test } from '@playwright/test';

test('header appearance, navigation hover and fixed brand typography are stable', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';
  let releaseFont: (() => void) | undefined;
  let fontRequestedResolve: (() => void) | undefined;
  const fontGate = new Promise<void>((resolve) => { releaseFont = resolve; });
  const fontRequested = new Promise<void>((resolve) => { fontRequestedResolve = resolve; });
  await page.route('**/fonts/reatic/REATICFixed-WideBold.otf', async (route) => {
    fontRequestedResolve?.();
    await fontGate;
    await route.continue();
  });
  await page.goto('/resume', { waitUntil: 'domcontentloaded' });

  const header = page.locator('header').first();
  await expect(header).toHaveCSS('height', narrow ? '89px' : '45px');
  const background = await header.evaluate((element) => getComputedStyle(element).backgroundColor);
  const alpha = background.match(/\/\s*([0-9.]+)\s*\)?$/)?.[1];
  expect(alpha).toBeDefined();
  expect(Number(alpha)).toBeGreaterThan(0);
  expect(Number(alpha)).toBeLessThan(1);
  await expect(header).toHaveCSS('backdrop-filter', /blur\(16px\)/);
  await expect(header).toHaveCSS('border-bottom-width', '1px');
  await expect(header).toHaveCSS('border-bottom-color', 'rgb(227, 232, 234)');

  const nav = page.getByRole('navigation', { name: '주 메뉴' });
  const current = nav.getByRole('link', { name: '이력' });
  await expect(current).toHaveCSS('color', 'rgb(56, 104, 75)');
  expect(await current.evaluate((element) => getComputedStyle(element, '::after').borderBottomWidth)).toBe('2px');
  expect(await current.evaluate((element) => getComputedStyle(element, '::after').borderBottomColor)).toBe('rgb(56, 104, 75)');
  const underlineGap = await current.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const text = range.getBoundingClientRect();
    const style = getComputedStyle(element, '::after');
    const lineTop = element.getBoundingClientRect().bottom - Number.parseFloat(style.bottom) - Number.parseFloat(style.borderBottomWidth);
    return lineTop - text.bottom;
  });
  expect(Math.abs(underlineGap - 2)).toBeLessThanOrEqual(1);
  const inactive = nav.getByRole('link', { name: '프로젝트' });
  await inactive.hover();
  await expect(inactive).toHaveCSS('text-decoration-line', 'none');
  await expect(inactive).toHaveCSS('color', 'rgb(56, 104, 75)');

  const brand = page.getByRole('link', { name: '야망록', exact: true });
  await expect(brand).toBeVisible();
  const ambition = brand.locator('span').nth(0);
  const log = brand.locator('span').nth(1);
  await expect(ambition).toHaveCSS('font-family', /REATICFixed/);
  await expect(log).toHaveCSS('font-family', /REATICFixedWide/);
  await expect(brand).toHaveCSS('color', 'rgb(30, 36, 39)');
  await expect(brand).toHaveCSS('font-size', '20px');

  await Promise.race([fontRequested, page.waitForTimeout(1000)]);
  const navFirst = nav.getByRole('link').first();
  const firstNavX = await navFirst.evaluate((element) => element.getBoundingClientRect().x);
  const reservedLogWidth = await log.evaluate((element) => element.getBoundingClientRect().width);
  expect(reservedLogWidth).toBe(20);
  await brand.hover();
  expect(await navFirst.evaluate((element) => element.getBoundingClientRect().x)).toBe(firstNavX);
  releaseFont?.();
  await page.evaluate(async () => {
    await document.fonts.load('700 20px REATICFixedWide', '록');
    await document.fonts.ready;
  });
  expect(await navFirst.evaluate((element) => element.getBoundingClientRect().x)).toBe(firstNavX);
  await brand.focus();
  expect(await navFirst.evaluate((element) => element.getBoundingClientRect().x)).toBe(firstNavX);
});

test('reduced motion keeps the fixed Korean brand without a stretch animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/resume');
  const brand = page.getByRole('link', { name: '야망록', exact: true });
  await brand.hover();
  expect(await brand.locator('span').nth(1).evaluate((element) => element.getAnimations().length)).toBe(0);
  await expect(brand).toHaveAccessibleName('야망록');
});
