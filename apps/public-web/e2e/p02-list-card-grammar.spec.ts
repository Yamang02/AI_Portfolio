import { expect, test, type Locator } from '@playwright/test';
import { expectGap, measureIconInk, measureInk, type InkBounds, type InkLine } from './support/ink';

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
    const captionToTitle = titleInk.top - captionInk.bottom;
    expect.soft(Math.abs(captionToTitle - 8)).toBeLessThanOrEqual(1);
    const summaryInk = await ink(summary);
    const titleToSummary = summaryInk.top - titleInk.bottom;
    expect.soft(Math.abs(titleToSummary - 10)).toBeLessThanOrEqual(1);
    const writingSummaries = page.locator('main article [class*="writingSummary"]');
    const wrappedWritingIndex = await firstWrappedSummaryIndex(writingSummaries);
    expect(wrappedWritingIndex).toBeGreaterThanOrEqual(0);
    if (wrappedWritingIndex >= 0) {
      const wrappedSummary = writingSummaries.nth(wrappedWritingIndex);
      const summaryPitch = (await ink(wrappedSummary, 1)).top - (await ink(wrappedSummary, 0)).top;
      expect.soft(Math.abs(summaryPitch - 22)).toBeLessThanOrEqual(1);
    }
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
    const listYearToFirst = (await ink(listRows.first())).top - (await ink(firstTeachingGroup.locator(':scope > h2'))).bottom;
    expect.soft(Math.abs(listYearToFirst - 20)).toBeLessThanOrEqual(1);
    await expectGroupDividers(teachingGroups, `teaching list ${width}px`);

    const rowWithSkills = page.locator('main button[aria-controls^="teaching-details-"]')
      .filter({ has: page.locator('[class*="skills"] > *') }).first();
    const teachingTitle = rowWithSkills.getByRole('heading');
    const metadata = rowWithSkills.locator('[class*="rowMetadata"]');
    // The metadata line's top visible ink is its leading type icon, not the label glyphs.
    const typeIcon = metadata.locator('svg').first();
    const firstSkill = rowWithSkills.locator('[class*="skills"] > *').first();
    expectGap(await ink(teachingTitle), await typeIcon.evaluate(measureIconInk), 10);
    const firstSkillBox = await firstSkill.boundingBox();
    const metadataInk = await ink(metadata, 'last');
    expect.soft(Math.abs(firstSkillBox!.y - metadataInk.bottom - 12)).toBeLessThanOrEqual(1);
    expect(await metadata.locator('[class*="pair"]').first().evaluate((element) => getComputedStyle(element).gap)).toBe('6px');

    const combinedBadgeRow = page.locator('main button[aria-controls="teaching-details-teaching-many-sessions"]');
    const teachingBadges = combinedBadgeRow.locator('[class*="skills"] > span:not([class*="moreSkills"])');
    const teachingBadgeTexts = await teachingBadges.allTextContents();
    console.log(`P02 teaching badge order ${width}px: ${JSON.stringify(teachingBadgeTexts)}`);
    expect.soft(teachingBadgeTexts.slice(0, 3)).toEqual(['Google Docs', 'Miro', '설계']);
    const technologyBadgeStyle = await chipBoxMetrics(teachingBadges.first());
    const topicBadgeStyle = await chipBoxMetrics(teachingBadges.nth(2));
    console.log(`P02 teaching badge styles ${width}px: ${JSON.stringify([technologyBadgeStyle, topicBadgeStyle])}`);
    expect.soft(technologyBadgeStyle.height).toBe(22);
    expect.soft(technologyBadgeStyle.border).toBe('0px');
    expect.soft(technologyBadgeStyle.background).toBe(technologyBadgeStyle.expectedSubtle);
    expect.soft(technologyBadgeStyle.color).toBe(technologyBadgeStyle.expectedPrimary);
    expect.soft(topicBadgeStyle.height).toBe(22);
    expect.soft(topicBadgeStyle.border).toBe('0px');
    expect.soft(topicBadgeStyle.background).toBe(topicBadgeStyle.expectedSubtle);
    expect.soft(topicBadgeStyle.color).toBe(topicBadgeStyle.expectedSecondary);
    const rowChipBox = await teachingBadges.first().boundingBox();
    const rowTextInk = await ink(combinedBadgeRow.locator('[class*="rowMetadata"]'), 'last');
    const rowChipGap = rowChipBox!.y - rowTextInk.bottom;
    console.log(`P02 teaching text-to-chip-box ${width}px: ${rowChipGap}px`);
    expect.soft(Math.abs(rowChipGap - 12)).toBeLessThanOrEqual(1);
    await combinedBadgeRow.click();
    const expandedBadgeTexts = await combinedBadgeRow.locator('[class*="skills"] > span:not([class*="moreSkills"])').allTextContents();
    expect.soft(expandedBadgeTexts).toEqual(['Google Docs', 'Miro', '설계', '기록', '진행', '협업']);
    await combinedBadgeRow.click();

    if (width >= 640) {
      await page.goto('/teaching?view=table');
      const tableGroups = page.locator('main [role="rowgroup"]');
      const tableFirst = tableGroups.first();
      const firstCell = tableFirst.locator('[role="row"] [role="cell"]').first();
      const tableYearInk = await ink(tableFirst.locator(':scope > h2'));
      const tableFirstRowInk = await ink(firstCell);
      const tableYearToFirst = tableFirstRowInk.top - tableYearInk.bottom;
      expect.soft(Math.abs(tableYearToFirst - 20)).toBeLessThanOrEqual(1);
      await expectGroupDividers(tableGroups, 'teaching table');
      const tableGroupWithTwoItems = tableGroups.filter({ has: page.locator('article:nth-of-type(2)') }).first();
      const firstItem = tableGroupWithTwoItems.locator('article').first();
      const secondItem = tableGroupWithTwoItems.locator('article').nth(1);
      await expect(firstItem).not.toHaveCSS('border-top-width', '1px');
      await expect(secondItem).toHaveCSS('border-top-width', '1px');
      const tableCombinedRow = page.locator('main [role="rowgroup"] article').filter({ hasText: '열두 회차 워크숍' }).first();
      const tableBadgeTexts = await tableCombinedRow.locator('[role="cell"] [class*="skills"] > span:not([class*="moreSkills"])').allTextContents();
      console.log(`P02 teaching table badge order: ${JSON.stringify(tableBadgeTexts)}`);
      expect.soft(tableBadgeTexts.slice(0, 1)).toEqual(['Google Docs']);
    }

    await page.goto('/projects');
    const project = page.locator('main article').filter({ has: page.locator('p') }).first();
    const projectLink = project.locator('a');
    const projectThumbnail = projectLink.locator(':scope > div').first();
    const projectImageInk = await boxInk(projectThumbnail);
    const projectPeriod = project.locator('[class*="period"]');
    const projectTitle = project.getByRole('heading');
    const projectSummary = project.locator('p');
    const projectThumbToPeriod = (await ink(projectPeriod)).top - projectImageInk.bottom;
    const projectPeriodToTitle = (await ink(projectTitle)).top - (await ink(projectPeriod)).bottom;
    const projectTitleToSummary = (await ink(projectSummary)).top - (await ink(projectTitle)).bottom;
    expect.soft(Math.abs(projectThumbToPeriod - 16)).toBeLessThanOrEqual(1);
    if (width < 640) expect.soft(Math.abs(projectPeriodToTitle - 8)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(projectTitleToSummary - 10)).toBeLessThanOrEqual(1);
    const projectSummaries = page.locator('main article p');
    const wrappedProjectIndex = await firstWrappedSummaryIndex(projectSummaries);
    if (wrappedProjectIndex >= 0) {
      const wrappedSummary = projectSummaries.nth(wrappedProjectIndex);
      const projectSummaryPitch = (await ink(wrappedSummary, 1)).top - (await ink(wrappedSummary, 0)).top;
      // The body-md project summary keeps its 24px line box; only body-sm summaries use 22px.
      expect.soft(Math.abs(projectSummaryPitch - 24)).toBeLessThanOrEqual(1);
    }
    expect(await projectTitle.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('24px');

    await page.goto('/resume');
    const pinnedCard = page.locator('main [class*="cards"] article').first();
    const pinnedImage = pinnedCard.locator(':scope > div').first();
    const pinnedPeriod = pinnedCard.locator('[class*="cardPeriod"]');
    const pinnedTitle = pinnedCard.locator('h3');
    const pinnedSummary = pinnedCard.locator('p');
    const pinnedChip = pinnedCard.locator('[class*="chips"] > *').first();
    const pinnedThumbToPeriod = (await ink(pinnedPeriod)).top - (await boxInk(pinnedImage)).bottom;
    const pinnedPeriodToTitle = (await ink(pinnedTitle)).top - (await ink(pinnedPeriod)).bottom;
    const pinnedTitleToSummary = (await ink(pinnedSummary)).top - (await ink(pinnedTitle)).bottom;
    expect.soft(Math.abs(pinnedThumbToPeriod - 16)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(pinnedPeriodToTitle - 8)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(pinnedTitleToSummary - 10)).toBeLessThanOrEqual(1);
    const pinnedChipStyle = await chipBoxMetrics(pinnedChip);
    console.log(`P02 resume card badge style ${width}px: ${JSON.stringify(pinnedChipStyle)}`);
    expect.soft(pinnedChipStyle.height).toBe(22);
    expect.soft(pinnedChipStyle.border).toBe('0px');
    expect.soft(pinnedChipStyle.background).toBe(pinnedChipStyle.expectedSubtle);
    expect.soft(pinnedChipStyle.color).toBe(pinnedChipStyle.expectedPrimary);
    const pinnedChipBox = await pinnedChip.boundingBox();
    const pinnedSummaryInk = await ink(pinnedSummary, 'last');
    const pinnedChipGap = pinnedChipBox!.y - pinnedSummaryInk.bottom;
    console.log(`P02 card text-to-chip-box ${width}px: ${pinnedChipGap}px`);
    expect.soft(Math.abs(pinnedChipGap - 16)).toBeLessThanOrEqual(1);
    const noSummaryCard = page.locator('main [class*="cards"] article').filter({ hasText: '작은 정원' }).first();
    const noSummaryTitle = noSummaryCard.locator('h3');
    const noSummaryChip = noSummaryCard.locator('[class*="chips"] > *').first();
    const noSummaryChipBox = await noSummaryChip.boundingBox();
    const noSummaryTitleInk = await ink(noSummaryTitle, 'last');
    const noSummaryChipGap = noSummaryChipBox!.y - noSummaryTitleInk.bottom;
    console.log(`P02 card without summary text-to-chip-box ${width}px: ${noSummaryChipGap}px`);
    expect.soft(Math.abs(noSummaryChipGap - 16)).toBeLessThanOrEqual(1);
    expect(await pinnedTitle.evaluate((element) => getComputedStyle(element).fontWeight)).toBe('600');
    const wrappedResumeIndex = await firstWrappedSummaryIndex(page.locator('main article p'));
    if (wrappedResumeIndex >= 0) {
      const wrappedSummary = page.locator('main article p').nth(wrappedResumeIndex);
      const summaryPitch = (await ink(wrappedSummary, 1)).top - (await ink(wrappedSummary, 0)).top;
      expect.soft(Math.abs(summaryPitch - 22)).toBeLessThanOrEqual(1);
    }

    await page.goto('/resume/developer');
    const developerCard = page.locator('main [class*="developerCards"] article').first();
    const developerImage = developerCard.locator(':scope > div').first();
    const developerPeriod = developerCard.locator('[class*="cardPeriod"]');
    const developerTitle = developerCard.locator('h3');
    const developerSummary = developerCard.locator('p');
    const developerChip = developerCard.locator('[class*="chips"] > *').first();
    if (width < 1024) {
      const developerThumbToPeriod = (await ink(developerPeriod)).top - (await boxInk(developerImage)).bottom;
      expect.soft(Math.abs(developerThumbToPeriod - 16)).toBeLessThanOrEqual(1);
    }
    const developerPeriodToTitle = (await ink(developerTitle)).top - (await ink(developerPeriod)).bottom;
    const developerTitleToSummary = (await ink(developerSummary)).top - (await ink(developerTitle)).bottom;
    expect.soft(Math.abs(developerPeriodToTitle - 8)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(developerTitleToSummary - 10)).toBeLessThanOrEqual(1);
    const developerChipBox = await developerChip.boundingBox();
    expect.soft(Math.abs(developerChipBox!.y - (await ink(developerSummary)).bottom - 16)).toBeLessThanOrEqual(1);
    const wrappedDeveloperIndex = await firstWrappedSummaryIndex(page.locator('main article p'));
    if (wrappedDeveloperIndex >= 0) {
      const wrappedSummary = page.locator('main article p').nth(wrappedDeveloperIndex);
      const summaryPitch = (await ink(wrappedSummary, 1)).top - (await ink(wrappedSummary, 0)).top;
      expect.soft(Math.abs(summaryPitch - 22)).toBeLessThanOrEqual(1);
    }

    await page.goto('/resume/entrepreneur');
    const projectRow = page.locator('main article').first();
    const projectRowPeriod = await ink(projectRow.locator('[class*="projectPeriod"]'));
    const projectRowTitle = await ink(projectRow.locator('h3'));
    const projectRowSummary = await ink(projectRow.locator('p'));
    expect.soft(Math.abs(projectRowTitle.top - projectRowPeriod.bottom - 8)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(projectRowSummary.top - projectRowTitle.bottom - 10)).toBeLessThanOrEqual(1);

    await page.goto('/resume');
    const resumeYearGaps = await page.evaluate(() => {
      const historySection = document.querySelector('main [class*="resumeSections"] > section:has(> div > section[class*="yearGroup"])')!;
      const groups = historySection.querySelectorAll('section[class*="yearGroup"]');
      const measure = (element: Element, line: 'first' | 'last' = 'first') =>
        (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element, line);
      const firstGroup = groups[0]!;
      const firstYear = firstGroup.querySelector('h2')!;
      const yearBreaks = Array.from(groups).slice(0, -1).map((group, index) => {
        const nextYear = groups[index + 1]!.querySelector('h2')!;
        const bounds = group.getBoundingClientRect();
        return { border: getComputedStyle(group).borderBottomWidth,
          nextInkFromLine: measure(nextYear).top - bounds.bottom };
      });
      const lastGroupBorder = getComputedStyle(groups[groups.length - 1]!).borderBottomWidth;
      const firstEventSurface = [...firstGroup.querySelectorAll('[class*="event"]')]
        .find((element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)')!;
      return { yearToEventSurface: firstEventSurface.getBoundingClientRect().top - measure(firstYear).bottom, yearBreaks, lastGroupBorder };
    });
    expect.soft(Math.abs(resumeYearGaps.yearToEventSurface - 20)).toBeLessThanOrEqual(1);
    console.log(`P02 resume separators ${width}px: ${JSON.stringify(resumeYearGaps.yearBreaks)}; last=${resumeYearGaps.lastGroupBorder}`);
    for (const divider of resumeYearGaps.yearBreaks) {
      expect.soft(divider.border).toBe('1px');
      expect.soft(Math.abs(divider.nextInkFromLine - 24)).toBeLessThanOrEqual(1);
    }
    expect.soft(resumeYearGaps.lastGroupBorder).toBe('0px');

    if (width === 1440) {
      const resumeAlignment = await page.evaluate(() => {
        const row = [...document.querySelectorAll('main [class*="yearGroup"] [class*="row"]')]
          .find((candidate) => candidate.querySelector('[class*="period"]')
            && candidate.querySelector('[class*="rowTitle"]') && candidate.querySelector('[class*="meta"]'))!;
        const titleWrapper = row.querySelector('[class*="rowTitle"]')!;
        const title = [...titleWrapper.children].find((element) => !element.className.toString().includes('mobileLabel')
          && !element.className.toString().includes('kind'))!;
        const measure = (element: Element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element);
        const center = (element: Element) => { const bounds = measure(element); return (bounds.top + bounds.bottom) / 2; };
        return { period: center(row.querySelector('[class*="period"]')!), title: center(title), meta: center(row.querySelector('[class*="meta"]')!) };
      });
      expect.soft(Math.abs(resumeAlignment.period - resumeAlignment.title)).toBeLessThanOrEqual(1);
      expect.soft(Math.abs(resumeAlignment.meta - resumeAlignment.title)).toBeLessThanOrEqual(1);
    }

    const legendPair = page.locator('main ul[class*="legend"] li').first().locator('[class*="pair"]');
    expect(await legendPair.evaluate((element) => getComputedStyle(element).gap)).toBe('4px');
    const legendIcon = legendPair.locator('svg');
    const legendLabel = legendPair.locator('span').nth(1);
    expectGap(await ink(legendIcon), await ink(legendLabel), 4);

    await page.goto('/projects/archive');
    const detailLink = page.locator('main [class*="infoChips"] a').first();
    const detailChip = detailLink.locator('span').first();
    const detailChipStyle = await chipBoxMetrics(detailChip);
    console.log(`P02 detail link chip style ${width}px: ${JSON.stringify(detailChipStyle)}`);
    expect.soft(detailChipStyle.border).toBe('1px');
    expect.soft(detailChipStyle.background).toBe('rgba(0, 0, 0, 0)');
    expect.soft(detailChipStyle.color).toBe(detailChipStyle.expectedPrimary);
    await detailLink.hover();
    const hoveredLinkStyle = await detailChip.evaluate((element) => {
      const style = getComputedStyle(element);
      return { color: style.color, border: style.borderTopColor };
    });
    console.log(`P02 detail link chip hover ${width}px: ${JSON.stringify(hoveredLinkStyle)}`);
    expect.soft(hoveredLinkStyle.color).toBe(detailChipStyle.expectedGreen);
    expect.soft(hoveredLinkStyle.border).toBe(detailChipStyle.expectedGreen);
    await detailLink.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const focusedLinkStyle = await detailChip.evaluate((element) => {
      const style = getComputedStyle(element);
      return { color: style.color, border: style.borderTopColor };
    });
    console.log(`P02 detail link chip focus ${width}px: ${JSON.stringify(focusedLinkStyle)}`);
    expect.soft(focusedLinkStyle.color).toBe(detailChipStyle.expectedGreen);
    expect.soft(focusedLinkStyle.border).toBe(detailChipStyle.expectedGreen);
  }
});

