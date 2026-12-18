import { expect, test } from '@playwright/test';
import { expectGap, measureInk, type InkBounds } from './support/ink';

async function sampleListLayout(page: import('@playwright/test').Page) {
  return page.evaluate(async () => {
    const frames = [];
    for (let frame = 0; frame < 3; frame++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const rect = (element: Element | null) => {
        if (!element) return null;
        const box = element.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      };
      const card = document.querySelector('main article');
      frames.push({
        header: rect(document.querySelector('#list-results-header')),
        legend: rect(document.querySelector('#list-results-header ul')),
        firstCard: rect(card),
        grid: rect(card?.parentElement ?? null),
        main: rect(document.querySelector('main')),
        clientWidth: document.documentElement.clientWidth,
      });
    }
    return frames;
  });
}

test('P29: typing, zero results, and clearing keep list header and content geometry stable', async ({ page }) => {
  const initial = page.viewportSize()!.width;
  await page.setViewportSize({ width: initial >= 640 ? 1440 : 375, height: 900 });
  await page.goto('/projects');
  const search = page.getByRole('searchbox', { name: '검색' });
  async function typeAndCheck() {
    const allSamples = [];
    await search.fill('');
    await search.click();
    await page.waitForTimeout(100);
    const currentBaseline = (await sampleListLayout(page))[0]!;
    await search.pressSequentially('기');
    await expect(page.locator('[aria-busy="false"]')).toHaveCount(1);
    await page.waitForTimeout(50);
    await expect(page.getByText(/맞는 기록이 없습니다/)).toHaveCount(0);
    allSamples.push(...await sampleListLayout(page));
    for (const character of 'zzzz') {
      await search.press(character);
      await expect(page.locator('[aria-busy="false"]')).toHaveCount(1);
      await page.waitForTimeout(50);
      allSamples.push(...await sampleListLayout(page));
    }
    await expect(page.getByText(/맞는 기록이 없습니다/)).toBeVisible();
    await search.fill('');
    await expect(search).toHaveValue('');
    allSamples.push(...await sampleListLayout(page));
    for (const sample of allSamples) {
      expect(sample.header).not.toBeNull();
      expect(Math.abs(sample.header!.y - currentBaseline.header!.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(sample.header!.height - currentBaseline.header!.height)).toBeLessThanOrEqual(1);
      expect(sample.main).not.toBeNull();
      expect(Math.abs(sample.main!.x - currentBaseline.main!.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(sample.main!.width - currentBaseline.main!.width)).toBeLessThanOrEqual(1);
      expect(sample.clientWidth).toBe(currentBaseline.clientWidth);
      if (sample.legend && currentBaseline.legend) {
        expect(Math.abs(sample.legend.x - currentBaseline.legend.x)).toBeLessThanOrEqual(1);
      }
      if (sample.grid && currentBaseline.grid) {
        expect(Math.abs(sample.grid.x - currentBaseline.grid.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(sample.grid.width - currentBaseline.grid.width)).toBeLessThanOrEqual(1);
      }
      if (sample.firstCard && currentBaseline.firstCard) {
        expect(Math.abs(sample.firstCard.x - currentBaseline.firstCard.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(sample.firstCard.y - currentBaseline.firstCard.y)).toBeLessThanOrEqual(1);
        expect(Math.abs(sample.firstCard.width - currentBaseline.firstCard.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(sample.firstCard.height - currentBaseline.firstCard.height)).toBeLessThanOrEqual(1);
      }
    }
  }
  await typeAndCheck();
  for (const path of ['/teaching', '/writing']) {
    await page.goto(path);
    await typeAndCheckForPage(page);
  }
});

test('P29 R01: shell alignment and detail back bar stay viewport-safe', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'wide');
  await page.setViewportSize({ width: 1440, height: 1000 });
  const measurements = [];
  for (const path of ['/projects', '/resume', '/projects/archive']) {
    await page.goto(path);
    await expect(page.locator('main h1').first()).toBeVisible();
    measurements.push(await readR01Geometry(page, path, 'top'));
    await page.evaluate(() => window.scrollTo(0, 1100));
    await page.waitForTimeout(100);
    measurements.push(await readR01Geometry(page, path, 'scrolled'));
  }
  await page.goto('/resume');
  await page.getByRole('link', { name: '봄 행사' }).click();
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
  measurements.push(await readR01Geometry(page, 'event-modal', 'open'));

  const baseline = measurements[0]!;
  for (const measure of measurements) {
    expect(Math.abs(measure.logoX - baseline.logoX), `${measure.path} ${measure.state} logo x`).toBeLessThanOrEqual(1);
    expect(Math.abs(measure.h1X - baseline.h1X), `${measure.path} ${measure.state} h1 x`).toBeLessThanOrEqual(1);
    expect(measure.scrollWidth, `${measure.path} ${measure.state} horizontal overflow`).toBeLessThanOrEqual(measure.rootWidth);
  }
  const archiveScrolled = measurements.find((item) => item.path === '/projects/archive' && item.state === 'scrolled')!;
  expect(archiveScrolled.backBarBackgroundLeft).toBe(0);
  expect(archiveScrolled.backBarBackgroundWidth).not.toBeNull();
  expect(Math.abs(archiveScrolled.backBarBackgroundWidth! - archiveScrolled.rootWidth)).toBeLessThanOrEqual(1);
});

async function readR01Geometry(page: import('@playwright/test').Page, path: string, state: string) {
  return page.evaluate(([path, state]) => {
    const logo = document.querySelector('header a')!.getBoundingClientRect();
    const heading = document.querySelector('main h1')!.getBoundingClientRect();
    const backBar = document.querySelector('[class*="backBar"]');
    const background = backBar ? getComputedStyle(backBar, '::before') : null;
    return {
      path,
      state,
      logoX: logo.x,
      h1X: heading.x,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      rootWidth: document.documentElement.getBoundingClientRect().width,
      backBarBackgroundLeft: background ? Number.parseFloat(background.left) : null,
      backBarBackgroundWidth: background ? Number.parseFloat(background.width) : null,
    };
  }, [path, state] as const);
}

async function typeAndCheckForPage(page: import('@playwright/test').Page) {
  const search = page.getByRole('searchbox', { name: '검색' });
  await search.click();
  await page.waitForTimeout(100);
  const baseline = (await sampleListLayout(page))[0]!;
  const samples = [];
  await search.pressSequentially('기');
  await expect(page.locator('[aria-busy="false"]')).toHaveCount(1);
  await expect(page.getByText(/맞는 기록이 없습니다/)).toHaveCount(0);
  samples.push(...await sampleListLayout(page));
  for (const character of 'zzzz') {
    await search.press(character);
    await expect(page.locator('[aria-busy="false"]')).toHaveCount(1);
    await page.waitForTimeout(50);
    samples.push(...await sampleListLayout(page));
  }
  await expect(page.getByText(/맞는 기록이 없습니다/)).toBeVisible();
  await search.fill('');
  samples.push(...await sampleListLayout(page));
  for (const sample of samples) {
    expect(Math.abs(sample.header!.y - baseline.header!.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(sample.header!.height - baseline.header!.height)).toBeLessThanOrEqual(1);
  }
}

test('P29: education sections and entrepreneur project row links follow the resume structure', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.locator('main section h2').first()).toHaveText('경력');
  await expect(page.locator('main section h2').nth(1)).toHaveText('학력');
  await expect(page.locator('main section h2').nth(2)).toHaveText('자격');
  await expect(page.locator('main section h2').nth(3)).toHaveText('주요 프로젝트');
  await expect(page.locator('#full-history')).toHaveCount(0);
  await page.goto('/resume/educator');
  await expect(page.locator('main section h2')).toHaveText(['교육 활동', '교직 경력', '학력']);
  await page.goto('/resume/entrepreneur');
  await expect(page.locator('main a[href="https://example.com"]')).toHaveCount(0);
  const row = page.locator('main article').first();
  await expect(row.locator('a')).toHaveCount(1);
  await expect(row.locator('a')).toHaveAttribute('href', '/projects/archive');
  await expect(row.locator('h3')).toHaveText('기록 아카이브');
});

test('P29: title links have no underline while Markdown sentence links keep it', async ({ page }) => {
  for (const [path, selector] of [
    ['/projects', 'main article h2'],
    ['/writing', 'main article h2'],
    ['/teaching', 'main button[aria-controls^="teaching-details-"] h2'],
    ['/resume', 'main [class*="rowTitle"] a'],
  ] as const) {
    await page.goto(path);
    const link = page.locator(selector).first();
    await expect(link).toBeVisible();
    await expect(link).toHaveCSS('text-decoration-line', 'none');
    await link.hover();
    await expect(link).toHaveCSS('text-decoration-line', 'none');
    await expect(link).toHaveCSS('color', 'rgb(56, 104, 75)');
  }
  await page.goto('/writing/archive-story');
  const inlineLink = await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '#';
    link.textContent = '문장 속 링크';
    document.body.append(link);
    return getComputedStyle(link).textDecorationLine;
  });
  expect(inlineLink).toBe('underline');
});

