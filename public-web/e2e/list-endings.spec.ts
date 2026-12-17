import { expect, test } from '@playwright/test';

test('short pages pin the footer and long pages leave it after content', async ({ page }) => {
  await page.goto('/missing-route');
  const shortFooter = await page.locator('footer').boundingBox();
  expect(Math.abs(shortFooter!.y + shortFooter!.height - await page.evaluate(() => innerHeight))).toBeLessThanOrEqual(1);
  await page.goto('/projects?search=no-matching-project');
  const emptyFooter = await page.locator('footer').boundingBox();
  expect(Math.abs(emptyFooter!.y + emptyFooter!.height - await page.evaluate(() => innerHeight))).toBeLessThanOrEqual(1);
  await page.goto('/projects');
  const lastCard = await page.locator('main article').last().boundingBox();
  const footer = await page.locator('footer').boundingBox();
  expect(footer!.y).toBeGreaterThan(lastCard!.y + lastCard!.height);
});

test('projects shows all results and strips page from URLs', async ({ page }) => {
  await page.goto('/projects?page=2');
  await expect(page.locator('main article')).toHaveCount(15);
  await expect(page.getByRole('button', { name: '더 보기' })).toHaveCount(0);
  await page.getByRole('searchbox').fill('기록');
  await expect(page).toHaveURL(/\/projects\?search=%EA%B8%B0%EB%A1%9D$/);
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
});

test('teaching loads 24 at a time and restores its range after detail', async ({ page }) => {
  await page.goto('/teaching');
  const rows = page.locator('[role="table"] [role="row"]:not([class*="tableHeader"])');
  await expect(rows).toHaveCount(24);
  const more = page.getByRole('button', { name: '더 보기' });
  const before = await more.boundingBox();
  await expect(more).toHaveCSS('border-top-width', '1px');
  await more.click();
  await expect(page).toHaveURL(/page=2/);
  await expect(rows).toHaveCount(30);
  const yearTitles = await page.locator('[role="rowgroup"] h2').allTextContents();
  expect(new Set(yearTitles).size).toBe(yearTitles.length);
  const titleLink = page.locator('[role="rowgroup"] a').first();
  await titleLink.click();
  await page.getByRole('link', { name: '교육 목록으로 돌아가기' }).click();
  await expect(page).toHaveURL(/\/teaching\?page=2$/);
  await expect(rows).toHaveCount(30);
  await expect(page.getByRole('button', { name: '더 보기' })).toHaveCount(0);
  expect(before!.height).toBe(44);
  await page.getByRole('searchbox').fill('찾을 수 없는 교육');
  await expect(page).toHaveURL('/teaching?search=%EC%B0%BE%EC%9D%84+%EC%88%98+%EC%97%86%EB%8A%94+%EA%B5%90%EC%9C%A1');
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
});

test('writing uses pushable numbered pages and resets page when conditions change', async ({ page }, testInfo) => {
  await page.goto('/writing');
  const rows = page.locator('main article');
  await expect(rows).toHaveCount(12);
  await expect(page.locator('nav[aria-label="페이지"] a[aria-current="page"]')).toHaveText('1');
  await expect(page.locator('nav[aria-label="페이지"] span[aria-disabled="true"]').first()).toHaveAttribute('aria-label', '이전 페이지');
  const pageTwo = testInfo.project.name === 'narrow'
    ? page.locator('[class*="narrowPages"] a[aria-label="다음 페이지"]')
    : page.getByRole('link', { name: '2', exact: true });
  await pageTwo.click();
  await expect(page).toHaveURL(/\/writing\?page=2$/);
  await expect(rows).toHaveCount(12);
  await expect(page.locator('nav[aria-label="페이지"] a[aria-current="page"]')).toHaveText('2');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/writing$/);
  await expect(rows).toHaveCount(12);
  await page.goto('/writing?page=99');
  await expect(page.locator('nav[aria-label="페이지"] a[aria-current="page"]')).toHaveText('3');
  await expect(rows).toHaveCount(3);
  await page.goto('/writing?page=2');
  await page.getByRole('searchbox').fill('가상');
  await expect(page).toHaveURL(/\/writing\?search=%EA%B0%80%EC%83%81$/);
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
});

test('writing shows a compact page count on narrow viewports', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/writing?page=2');
  await expect(page.locator('[class*="narrowPages"]')).toContainText('2 / 3');
  await expect(page.locator('[class*="widePages"]')).toBeHidden();
});
