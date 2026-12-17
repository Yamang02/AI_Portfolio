import { expect, test } from '@playwright/test';

test('timeline pins work and recent projects above the full history', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/resume');
  const headings = page.locator('main section > div:first-child h2');
  await expect(headings).toHaveText(['경력', '주요 프로젝트', '전체 이력']);
  await expect(page.locator('[class*="_year"] h2').first()).toHaveText('2024');
  const workRows = page.locator('main section').first().locator(':scope > div:nth-child(2) > div[class*="_row"]');
  await expect(workRows).toHaveCount(2);
  await expect(workRows.nth(0)).toContainText('수석 개발자');
  await expect(workRows.nth(1)).toContainText('소프트웨어 개발자');
  await expect(page.locator('main section').first().locator('> div').first()).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('main section').nth(1).locator('> div').first()).toHaveCSS('border-top-width', '2px');
  await expect(page.locator('main section').nth(2).locator('> div').first()).toHaveCSS('border-top-width', '2px');
  await expect(page.locator('main section').nth(1).locator('article')).toHaveCount(3);
  await expect(page.locator('main section').nth(2)).toContainText('수석 개발자');
  await expect(page.getByRole('link', { name: '기록 아카이브' }).last()).toHaveAttribute('href', '/projects/archive');
  const projectLinks = page.locator('main section').nth(1).locator('article h3 a');
  for (const link of await projectLinks.all()) {
    const href = await link.getAttribute('href');
    const response = await page.request.get(href!);
    expect(response.status()).toBe(200);
  }
  const projectTops = await page.locator('main section').nth(1).locator('article').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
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
  await expect(page.locator('main section').nth(1).locator('article')).toHaveCount(3);
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 375);
});

test('developer shows all configured projects in two columns without a list link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/resume/developer');
  const cards = page.locator('main section').first().locator('article');
  await expect(cards).toHaveCount(4);
  await expect(page.getByRole('link', { name: '주요 프로젝트 전체 보기' })).toHaveCount(0);
  const positions = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(Math.abs(positions[0]! - positions[1]!)).toBeLessThanOrEqual(1);
  expect(positions[2]!).toBeGreaterThan(positions[0]!);
  const developerCardWidth = await cards.first().evaluate((element) => element.getBoundingClientRect().width);
  await page.goto('/resume');
  const timelineCardWidth = await page.locator('main section').nth(1).locator('article').first().evaluate((element) => element.getBoundingClientRect().width);
  expect(developerCardWidth).toBeGreaterThan(timelineCardWidth);
  await page.goto('/resume/developer');
  const narrowCards = page.locator('main section').first().locator('article');
  await page.setViewportSize({ width: 375, height: 800 });
  const narrow = await narrowCards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
  expect(narrow.length).toBe(4);
  expect(new Set(narrow).size).toBe(1);
});
