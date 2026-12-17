import { expect, test } from '@playwright/test';

test('event opens over teaching, changes content, closes, and supports direct entry', async ({ page }, testInfo) => {
  await page.goto('/teaching/workshop');
  const opener = page.getByRole('link', { name: '봄 행사' });
  await opener.click();
  await expect(page).toHaveURL(/\/events\/spring$/);
  const dialog = page.getByRole('dialog', { name: '봄 행사' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('outline-style', 'none');
  await expect(page.getByRole('heading', { name: '봄 행사', level: 2 })).toBeVisible();
  await expect(dialog.getByRole('button', { name: '닫기' })).toBeFocused();
  await expect(dialog.getByRole('heading', { name: '소개' })).toHaveCount(0);
  await expect(dialog.getByText('행사', { exact: true })).toHaveCount(0);
  await expect(dialog.locator('[class*="meta"]')).toContainText('행사 ·');
  const titleBox = await dialog.getByRole('heading', { name: '봄 행사' }).boundingBox();
  const closeBox = await dialog.getByRole('button', { name: '닫기' }).boundingBox();
  expect(Math.abs((titleBox!.y + titleBox!.height / 2) - (closeBox!.y + closeBox!.height / 2))).toBeLessThanOrEqual(1);
  const activityRow = dialog.locator('[class*="row"]').filter({ hasText: '기록 워크숍' });
  await expect(activityRow).not.toContainText('2024.03');
  const relatedRow = dialog.locator('[class*="relatedRow"]');
  await expect(relatedRow.locator('svg')).toHaveCount(0);
  const relatedLink = relatedRow.getByRole('link').first();
  const relatedPeriod = relatedRow.locator('[class*="period"]');
  if (testInfo.project.name === 'wide') {
    const [linkBox, periodBox] = await Promise.all([relatedLink.boundingBox(), relatedPeriod.boundingBox()]);
    expect(Math.abs((linkBox!.y + linkBox!.height / 2) - (periodBox!.y + periodBox!.height / 2))).toBeLessThanOrEqual(1);
    expect(periodBox!.x).toBeGreaterThan(linkBox!.x + linkBox!.width);
    await expect(relatedPeriod).toHaveCSS('color', 'rgb(88, 96, 100)');
  } else {
    expect((await relatedLink.boundingBox())!.y).toBeLessThan((await relatedPeriod.boundingBox())!.y);
  }
  const headerBottom = await dialog.locator('[class*="modalHeader"]').evaluate((element) => {
    const box = element.getBoundingClientRect();
    return { bottom: box.bottom, border: getComputedStyle(element).borderBottomWidth };
  });
  expect(headerBottom.border).toBe('1px');
  const introduction = dialog.locator('[class*="introduction"]');
  const introBox = await introduction.boundingBox();
  expect(headerBottom.bottom).toBeGreaterThanOrEqual(introBox!.y + introBox!.height);
  await dialog.evaluate((element) => {
    const filler = document.createElement('div');
    filler.style.height = '1000px';
    element.append(filler);
    element.scrollTop = 240;
    element.dispatchEvent(new Event('scroll'));
  });
  await expect(dialog.locator('[class*="modalHeader"]')).toHaveAttribute('data-scrolled', 'true');
  await expect(dialog.locator('[class*="titleRow"]')).toHaveCSS('border-bottom-width', '1px');
  await expect(activityRow.getByRole('link', { name: '기록 워크숍' })).toHaveCSS('text-decoration-line', 'underline');
  await dialog.getByRole('link', { name: '가을 행사' }).click();
  await expect(page.getByRole('dialog', { name: '가을 행사' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/teaching\/workshop$/);
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(page).toHaveURL(/\/events\/spring$/);
  await page.reload();
  const directDialog = page.getByRole('dialog', { name: '봄 행사' });
  await expect(directDialog).toBeVisible();
  await expect(page.getByRole('heading', { name: '이력', level: 1 })).toBeVisible();
  await expect(directDialog.getByRole('button', { name: '닫기' })).toBeFocused();
  await directDialog.getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('link', { name: '← 목록' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  await page.goto('/events/spring');
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole('dialog', { name: '봄 행사' }).getByRole('link', { name: '가을 행사' }).click();
  await expect(page).toHaveURL(/\/events\/autumn$/);
  await expect(page.getByRole('dialog', { name: '가을 행사' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await page.goto('/events/spring');
  await page.getByRole('dialog', { name: '봄 행사' }).getByRole('button', { name: '닫기' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/events/spring');
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await page.goto('/events/missing'))?.status()).toBe(404);
});

test('detail navigation, empty contents, series and relations', async ({ page }, testInfo) => {
  await page.goto('/writing/note');
  if (testInfo.project.name === 'wide') await expect(page.getByRole('complementary', { name: '목차' })).toBeVisible();
  else await expect(page.getByRole('button', { name: /목차/ })).toHaveCount(1);
  await expect(page.getByRole('link', { name: '만드는 과정' })).toBeVisible();
  await page.goto('/writing/archive-story?series=building');
  await expect(page.getByRole('link', { name: /다음/ })).toBeVisible();
  await page.getByRole('link', { name: '기록 아카이브' }).click();
  await expect(page).toHaveURL(/\/projects\/archive$/);
  await page.getByRole('link', { name: '아카이브 만들기' }).click();
  await expect(page).toHaveURL(/\/writing\/archive-story$/);
  await page.goto('/teaching/mentoring');
  await expect(page.getByRole('heading', { name: '회차' })).toHaveCount(0);
  await page.goto('/activities/community');
  await expect(page.getByRole('link', { name: '← 목록' })).toHaveAttribute('href', '/resume');
  await page.getByRole('link', { name: '← 목록' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  expect((await page.goto('/projects/missing'))?.status()).toBe(404);
});

test('Activity returns to the detail or event background that opened it', async ({ page }) => {
  await page.goto('/projects/archive');
  await page.getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await page.getByRole('link', { name: '← 목록' }).click();
  await expect(page).toHaveURL(/\/projects\/archive$/);
  await page.goto('/teaching/workshop');
  await page.getByRole('link', { name: '봄 행사' }).click();
  await page.getByRole('dialog', { name: '봄 행사' }).getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await page.getByRole('link', { name: '← 목록' }).click();
  await expect(page).toHaveURL(/\/teaching\/workshop$/);
});

test('writing uses the selected series and its boundary neighbors', async ({ page }) => {
  await page.goto('/writing?series=notes');
  await page.getByRole('link', { name: /아카이브 만들기/ }).click();
  await expect(page).toHaveURL(/series=notes/);
  await expect(page.getByRole('link', { name: /이전/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /다음/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '기록 노트' })).toBeVisible();
  await expect(page.getByRole('link', { name: '만드는 과정' })).toHaveCount(0);
  await page.goto('/writing/archive-story');
  await expect(page.getByRole('link', { name: '기록 노트' })).toBeVisible();
  await expect(page.getByRole('link', { name: '만드는 과정' })).toBeVisible();
  await expect(page.getByRole('link', { name: /이전|다음/ })).toHaveCount(0);
});

test('detail chips open the corresponding filtered lists', async ({ page }) => {
  await page.goto('/projects/archive');
  await page.getByRole('link', { name: 'TypeScript' }).click();
  await expect(page).toHaveURL(/technology=TypeScript/);
  await page.goto('/writing/archive-story');
  await page.getByRole('link', { name: '기록', exact: true }).click();
  await expect(page).toHaveURL(/tag=/);
});

test('missing activity and event return HTTP 404', async ({ page }) => {
  expect((await page.goto('/activities/missing'))?.status()).toBe(404);
  expect((await page.goto('/events/missing'))?.status()).toBe(404);
});

test('table of contents navigates to existing sections', async ({ page }, testInfo) => {
  await page.goto('/teaching/workshop');
  if (testInfo.project.name === 'narrow') {
    await page.getByRole('button', { name: '목차 열기' }).click();
    await page.getByRole('dialog', { name: '목차' }).getByRole('link', { name: '회차' }).click();
    await expect(page.getByRole('dialog', { name: '목차' })).not.toBeVisible();
  } else {
    await page.getByRole('navigation', { name: '목차 항목' }).getByRole('link', { name: '회차' }).click();
  }
  await expect(page).toHaveURL(/#sessions$/);
  await expect(page.locator('#sessions')).toBeVisible();
});

for (const [section, id] of [
  ['projects', 'archive'], ['teaching', 'workshop'], ['writing', 'archive-story'],
] as const) {
  test(`${section}: direct detail returns to the default list`, async ({ page }) => {
    await page.goto(`/${section}/${id}`);
    await page.getByRole('link', { name: '← 목록' }).click();
    await expect(page).toHaveURL(new RegExp(`/${section}$`));
    expect((await page.goto(`/${section}/missing`))?.status()).toBe(404);
  });
}

test('event close controls, Back, backdrop, focus and activity navigation', async ({ page }, testInfo) => {
  await page.goto('/teaching/workshop');
  await page.evaluate(() => window.scrollTo(0, 200));
  const opener = page.getByRole('link', { name: '봄 행사' });
  await opener.scrollIntoViewIfNeeded();
  for (const action of ['close', 'back', ...(testInfo.project.name === 'wide' ? ['outside'] : [])]) {
    await opener.click();
    const originalScroll = await page.evaluate(() => window.scrollY);
    const dialog = page.getByRole('dialog', { name: '봄 행사' });
    await expect(dialog).toBeVisible();
    if (action === 'close') await dialog.getByRole('button', { name: '닫기' }).click();
    else if (action === 'back') await page.goBack();
    else await page.mouse.click(5, 5);
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(originalScroll);
  }
  await opener.click();
  const dialog = page.getByRole('dialog', { name: '봄 행사' });
  if (testInfo.project.name === 'narrow') {
    const box = await dialog.boundingBox();
    expect(box?.width).toBe(375);
    expect(box?.height).toBeGreaterThanOrEqual(812);
  }
  await dialog.getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('Markdown supports Mermaid, theme change, keyboard disclosure and copying', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/projects/archive');
  const diagram = page.locator('main svg[id^="mermaid-"]');
  await expect(diagram).toBeVisible();
  const before = await diagram.innerHTML();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => diagram.innerHTML()).not.toBe(before);
  await page.getByRole('button', { name: '복사' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('graph LR');
  const summary = page.locator('main summary').filter({ hasText: '자세히' });
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(summary.locator('..')).toHaveAttribute('open', '');
  await page.keyboard.press('Enter');
  await expect(summary.locator('..')).not.toHaveAttribute('open', '');
});

for (const section of [
  { path: 'projects', count: 15, mode: 'all' },
  { path: 'teaching', count: 30, mode: 'more' },
  { path: 'writing', count: 12, mode: 'pages' },
]) {
  test(`${section.path}: detail returns to conditions, loaded range and scroll`, async ({ page }, testInfo) => {
    await page.goto(`/${section.path}?sort=recent`);
    if (section.mode === 'more') await page.getByRole('button', { name: '더 보기' }).click();
    if (section.mode === 'pages') await (testInfo.project.name === 'narrow'
      ? page.locator('[class*="narrowPages"] a[aria-label="다음 페이지"]')
      : page.getByRole('link', { name: '2', exact: true })).click();
    await expect(page).toHaveURL(section.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    const links = page.locator(`main a[href^="/${section.path}/"]`);
    await expect(links).toHaveCount(section.count);
    await links.last().scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await links.last().click();
    await page.getByRole('link', { name: '← 목록' }).click();
    await expect(page).toHaveURL(section.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    await expect(links).toHaveCount(section.count);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 20);
    await links.last().click();
    await expect(page).toHaveURL(new RegExp(`/${section.path}/[^?]+`));
    await page.goBack();
    await expect(page).toHaveURL(section.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    await expect(links).toHaveCount(section.count);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 20);
  });
}