test('P29: teaching summary metrics use the action color', async ({ page }) => {
  await page.goto('/teaching');
  const number = page.locator('main strong').first();
  await expect(number).toHaveCSS('color', 'rgb(56, 104, 75)');
  const unitColor = await number.evaluate((element) => getComputedStyle(element.parentElement!).color);
  const textColor = await page.locator('body').evaluate((element) => getComputedStyle(element).color);
  expect(unitColor).toBe(textColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(number).toHaveCSS('color', 'rgb(111, 168, 132)');
  const darkUnitColor = await number.evaluate((element) => getComputedStyle(element.parentElement!).color);
  const darkTextColor = await page.locator('body').evaluate((element) => getComputedStyle(element).color);
  expect(darkUnitColor).toBe(darkTextColor);
});

test('P29: entrepreneur row thumbnails and text follow the approved geometry', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: testInfo.project.name === 'wide' ? 1440 : 375, height: 900 });
  await page.goto('/resume/entrepreneur');
  const row = page.locator('main article').first();
  const geometry = await row.evaluate((article) => {
    const link = article.querySelector('a')!;
    const thumbnail = link.querySelector('[class*="thumbnail"]')!;
    const period = link.querySelector('[class*="period"]')!;
    const title = link.querySelector('h3')!;
    const summary = link.querySelector('p')!;
    const rect = (element: Element) => {
      const box = element.getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, height: box.height, bottom: box.bottom };
    };
    return { article: rect(article), thumbnail: rect(thumbnail), period: rect(period), title: rect(title), summary: rect(summary) };
  });
  expect(Math.abs(geometry.thumbnail.width / geometry.thumbnail.height - 16 / 9)).toBeLessThan(0.02);
  expect(Math.abs(geometry.period.y - geometry.thumbnail.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(geometry.title.y - geometry.period.bottom - 4)).toBeLessThanOrEqual(1);
  expect(Math.abs(geometry.summary.y - geometry.title.bottom - 4)).toBeLessThanOrEqual(1);
});

