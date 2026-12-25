import { expect, test } from '@playwright/test';

test('목록 컨트롤과 결과의 기준선', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('searchbox', { name: '검색' })).toBeVisible();
  await expect(page.locator('main article').first()).toBeVisible();
  const measurements = await page.evaluate(() => {
    const input = document.querySelector('main input')!;
    const sort = document.querySelector('main button[title^="정렬:"]')!;
    const count = [...document.querySelectorAll('main strong')].find((element) => element.textContent?.includes('건'))!;
    const card = document.querySelector('main article')!;
    const h1 = document.querySelector('main h1')!;
    const rect = (element: Element) => element.getBoundingClientRect();
    const textRect = (element: Element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect();
    };
    return { h1: rect(h1).bottom, input: rect(input).bottom, inputTop: rect(input).top,
      sortTop: rect(sort).top, countTop: rect(count).top, countBottom: rect(count).bottom, cardTop: rect(card).top,
      visibleCountBottom: textRect(count).bottom,
      resultHeaderTop: rect(document.querySelector('#list-results-header')!).top,
      resultHeaderBottom: rect(document.querySelector('#list-results-header')!).bottom };
  });
  expect(measurements.inputTop).toBeGreaterThan(measurements.h1);
  if (page.viewportSize()!.width >= 640) {
    expect(Math.abs(measurements.inputTop - measurements.sortTop)).toBeLessThan(2);
    expect(Math.abs(measurements.resultHeaderTop - measurements.input - 24)).toBeLessThan(1);
  } else {
    expect(measurements.sortTop).toBeGreaterThanOrEqual(measurements.input);
  }
  expect(measurements.countTop - measurements.input).toBeGreaterThanOrEqual(24);
  expect(measurements.cardTop - measurements.resultHeaderBottom).toBeGreaterThanOrEqual(8);
  expect(measurements.cardTop - measurements.resultHeaderBottom).toBeLessThanOrEqual(16);
  expect(measurements.cardTop - measurements.visibleCountBottom).toBeLessThanOrEqual(24);
});

test('404와 푸터 기준선 및 링크 색', async ({ page }) => {
  await page.goto('/missing-page');
  const result = await page.evaluate(() => {
    const heading = document.querySelector('main h1')!;
    const footer = document.querySelector('footer')!;
    const link = document.querySelector('main a')!;
    return { heading: heading.getBoundingClientRect().left, footer: footer.getBoundingClientRect().left,
      color: getComputedStyle(link).color, primary: getComputedStyle(document.body).color };
  });
  expect(Math.abs(result.heading - result.footer)).toBeLessThan(2);
  expect(result.color).toBe(result.primary);
});

test('상세와 Resume의 섹션 제목 및 Markdown h2 위에는 선이 없다', async ({ page }) => {
  for (const path of ['/projects/archive', '/teaching/workshop', '/writing/archive-story']) {
    await page.goto(path);
    const sectionHeaders = page.locator('main section > [class*="sectionHeader"]');
    expect(await sectionHeaders.count()).toBeGreaterThan(0);
    for (const header of await sectionHeaders.all()) {
      await expect(header).toHaveCSS('border-top-width', '0px');
    }
  }
  for (const path of ['/projects/archive', '/writing/archive-story']) {
    await page.goto(path);
    const markdownHeadings = page.locator('main [class*="markdown"] > h2');
    expect(await markdownHeadings.count()).toBeGreaterThan(0);
    for (const heading of await markdownHeadings.all()) {
      await expect(heading).toHaveCSS('border-top-width', '0px');
    }
  }
  for (const path of ['/resume', '/resume/developer', '/resume/educator', '/resume/entrepreneur']) {
    await page.goto(path);
    const sectionHeaders = page.locator('main section > [class*="sectionHeader"]');
    for (const header of await sectionHeaders.all()) {
      await expect(header).toHaveCSS('border-top-width', '0px');
    }
  }
});

