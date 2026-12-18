import { expect, test } from '@playwright/test';

const cases = [
  { path: '/projects?search=%EA%B0%80%EC%83%81&participation=team&status=completed&technology=React&sort=recent&page=2',
    heading: '프로젝트' },
  { path: '/teaching?search=%EA%B0%80%EC%83%81&type=course&organization=library&role=%EA%B0%95%EC%82%AC&sort=oldest&page=2',
    heading: '교육' },
  { path: '/writing?series=building&type=note&tag=%EA%B8%B0%EB%A1%9D&sort=oldest&page=2', heading: '글' },
];

for (const item of cases) {
  test(`${item.heading}: direct URL and reload preserve results`, async ({ page }) => {
    await page.goto(item.path);
    await expect(page.getByRole('heading', { name: item.heading, level: 1 })).toBeVisible();
    const count = await page.locator('main strong').filter({ hasText: /건$/ }).first().innerText();
    const firstSelector = item.heading === '교육' ? 'main button[aria-controls^="teaching-details-"]' :
      'main a[href^="/' + (item.heading === '프로젝트' ? 'projects' : 'writing') + '/"]';
    const first = await page.locator(firstSelector).first().innerText();
    await page.reload();
    await expect(page.locator('main strong').filter({ hasText: /건$/ }).first()).toHaveText(count);
    await expect.poll(() => page.locator(firstSelector).first().innerText()).toBe(first);
  });
}

test('changing conditions updates URL and Back restores the previous condition', async ({ page }) => {
  await page.goto('/projects');
  await page.getByRole('button', { name: '필터', exact: true }).click();
  await page.getByRole('checkbox', { name: '팀' }).check();
  await expect(page).toHaveURL(/participation=team/);
  await page.goBack();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByText('15건')).toBeVisible();
});

for (const item of [
  { path: 'projects', other: '글', otherPath: 'writing', count: 15, mode: 'all' },
  { path: 'teaching', other: '프로젝트', otherPath: 'projects', count: 30, mode: 'more' },
  { path: 'writing', other: '교육', otherPath: 'teaching', count: 12, mode: 'pages' },
]) {
  test(`${item.path}: loaded range and scroll return after visiting another list`, async ({ page }, testInfo) => {
    await page.goto(`/${item.path}?sort=recent`);
    if (item.mode === 'more') await page.getByRole('button', { name: '더 보기' }).click();
    if (item.mode === 'pages') await (testInfo.project.name === 'narrow'
      ? page.locator('[class*="narrowPages"] a[aria-label="다음 페이지"]')
      : page.getByRole('link', { name: '2', exact: true })).click();
    await expect(page).toHaveURL(item.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    const teaching = item.path === 'teaching';
    const links = page.locator(`main a[href^="/${item.path}/"]`);
    const rows = page.locator('main button[aria-controls^="teaching-details-"]');
    if (teaching) await expect(rows).toHaveCount(item.count);
    else await expect(links).toHaveCount(item.count);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(100);
    await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: item.other, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${item.otherPath}$`));
    await page.goBack();
    await expect(page).toHaveURL(item.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    if (teaching) await expect(rows).toHaveCount(item.count);
    else await expect(links).toHaveCount(item.count);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 20);
  });
}

test('category counts reflect other conditions and retain zero-count options', async ({ page }, testInfo) => {
  await page.goto('/teaching?organization=center');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const panel = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '분류' }) :
    page.getByRole('complementary', { name: '분류 패널' });
  await expect(panel.getByText('워크숍 1')).toBeVisible();
  await expect(panel.getByText('강좌 0')).toBeVisible();
  await expect(panel.getByLabel('강좌', { exact: false })).toBeDisabled();
  await page.goto('/teaching?organization=center&type=course');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  await expect(panel.getByLabel('강좌', { exact: false })).toBeEnabled();
  await panel.getByLabel('강좌', { exact: false }).uncheck();
  await expect(page).not.toHaveURL(/type=course/);
});

test('empty search offers a way to clear the search', async ({ page }) => {
  await page.goto('/writing?search=notfound');
  await expect(page.getByText('“notfound”에 맞는 기록이 없습니다')).toBeVisible();
  await page.locator('button[title="검색어 지우기"]').click();
  await expect(page).toHaveURL(/\/writing$/);
  await expect(page.getByText('27건')).toBeVisible();
});

test('series selection shows its information and writing order', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const panel = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '분류' }) :
    page.getByRole('complementary', { name: '분류 패널' });
  await panel.getByRole('button', { name: '기록 노트 2' }).click();
  await expect(page).toHaveURL(/series=notes/);
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류 닫기' }).click();
  await expect(page.getByRole('heading', { name: '기록 노트' })).toBeVisible();
  const links = page.locator('main a[href^="/writing/"]');
  await expect(links.first()).toContainText('제목 없이 남기는 짧은 기록입니다.');
  await expect(links.nth(1)).toContainText('아카이브 만들기');
});