async function chipBoxMetrics(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    const sample = document.createElement('span');
    sample.style.color = 'var(--ds-color-text-primary)';
    document.body.append(sample);
    const expectedPrimary = getComputedStyle(sample).color;
    sample.style.color = 'var(--ds-color-text-secondary)';
    const expectedSecondary = getComputedStyle(sample).color;
    sample.style.color = 'var(--ds-color-action-primary-default)';
    const expectedGreen = getComputedStyle(sample).color;
    sample.style.backgroundColor = 'var(--ds-color-bg-subtle)';
    const expectedSubtle = getComputedStyle(sample).backgroundColor;
    sample.remove();
    return { height: element.getBoundingClientRect().height, border: style.borderTopWidth,
      background: style.backgroundColor, color: style.color, expectedPrimary, expectedSecondary, expectedGreen, expectedSubtle };
  });
}

async function expectGroupDividers(groups: Locator, label: string) {
  const dividers = await groups.evaluateAll((elements) => elements.map((group, index) => {
    const bounds = group.getBoundingClientRect();
    const border = getComputedStyle(group).borderBottomWidth;
    const next = elements[index + 1];
    const measure = (element: Element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element);
    return { border, nextInkFromLine: next ? measure(next.querySelector(':scope > h2')!).top - bounds.bottom : null };
  }));
  console.log(`P02 ${label} dividers: ${JSON.stringify(dividers)}`);
  dividers.forEach((divider, index) => {
    expect.soft(divider.border, `${label} divider ${index + 1}`).toBe(index < dividers.length - 1 ? '1px' : '0px');
    if (divider.nextInkFromLine !== null) {
      expect.soft(Math.abs(divider.nextInkFromLine - 24), `${label} divider gap ${index + 1}`).toBeLessThanOrEqual(1);
    }
  });
}

async function firstWrappedSummaryIndex(locator: Locator): Promise<number> {
  return locator.evaluateAll((elements) => elements.findIndex((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getClientRects().length >= 2;
  }));
}