test('목차의 현재 링크와 다른 링크의 글자 위치가 같다', async ({ page }) => {
  await page.goto('/projects/archive');
  // Toc rail only at 1360+; wide (1280) and narrow both use the sheet.
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.getByRole('button', { name: '목차 열기' }).click();
  const nav = page.getByRole('navigation', { name: '목차 항목' }).filter({ visible: true });
  const positions = await nav.locator('a').evaluateAll((elements) => elements.map((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return { level: element.getAttribute('data-level'), left: range.getBoundingClientRect().left };
  }));
  expect(positions.length).toBeGreaterThan(1);
  // Same-level items share a text start; deeper levels step inward.
  for (const level of ['1', '2']) {
    const lefts = positions.filter((item) => item.level === level).map((item) => item.left);
    if (lefts.length > 1) expect(Math.max(...lefts) - Math.min(...lefts)).toBeLessThanOrEqual(1);
  }
  // Heading hierarchy steps the rail line inward (2026-12-25): the nested
  // heading carries data-level 2 and 14px more indent than level 1.
  await page.goto('/writing/archive-story');
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.getByRole('button', { name: '목차 열기' }).click();
  const sheetNav = page.getByRole('dialog', { name: '목차' }).getByRole('navigation', { name: '목차 항목' });
  const levels = await sheetNav.locator('a').evaluateAll((links) =>
    links.map((link) => [link.textContent, link.getAttribute('data-level'),
      Number.parseFloat(getComputedStyle(link).paddingLeft)]));
  expect(levels).toContainEqual(['세부', '2', 27]);
  expect(levels).toContainEqual(['시작', '1', 13]);
});

test('패널 머리 줄은 본문 행에 맞는다', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') {
    const categoryButton = await page.getByRole('button', { name: '분류' }).boundingBox();
    const field = await page.getByRole('searchbox', { name: '검색' }).locator('..').boundingBox();
    const sort = await page.getByRole('button', { name: /^정렬:/ }).boundingBox();
    expect(Math.abs(categoryButton!.x - field!.x)).toBeLessThan(2);
    expect(Math.abs(categoryButton!.y - sort!.y)).toBeLessThan(2);
    return;
  }
  const category = await page.getByRole('button', { name: '분류' }).boundingBox();
  const categoryLabel = await page.getByRole('complementary', { name: '분류 패널' }).getByText('분류', { exact: true }).boundingBox();
  const search = await page.getByRole('searchbox', { name: '검색' }).boundingBox();
  expect(Math.abs(category!.y - search!.y)).toBeLessThan(2);
  expect(categoryLabel!.x).toBeLessThan(category!.x);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/archive');
  const tocGroup = page.locator('main [class*="tocGroup"]');
  const toc = await tocGroup.boundingBox();
  const tocLabel = await tocGroup.getByRole('heading', { name: '목차' }).boundingBox();
  const info = await page.locator('main [data-slot="info"]').boundingBox();
  const titleRow = await page.locator('main h1').boundingBox();
  expect(info!.y - titleRow!.y).toBeGreaterThanOrEqual(16);
  expect(info!.y - titleRow!.y).toBeLessThanOrEqual(24);
  expect(tocLabel!.x).toBeGreaterThanOrEqual(toc!.x);
  // Metadata left (240), toc right (200) of the 720 body.
  expect(Math.abs(info!.width - 240)).toBeLessThanOrEqual(1);
  expect(Math.abs(toc!.width - 200)).toBeLessThanOrEqual(1);
  expect(Math.abs(toc!.x - info!.x - 240 - 48 - 720 - 48)).toBeLessThanOrEqual(1);
  expect(Math.abs(toc!.y - info!.y)).toBeLessThanOrEqual(4);
  await page.setViewportSize({ width: 1100, height: 900 });
  const info1100 = await page.locator('main [data-slot="info"]').boundingBox();
  const body1100 = await page.locator('main [class*="detailintro"]').boundingBox();
  expect(Math.abs(info1100!.width - 240)).toBeLessThanOrEqual(1);
  expect(Math.abs(info1100!.x + info1100!.width + 48 - body1100!.x)).toBeLessThanOrEqual(1);
  await expect(tocGroup.getByRole('heading', { name: '목차' })).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(page.getByRole('button', { name: '목차 열기' })).toBeVisible();
});

test('분류 머리와 첫 묶음의 보이는 간격', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const panel = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '분류' }) : page.getByRole('complementary', { name: '분류 패널' });
  const gap = await panel.evaluate((node) => {
    const rect = (element: Element) => { const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect(); };
    return rect(node.querySelector('legend > span')!).top - rect(node.querySelector('strong')!).bottom;
  });
  expect(Math.abs(gap - 24)).toBeLessThanOrEqual(2);
});
