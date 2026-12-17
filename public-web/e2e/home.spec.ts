import { expect, test } from '@playwright/test';

test('root redirects permanently to resume', async ({ request }) => {
  const response = await request.get('/', { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe('/resume');
});

test('public routes expose titles and descriptions', async ({ page }) => {
  for (const [path, title] of [
    ['/resume', 'YamangLog'], ['/resume/developer', '개발자 이력 | YamangLog'], ['/projects', '프로젝트 | YamangLog'],
    ['/teaching', '교육 | YamangLog'], ['/writing', '글 | YamangLog'],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /[가-힣]/);
  }
  await page.goto('/projects');
  await page.locator('main a[href^="/projects/"]').first().click();
  await expect(page).toHaveTitle(/.+/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
});

test('unknown paths and IDs show the 404 links', async ({ page }) => {
  for (const path of ['/missing-page', '/projects/missing-id']) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: '찾는 기록이 없습니다' })).toBeVisible();
    const nav = page.getByRole('navigation', { name: '다른 페이지' });
    for (const label of ['이력', '프로젝트', '교육', '글']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
    }
  }
});

test('list navigation animates once with an accessible name, but Back and filters do not', async ({ page }, testInfo) => {
  // The motion lasts ~0.6s; waiting for the load event (fonts included) can outlast it.
  await page.goto('/projects', { waitUntil: 'commit' });
  const nav = page.getByRole('navigation', { name: '주 메뉴' });
  await expect(page.getByRole('heading', { level: 1, name: '프로젝트' }))
    .toHaveAttribute('data-jamo-motion', 'playing');
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0, { timeout: 3000 });
  await nav.getByRole('link', { name: '교육', exact: true }).click();
  const heading = page.getByRole('heading', { level: 1, name: '교육' });
  await expect(heading).toHaveAttribute('data-jamo-motion', 'playing');
  await expect(heading).not.toHaveAttribute('data-jamo-motion', 'playing', { timeout: 3000 });
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: '프로젝트' })).toBeVisible();
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0);
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: '교육' })).toBeVisible();
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0);
  await page.goBack();
  await page.getByRole('button', { name: '필터', exact: true }).click();
  await page.getByRole('checkbox', { name: '팀' }).check();
  await expect(page).toHaveURL(/participation=team/);
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0);
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '필터 닫기' }).click();
  const detail = page.locator('main a[href^="/projects/"]').first();
  await detail.click();
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0);
});

test('reduced motion displays the final title immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects');
  const heading = page.getByRole('heading', { level: 1, name: '프로젝트' });
  await expect(heading).toHaveText('프로젝트');
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0);
  await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '교육' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '교육' })).toHaveText('교육');
  await expect(page.locator('[data-jamo-motion]')).toHaveCount(0);
});
