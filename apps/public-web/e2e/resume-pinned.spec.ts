import { expect, test } from '@playwright/test';
import { expectGap, measureInk } from './support/ink';

test('timeline pins work and recent projects above the full history', async ({ page }) => {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/resume');
  const headings = page.locator('main section > div:first-child h2');
  await expect(headings).toHaveText(['경력', '학력', '자격', '주요 프로젝트', '전체 이력']);
  await expect(page.locator('[class*="_year"] h2').first()).toHaveText('2024');
  const workRows = page.locator('main section').first().locator(':scope > div:nth-child(2) > div[class*="_row"]');
  await expect(workRows).toHaveCount(2);
  await expect(workRows.nth(0)).toContainText('수석 개발자');
  await expect(workRows.nth(1)).toContainText('소프트웨어 개발자');
  await expect(page.locator('main section').first().locator('> div').first()).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('main section').nth(1).locator('> div').first()).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('main section').nth(2).locator('> div').first()).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('main section').nth(4).locator('> div').first()).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('main section').nth(3).locator('article')).toHaveCount(3);
  const firstProjectCard = page.locator('main section').nth(3).locator('article').first();
  const cardPeriod = firstProjectCard.locator('[class*="period"]');
  const cardTitle = firstProjectCard.locator('h3');
  const cardSummary = firstProjectCard.locator('p');
  const measure = (element: import('@playwright/test').Locator) => element.evaluate((node) =>
    (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(node));
  const [periodInk, titleInk, summaryInk] = await Promise.all([measure(cardPeriod), measure(cardTitle), measure(cardSummary)]);
  expectGap(periodInk, titleInk, 8);
  expectGap(titleInk, summaryInk, 10);
  expect(Number.parseFloat(await cardTitle.evaluate((element) => getComputedStyle(element).fontSize)))
    .toBeGreaterThan(Number.parseFloat(await cardSummary.evaluate((element) => getComputedStyle(element).fontSize)));
  await expect(cardTitle.getByRole('link')).toHaveCSS('text-decoration-line', 'none');
  await cardTitle.getByRole('link').hover();
  await expect(cardTitle.getByRole('link')).toHaveCSS('color', 'rgb(56, 104, 75)');
  await expect(page.locator('main section').nth(4)).toContainText('수석 개발자');
  await expect(page.getByRole('link', { name: '기록 아카이브' }).last()).toHaveAttribute('href', '/projects/archive');
  const projectLinks = page.locator('main section').nth(3).locator('article h3 a');
  for (const link of await projectLinks.all()) {
    const href = await link.getAttribute('href');
    const response = await page.request.get(href!);
    expect(response.status()).toBe(200);
  }
  const projectTops = await page.locator('main section').nth(3).locator('article').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(projectTops.every((top) => Math.abs(top - projectTops[0]!) <= 1)).toBe(true);
  const eventAlignment = await page.evaluate(() => {
    const columnHeader = document.querySelector('main section:last-of-type [class*="columnHeader"]')!;
    const headerCells = columnHeader.children;
    const eventRows = document.querySelector('main [class*="eventRows"]')!;
    const event = eventRows.parentElement!;
    const eventRow = event.querySelector(':scope > [class*="row"]')!;
    const nestedRow = eventRows.querySelector('[class*="row"]')!;
    const recordIcon = nestedRow.querySelector('[title="교육"]')!;
    const background = event.getBoundingClientRect();
    const start = headerCells[0]!.getBoundingClientRect().left;
    const end = columnHeader.getBoundingClientRect().right;
    const recordStart = headerCells[1]!.getBoundingClientRect().left;
    const periodStart = eventRow.children[0]!.getBoundingClientRect().left;
    const nestedPeriodStart = nestedRow.children[0]!.getBoundingClientRect().left;
    const iconStart = recordIcon.getBoundingClientRect().left;
    return { left: background.left, right: background.right, start, end, periodStart, nestedPeriodStart, iconStart, recordStart };
  });
  expect(Math.abs(eventAlignment.left - (eventAlignment.start - 12))).toBeLessThanOrEqual(1);
  expect(Math.abs(eventAlignment.right - (eventAlignment.end + 12))).toBeLessThanOrEqual(1);
  expect(Math.abs(eventAlignment.periodStart - eventAlignment.start)).toBeLessThanOrEqual(1);
  expect(Math.abs(eventAlignment.nestedPeriodStart - eventAlignment.start)).toBeLessThanOrEqual(1);
  expect(Math.abs(eventAlignment.iconStart - (eventAlignment.recordStart + 16))).toBeLessThanOrEqual(1);
  await expect(page.getByRole('link', { name: '주요 프로젝트 전체 보기' })).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 800 });
  await expect(page.locator('main section').nth(3).locator('article')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.getBoundingClientRect().width)).toBeLessThanOrEqual(0);
});

test('developer shows all configured projects in a single column without a list link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/resume/developer');
  const cards = page.locator('main section').first().locator('article');
  await expect(cards).toHaveCount(4);
  await expect(page.getByRole('link', { name: '주요 프로젝트 전체 보기' })).toHaveCount(0);
  const wideLayout = await cards.evaluateAll((elements) => elements.map((element) => {
    const card = element.getBoundingClientRect();
    const thumbnail = element.querySelector(':scope > div:first-child')!.getBoundingClientRect();
    const info = element.querySelector('[class*="projectText"]')!.getBoundingClientRect();
    return { left: card.left, top: card.top, width: card.width, thumbnailLeft: thumbnail.left,
      thumbnailRight: thumbnail.right, thumbnailWidth: thumbnail.width, infoLeft: info.left, infoTop: info.top,
      infoBottom: info.bottom, thumbnailBottom: thumbnail.bottom,
      borderTop: getComputedStyle(element).borderTopWidth, borderBottom: getComputedStyle(element).borderBottomWidth };
  }));
  expect(wideLayout.every((card) => card.left === wideLayout[0]!.left)).toBe(true);
  for (const card of wideLayout) {
    expect(Math.abs(card.thumbnailWidth / card.width - 0.6)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(card.thumbnailRight + 32 - card.infoLeft)).toBeLessThanOrEqual(2);
    expect(card.infoTop).toBe(card.top);
    expect(card.borderTop).toBe('0px');
    expect(card.borderBottom).toBe('0px');
  }
  expect(wideLayout[1]!.top - wideLayout[0]!.top).toBeGreaterThan(wideLayout[0]!.thumbnailBottom - wideLayout[0]!.top + 63);
  const narrowCards = page.locator('main section').first().locator('article');
  await page.setViewportSize({ width: 375, height: 800 });
  const narrow = await narrowCards.evaluateAll((elements) => elements.map((element) => {
    const card = element.getBoundingClientRect();
    const thumbnail = element.querySelector(':scope > div:first-child')!.getBoundingClientRect();
    const info = element.querySelector('[class*="projectText"]')!.getBoundingClientRect();
    return { left: card.left, width: card.width, thumbnailLeft: thumbnail.left, thumbnailWidth: thumbnail.width,
      thumbnailBottom: thumbnail.bottom, infoTop: info.top };
  }));
  expect(narrow.length).toBe(4);
  expect(new Set(narrow.map((card) => card.left)).size).toBe(1);
  for (const card of narrow) {
    expect(Math.abs(card.thumbnailLeft - card.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(card.thumbnailWidth - card.width)).toBeLessThanOrEqual(1);
    expect(card.infoTop).toBeGreaterThanOrEqual(card.thumbnailBottom);
  }
});
