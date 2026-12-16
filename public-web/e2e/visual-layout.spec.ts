import { expect, test } from '@playwright/test';

test('목록 컨트롤과 결과의 기준선', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('textbox', { name: '검색' })).toBeVisible();
  await expect(page.locator('main article').first()).toBeVisible();
  const measurements = await page.evaluate(() => {
    const input = document.querySelector('main input')!;
    const sort = [...document.querySelectorAll('main button')].find((element) => element.textContent?.startsWith('정렬:'))!;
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
      visibleCountBottom: textRect(count).bottom };
  });
  expect(Math.abs(measurements.inputTop - measurements.h1 - 24)).toBeLessThan(1);
  if (page.viewportSize()!.width >= 640) {
    expect(Math.abs(measurements.inputTop - measurements.sortTop)).toBeLessThan(2);
    expect(Math.abs(measurements.countTop - measurements.input - 24)).toBeLessThan(1);
  } else {
    expect(measurements.sortTop).toBeGreaterThanOrEqual(measurements.input);
  }
  expect(measurements.countTop - measurements.input).toBeGreaterThanOrEqual(24);
  expect(measurements.cardTop - measurements.countBottom).toBeGreaterThanOrEqual(8);
  expect(measurements.cardTop - measurements.countBottom).toBeLessThanOrEqual(16);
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

test('상세의 Markdown 및 공통 섹션 제목은 같은 선을 가진다', async ({ page }) => {
  await page.goto('/projects/archive');
  const widths = await page.locator('main h2').evaluateAll((elements) => elements.map((element) => {
    const own = getComputedStyle(element).borderTopWidth;
    const parent = element.parentElement ? getComputedStyle(element.parentElement).borderTopWidth : '0px';
    return Math.max(parseFloat(own), parseFloat(parent));
  }));
  expect(widths.length).toBeGreaterThan(1);
  expect(widths.every((width) => width === 2)).toBeTruthy();
});

test('목차의 현재 링크와 다른 링크의 글자 위치가 같다', async ({ page }, testInfo) => {
  await page.goto('/dev/components');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '목차 열기' }).click();
  const nav = page.getByRole('navigation', { name: '목차 항목' }).filter({ visible: true });
  const positions = await nav.locator('a').evaluateAll((elements) => elements.map((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().left;
  }));
  expect(positions.length).toBeGreaterThan(1);
  expect(Math.max(...positions) - Math.min(...positions)).toBeLessThanOrEqual(1);
});

test('패널 머리 줄은 본문 행에 맞는다', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') {
    const categoryButton = await page.getByRole('button', { name: '분류 열기' }).boundingBox();
    const search = await page.getByRole('textbox', { name: '검색' }).boundingBox();
    const sort = await page.getByRole('button', { name: /^정렬:/ }).boundingBox();
    expect(Math.abs(categoryButton!.x - search!.x)).toBeLessThan(2);
    expect(Math.abs(categoryButton!.y - sort!.y)).toBeLessThan(2);
    return;
  }
  const category = await page.getByRole('button', { name: '분류 접기' }).boundingBox();
  const categoryLabel = await page.getByRole('complementary', { name: '분류 패널' }).getByText('분류', { exact: true }).boundingBox();
  const search = await page.getByRole('textbox', { name: '검색' }).boundingBox();
  expect(Math.abs(category!.y - search!.y)).toBeLessThan(2);
  expect(categoryLabel!.x).toBeLessThan(category!.x);
  await page.goto('/projects/archive');
  const toc = await page.getByRole('button', { name: '목차 접기' }).boundingBox();
  const tocLabel = await page.locator('aside').filter({ has: page.getByRole('button', { name: '목차 접기' }) })
    .getByText('목차', { exact: true }).boundingBox();
  const heading = await page.locator('main h2').first().boundingBox();
  expect(Math.abs(toc!.y - heading!.y)).toBeLessThan(2);
  expect(tocLabel!.x - (toc!.x + toc!.width)).toBeGreaterThanOrEqual(0);
  expect(tocLabel!.x - (toc!.x + toc!.width)).toBeLessThanOrEqual(8);
});

test('분류 머리와 첫 묶음의 보이는 간격', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류 열기' }).click();
  const panel = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '분류' }) : page.getByRole('complementary', { name: '분류 패널' });
  const gap = await panel.evaluate((node) => {
    const rect = (element: Element) => { const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect(); };
    return rect(node.querySelector('legend > span')!).top - rect(node.querySelector('strong')!).bottom;
  });
  expect(Math.abs(gap - 24)).toBeLessThanOrEqual(2);
});