test('P29: pagination current marker follows the page number glyph', async ({ page }) => {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/writing');
  await page.locator('nav[aria-label="페이지"] [class*="widePages"]').getByRole('link', { name: '2' }).click();
  await expect(page).toHaveURL(/page=2/);
  const current = page.locator('nav[aria-label="페이지"] [class*="widePages"] [aria-current="page"] [class*="pageNumber"]');
  await expect(current).toHaveText('2');
  const geometry = await current.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const text = range.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const underline = getComputedStyle(element, '::after');
    const height = Number.parseFloat(underline.borderBottomWidth);
    const top = box.bottom - Number.parseFloat(underline.bottom) - height;
    return { textWidth: text.width, lineWidth: box.width,
      line: { top, bottom: top + height, left: box.left, right: box.right } };
  });
  expect(Math.abs(geometry.lineWidth - geometry.textWidth)).toBeLessThanOrEqual(2);
  const ink = await current.evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  expectGap(ink, geometry.line as InkBounds, 4);
  const numberOne = await page.locator('nav[aria-label="페이지"] [class*="widePages"]').getByRole('link', { name: '1', exact: true }).boundingBox();
  const currentBox = await current.locator('..').boundingBox();
  expect(Math.abs(Math.abs((numberOne!.x + numberOne!.width / 2) -
    (currentBox!.x + currentBox!.width / 2)) - 44)).toBeLessThanOrEqual(1);
  await expect(current.locator('..')).toHaveCSS('font-size', '16px');
  await expect(current.locator('..')).toHaveCSS('color', 'rgb(30, 36, 39)');
});
