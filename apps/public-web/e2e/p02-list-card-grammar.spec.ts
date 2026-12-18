import { expect, test, type Locator } from '@playwright/test';
import { expectGap, measureInk, type InkBounds, type InkLine } from './support/ink';

async function ink(locator: Locator, line: InkLine = 'first'): Promise<InkBounds> {
  return locator.evaluate((element, selectedLine) =>
    (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element, selectedLine), line);
}

async function boxInk(locator: Locator): Promise<InkBounds> {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Expected a visible thumbnail');
  return { top: box.y, bottom: box.y + box.height, left: box.x, right: box.x + box.width };
}

test('P02 list and card grammar holds at 1440px and 390px', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'wide', 'This test covers both widths itself.');
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });

    await page.goto('/writing');
    const writing = page.locator('main article').first();
    const caption = writing.locator('[class*="caption"]').first();
    const title = writing.getByRole('heading').first();
    const summary = writing.locator('[class*="writingSummary"]');
    const date = writing.locator('time');
    const thumbnail = writing.locator('[class*="thumbnail"]').first();
    const captionInk = await ink(caption);
    const titleInk = await ink(title);
    expect(Math.abs(titleInk.top - captionInk.bottom - 6)).toBeLessThanOrEqual(1);
    const summaryInk = await ink(summary);
    expect(Math.abs(summaryInk.top - titleInk.bottom - 8)).toBeLessThanOrEqual(1);
    expect(Math.abs((await ink(date)).bottom - (await boxInk(thumbnail)).bottom)).toBeLessThanOrEqual(1);

    await page.goto('/writing?series=notes');
    const memo = page.locator('main article').filter({ hasText: '제목 없이 남기는 짧은 기록입니다.' }).first();
    const memoDate = memo.locator('time');
    const memoThumbnail = memo.locator('[class*="thumbnail"]').first();
    expect(Math.abs((await ink(memoDate)).bottom - (await boxInk(memoThumbnail)).bottom)).toBeLessThanOrEqual(1);

    await page.goto('/teaching');
    const teachingGroups = page.locator('main [role="rowgroup"]');
    const firstTeachingGroup = teachingGroups.first();
    const listRows = firstTeachingGroup.locator('button[aria-controls^="teaching-details-"] h2');
    expectGap(await ink(firstTeachingGroup.locator(':scope > h2')), await ink(listRows.first()), 12);
    const previousLast = await ink(listRows.last(), 'last');
    const nextYear = await ink(teachingGroups.nth(1).locator(':scope > h2'));
    expectGap(previousLast, nextYear, 40);

    const rowWithSkills = page.locator('main button[aria-controls^="teaching-details-"]')
      .filter({ has: page.locator('[class*="skills"] > *') }).first();
    const teachingTitle = rowWithSkills.getByRole('heading');
    const metadata = rowWithSkills.locator('[class*="rowMetadata"]');
    const typeLabel = metadata.locator('[class*="pair"]').first().locator(':scope > span').nth(1);
    const firstSkill = rowWithSkills.locator('[class*="skills"] > *').first();
    expectGap(await ink(teachingTitle), await ink(typeLabel), 8);
    expectGap(await ink(typeLabel), await ink(firstSkill), 8);
    expect(await metadata.locator('[class*="pair"]').first().evaluate((element) => getComputedStyle(element).gap)).toBe('6px');

    if (width >= 640) {
      await page.goto('/teaching?view=table');
      const tableGroups = page.locator('main [role="rowgroup"]');
      const tableFirst = tableGroups.first();
      const firstCell = tableFirst.locator('[role="row"] [role="cell"]').first();
      const tableYearInk = await ink(tableFirst.locator(':scope > h2'));
      const tableFirstRowInk = await ink(firstCell);
      expectGap(tableYearInk, tableFirstRowInk, 12);
      const previousRow = tableGroups.first().locator('[role="row"]').last().locator('[role="cell"]').first();
      const previousRowInk = await ink(previousRow, 'last');
      const nextTableYearInk = await ink(tableGroups.nth(1).locator(':scope > h2'));
      expectGap(previousRowInk, nextTableYearInk, 40);
      const tableGroupWithTwoItems = tableGroups.filter({ has: page.locator('article:nth-of-type(2)') }).first();
      const firstItem = tableGroupWithTwoItems.locator('article').first();
      const secondItem = tableGroupWithTwoItems.locator('article').nth(1);
      await expect(firstItem).not.toHaveCSS('border-top-width', '1px');
      await expect(secondItem).toHaveCSS('border-top-width', '1px');
    }

    await page.goto('/projects');
    const project = page.locator('main article').filter({ has: page.locator('p') }).first();
    const projectLink = project.locator('a');
    const projectThumbnail = projectLink.locator(':scope > div').first();
    const projectImageInk = await boxInk(projectThumbnail);
    const projectPeriod = project.locator('[class*="period"]');
    const projectTitle = project.getByRole('heading');
    const projectSummary = project.locator('p');
    expectGap(projectImageInk, await ink(projectPeriod), 12);
    if (width < 640) expectGap(await ink(projectPeriod), await ink(projectTitle), 6);
    expectGap(await ink(projectTitle), await ink(projectSummary), 8);
    expect(await projectTitle.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('24px');

    await page.goto('/resume');
    const pinnedCard = page.locator('main [class*="cards"] article').first();
    const pinnedImage = pinnedCard.locator(':scope > div').first();
    const pinnedPeriod = pinnedCard.locator('[class*="cardPeriod"]');
    const pinnedTitle = pinnedCard.locator('h3');
    const pinnedSummary = pinnedCard.locator('p');
    const pinnedChip = pinnedCard.locator('[class*="chips"] > *').first();
    expectGap(await boxInk(pinnedImage), await ink(pinnedPeriod), 12);
    expectGap(await ink(pinnedPeriod), await ink(pinnedTitle), 6);
    expectGap(await ink(pinnedTitle), await ink(pinnedSummary), 8);
    expectGap(await ink(pinnedSummary), await ink(pinnedChip), 12);
    expect(await pinnedTitle.evaluate((element) => getComputedStyle(element).fontWeight)).toBe('600');

    await page.goto('/resume/developer');
    const developerCard = page.locator('main [class*="developerCards"] article').first();
    const developerImage = developerCard.locator(':scope > div').first();
    const developerPeriod = developerCard.locator('[class*="cardPeriod"]');
    const developerTitle = developerCard.locator('h3');
    const developerSummary = developerCard.locator('p');
    const developerChip = developerCard.locator('[class*="chips"] > *').first();
    if (width < 1024) expectGap(await boxInk(developerImage), await ink(developerPeriod), 12);
    expectGap(await ink(developerPeriod), await ink(developerTitle), 6);
    expectGap(await ink(developerTitle), await ink(developerSummary), 8);
    expectGap(await ink(developerSummary), await ink(developerChip), 12);

    await page.goto('/resume/entrepreneur');
    const projectRow = page.locator('main article').first();
    expectGap(await ink(projectRow.locator('[class*="projectPeriod"]')), await ink(projectRow.locator('h3')), 6);
    expectGap(await ink(projectRow.locator('h3')), await ink(projectRow.locator('p')), 8);

    await page.goto('/resume');
    const resumeYearGaps = await page.evaluate(() => {
      const historySection = document.querySelector('main [class*="resumeSections"] > section:has(> div > section[class*="yearGroup"])')!;
      const groups = historySection.querySelectorAll('section[class*="yearGroup"]');
      const measure = (element: Element, line: 'first' | 'last' = 'first') =>
        (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element, line);
      const firstGroup = groups[0]!;
      const nextGroup = groups[1]!;
      const firstYear = firstGroup.querySelector('h2')!;
      const firstRowTitle = firstGroup.querySelector('[class*="rowTitle"]')!;
      const firstRow = firstRowTitle.parentElement!;
      const firstText = window.innerWidth < 640 ? firstRow.querySelector('[class*="period"]')! : firstRowTitle;
      const lastRows = firstGroup.querySelectorAll('[class*="rowTitle"]');
      const lastRowTitle = lastRows[lastRows.length - 1]!;
      const lastRow = lastRowTitle.parentElement!;
      const lastText = window.innerWidth < 640 ? lastRow.querySelector('[class*="meta"]') ?? lastRowTitle : lastRowTitle;
      const nextYear = nextGroup.querySelector('h2')!;
      return {
        yearToRow: measure(firstText).top - measure(firstYear).bottom,
        rowToYear: measure(nextYear).top - measure(lastText, 'last').bottom,
      };
    });
    expect(Math.abs(resumeYearGaps.yearToRow - 12)).toBeLessThanOrEqual(1);
    expect(Math.abs(resumeYearGaps.rowToYear - 40)).toBeLessThanOrEqual(1);

    const legendPair = page.locator('main ul[class*="legend"] li').first().locator('[class*="pair"]');
    expect(await legendPair.evaluate((element) => getComputedStyle(element).gap)).toBe('4px');
    const legendIcon = legendPair.locator('svg');
    const legendLabel = legendPair.locator('span').nth(1);
    expectGap(await ink(legendIcon), await ink(legendLabel), 4);
  }
});
