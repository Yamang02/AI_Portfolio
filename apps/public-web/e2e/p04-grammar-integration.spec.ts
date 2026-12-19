import { expect, test, type Locator, type Page } from '@playwright/test';
import { measureIconInk, measureInk, type InkBounds, type InkLine } from './support/ink';

const widths = [1440, 1200, 390] as const;
const screens = [
  { name: 'home', path: '/', grammar: 'home' },
  { name: 'projects', path: '/projects', grammar: 'projects' },
  { name: 'teaching-list', path: '/teaching', grammar: 'teaching' },
  { name: 'teaching-table', path: '/teaching?view=table', grammar: 'teaching-table' },
  { name: 'writing', path: '/writing', grammar: 'writing' },
  { name: 'resume', path: '/resume', grammar: 'resume' },
  { name: 'resume-role', path: '/resume/developer', grammar: 'role' },
  { name: 'project-detail', path: '/projects/archive', grammar: 'detail' },
  { name: 'teaching-detail', path: '/teaching/workshop', grammar: 'detail' },
  { name: 'teaching-detail-sessions', path: '/teaching/teaching-many-sessions', grammar: 'sessions' },
  { name: 'activity-detail', path: '/activities/community', grammar: 'detail' },
  { name: 'writing-detail', path: '/writing/archive-story', grammar: 'detail' },
  { name: 'writing-long-title', path: '/writing/writing-example-1', grammar: 'detail' },
  { name: 'event', path: '/events/spring', grammar: 'event' },
] as const;

test('P04 shared grammar integration measures every screen at 1440, 1200 and 390px', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'wide', 'This integration matrix visits all widths itself.');
  test.setTimeout(240_000);
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });

  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    for (const screen of screens) {
      await page.goto(screen.path);
      await expect(page.locator('main').first()).toBeVisible();
      const measurements = await measureSharedGrammar(page, screen.grammar, width);
      console.log(`P04 ${screen.name} ${width}: ${JSON.stringify(measurements)}`);
    }
  }
});

async function measureSharedGrammar(page: Page, grammar: string, width: number) {
  const result: Record<string, string | number> = {};
  const pairs = page.locator('main span[class*="pair"]:not([class*="pairText"])');
  for (const pair of await pairs.all()) {
    const children = pair.locator(':scope > *');
    if (await children.count() < 2) continue;
    const icon = children.first();
    const label = children.nth(1);
    if (!(await icon.getAttribute('class'))?.includes('icon')) continue;
    if (!(await label.isVisible())) continue;
    if (!(await icon.locator('svg').count())) continue;
    const iconInk = await ink(icon.locator('svg'));
    const labelInk = await ink(label);
    const gap = round(labelInk.left - iconInk.right);
    const declaredGap = await pair.evaluate((element) => Number.parseFloat(getComputedStyle(element).gap));
    expect([4, 6, 8]).toContain(declaredGap);
    expect(Math.abs(gap - declaredGap), `icon-text visible gap: ${await pair.getAttribute('class')} ${gap}px vs ${declaredGap}px`).toBeLessThanOrEqual(1);
  }
  result['icon-text pairs'] = await pairs.count() ? '확인' : 'n/a';

  const stack = await measureTextStack(page, grammar === 'teaching-table' && width < 640 ? 'teaching' : grammar);
  result['text stack'] = stack;
  result['chips'] = await measureChipGrammar(page, grammar, width);

  const selectedCandidates = await page.locator('a[aria-current="page"]').all();
  const selectedTab = await (async () => {
    for (const candidate of selectedCandidates) {
      const hasUnderline = await candidate.evaluate((element) => Number.parseFloat(getComputedStyle(element, '::after').borderBottomWidth) > 0);
      if (hasUnderline) return candidate;
    }
    return undefined;
  })();
  if (selectedTab) {
    const tabText = await selectedTab.locator('span').count() ? selectedTab.locator('span').first() : selectedTab;
    const underline = await selectedTab.evaluate((element) => {
      const style = getComputedStyle(element, '::after');
      const box = element.getBoundingClientRect();
      const bottom = Number.parseFloat(style.bottom);
      const height = Number.parseFloat(style.borderBottomWidth);
      return { top: box.bottom - bottom - height, bottom: box.bottom - bottom, height, color: style.borderBottomColor };
    });
    const textInk = await ink(tabText);
    const gap = round(underline.top - textInk.bottom);
    expect(Math.abs(gap - 4), 'selected tab underline visible gap').toBeLessThanOrEqual(1);
    expect(underline.height).toBe(2);
    expect(await selectedTab.evaluate((element) => getComputedStyle(element).fontWeight)).toBe('600');
    result['selected underline'] = `${gap}px/${underline.height}px/600`;
  } else result['selected underline'] = 'n/a';

  const viewSegment = page.getByRole('radiogroup', { name: '보기' });
  if (await viewSegment.count()) {
    const options = viewSegment.locator('label');
    const [first, second] = await Promise.all([options.nth(0).boundingBox(), options.nth(1).boundingBox()]);
    const gap = round(second!.x - first!.x - first!.width);
    expect(Math.abs(gap)).toBeLessThanOrEqual(0.1);
    const selected = viewSegment.locator('input:checked').locator('..');
    await expect(selected).toHaveCSS('font-weight', '600');
    result['view segment'] = `${gap}px/600`;
  } else result['view segment'] = 'n/a';

  const activeRails = page.locator('[class*="single"] button[aria-pressed="true"], [class*="single"] a[aria-current="page"], [class*="single"] [aria-selected="true"]');
  if (await activeRails.count()) {
    const rail = await activeRails.first().evaluate((element) => {
      const style = getComputedStyle(element, '::before');
      return { width: style.width, color: style.backgroundColor, weight: getComputedStyle(element).fontWeight };
    });
    expect(rail.width).toBe('2px');
    expect(rail.weight).toBe('600');
    result['single-choice rail'] = `${rail.width}/${rail.weight}`;
  } else result['single-choice rail'] = 'n/a';

  if (grammar === 'teaching' || grammar === 'teaching-table') {
    const groups = page.locator('main [role="rowgroup"]');
    if (await groups.count() > 1) {
      const firstYear = groups.first().locator(':scope > h2');
      const isTableRendered = grammar === 'teaching-table' && width >= 640;
      const firstRow = isTableRendered ? groups.first().locator('[role="row"] [role="cell"]').first() : groups.first().locator('button[aria-controls^="teaching-details-"] h2').first();
      const yearGap = gapBetween(await ink(firstYear), await ink(firstRow));
      const dividers = await measureYearDividers(groups);
      const yearBreak = dividers[0]?.gap ?? Number.NaN;
      console.log(`P04 ${grammar} ${width}: year/first ${yearGap}px; dividers ${JSON.stringify(dividers)}`);
      expect.soft(Math.abs(yearGap - 20)).toBeLessThanOrEqual(1);
      expect.soft(dividers.length).toBeGreaterThan(0);
      dividers.forEach((divider, index) => {
        expect.soft(divider.border, `${grammar} divider ${index + 1}`).toBe(index < dividers.length - 1 ? '1px' : '0px');
        if (divider.gap !== null) expect.soft(Math.abs(divider.gap - 24)).toBeLessThanOrEqual(1);
      });
      expect.soft(dividers.at(-1)?.border).toBe('0px');
      result['year group'] = `${yearGap}/${yearBreak}px`;
    } else result['year group'] = 'n/a';
  } else if (grammar === 'resume') {
    const yearGaps = await page.evaluate(() => {
      const root = document.querySelector('main [class*="resumeSections"]')!;
      const groups = root.querySelectorAll('section[class*="yearGroup"]');
      if (groups.length < 2) return null;
      const measure = (element: Element, line: 'first' | 'last' = 'first') => window.__measureInk(element, line);
      const first = groups[0]!;
      const firstYear = first.querySelector('h2')!;
      const firstTitle = first.querySelector('[class*="rowTitle"]')!;
      const firstText = innerWidth < 640 ? firstTitle.parentElement!.querySelector('[class*="period"]')! : firstTitle;
      const firstEventSurface = [...first.querySelectorAll('[class*="event"]')]
        .find((element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)');
      const dividers = Array.from(groups).slice(0, -1).map((group, index) => {
        const bounds = group.getBoundingClientRect();
        const nextGroup = groups[index + 1]!;
        return { border: getComputedStyle(group).borderBottomWidth,
          gap: measure(nextGroup.querySelector('h2')!).top - bounds.bottom };
      });
      const lastGroupBorder = getComputedStyle(groups[groups.length - 1]!).borderBottomWidth;
      const eventEndingGroup = Array.from(groups).find((group) => {
        const finalChild = group.lastElementChild;
        return !!finalChild && [...finalChild.querySelectorAll('[class*="event"]')]
          .some((surface) => getComputedStyle(surface).backgroundColor !== 'rgba(0, 0, 0, 0)');
      });
      const eventEndingSurface = eventEndingGroup && [...eventEndingGroup.querySelectorAll('[class*="event"]')]
        .find((surface) => getComputedStyle(surface).backgroundColor !== 'rgba(0, 0, 0, 0)');
      const eventEnding = eventEndingGroup && eventEndingSurface ? {
        border: getComputedStyle(eventEndingGroup).borderBottomWidth,
        color: getComputedStyle(eventEndingGroup).borderBottomColor,
        surfaceGap: eventEndingGroup.getBoundingClientRect().bottom
          - Number.parseFloat(getComputedStyle(eventEndingGroup).borderBottomWidth)
          - eventEndingSurface.getBoundingClientRect().bottom,
        bottomPadding: getComputedStyle(eventEndingSurface.querySelector('[class*="row"]')!).paddingBottom,
      } : null;
      const next = dividers[0]?.gap ?? Number.NaN;
      const firstGap = firstEventSurface
        ? firstEventSurface.getBoundingClientRect().top - measure(firstYear).bottom
        : measure(firstText).top - measure(firstYear).bottom;
      const alignmentRow = [...document.querySelectorAll('main [class*="yearGroup"] [class*="row"]')].find((row) => row.querySelector('[class*="period"]')
        && row.querySelector('[class*="rowTitle"]') && row.querySelector('[class*="meta"]'));
      let alignment: { period: number; meta: number } | null = null;
      if (alignmentRow && innerWidth >= 640) {
        const alignmentTitleWrapper = alignmentRow.querySelector('[class*="rowTitle"]')!;
        const alignmentTitle = [...alignmentTitleWrapper.children].find((element) => !element.className.toString().includes('mobileLabel')
          && !element.className.toString().includes('kind'))!;
        const center = (element: Element) => { const bounds = measure(element); return (bounds.top + bounds.bottom) / 2; };
        const titleCenter = center(alignmentTitle);
        alignment = { period: center(alignmentRow.querySelector('[class*="period"]')!) - titleCenter,
          meta: center(alignmentRow.querySelector('[class*="meta"]')!) - titleCenter };
      }
      return { first: firstGap, next, dividers, lastGroupBorder, eventEnding,
        eventSurfaceTop: firstEventSurface?.getBoundingClientRect().top ?? null, alignment };
    });
    if (yearGaps) {
      console.log(`P04 resume ${width}: year/first ${yearGaps.first}px, dividers ${JSON.stringify(yearGaps.dividers)}, last=${yearGaps.lastGroupBorder}${yearGaps.eventSurfaceTop === null ? '' : `, event surface top ${yearGaps.eventSurfaceTop}px`}`);
      expect.soft(Math.abs(yearGaps.first - 20)).toBeLessThanOrEqual(1);
      yearGaps.dividers.forEach((divider, index) => {
        expect.soft(divider.border, `resume divider ${index + 1}`).toBe('1px');
        expect.soft(Math.abs(divider.gap - 24)).toBeLessThanOrEqual(1);
      });
      expect.soft(yearGaps.lastGroupBorder).toBe('0px');
      expect.soft(yearGaps.eventEnding?.border).toBe('1px');
      // The event surface edge is the boundary, so the divider slot stays but its line is not drawn.
      expect.soft(yearGaps.eventEnding?.color).toBe('rgba(0, 0, 0, 0)');
      expect.soft(yearGaps.eventEnding?.bottomPadding).toBe('12px');
      expect.soft(Math.abs(yearGaps.eventEnding?.surfaceGap ?? Number.NaN)).toBeLessThanOrEqual(1);
      if (yearGaps.alignment) {
        console.log(`P04 resume ${width}: period/title center ${yearGaps.alignment.period}px, meta/title center ${yearGaps.alignment.meta}px`);
        expect.soft(Math.abs(yearGaps.alignment.period)).toBeLessThanOrEqual(1);
        expect.soft(Math.abs(yearGaps.alignment.meta)).toBeLessThanOrEqual(1);
      }
      result['year group'] = `${round(yearGaps.first)}/${round(yearGaps.next)}px`;
    } else result['year group'] = 'n/a';
  } else result['year group'] = 'n/a';

  const tableItems = page.locator('main [role="rowgroup"]')
    .filter({ has: page.locator('article:nth-of-type(2)') })
    .first()
    .locator('article');
  if (grammar === 'teaching-table' && width >= 640 && await tableItems.count() > 1) {
    await expect(tableItems.first()).not.toHaveCSS('border-top-width', '1px');
    await expect(tableItems.nth(1)).toHaveCSS('border-top-width', '1px');
    result['row dividers'] = '첫 행 없음/다음 행 1px';
  } else if (grammar === 'writing') {
    const rows = page.locator('main article');
    if (await rows.count() > 1) {
      await expect(rows.first()).not.toHaveCSS('border-top-width', '1px');
      await expect(rows.nth(1)).toHaveCSS('border-top-width', '1px');
      result['row dividers'] = '첫 행 없음/다음 행 1px';
    } else result['row dividers'] = 'n/a';
  } else result['row dividers'] = 'n/a';

  if (grammar === 'detail') {
    const header = page.locator('main header[class*="header"]');
    const h1 = page.locator('main h1').first();
    const metadata = header.locator('[class*="metadata"]').first();
    const back = h1.locator('..').locator('a').first();
    const detail = await page.evaluate(() => {
      const root = document.querySelector('main')!;
      const headerElement = root.querySelector('header[class*="header"]')!;
      const h1Element = root.querySelector('h1')!;
      const titleInk = window.__measureInk(h1Element, 'first');
      const backIcon = window.__measureInk(h1Element.parentElement!.querySelector('a svg')!);
      const titleContent = root.querySelector('[class*="detailintro"]')!.getBoundingClientRect();
      const metadata = root.querySelector('header [class*="metadata"]')!;
      const metadataInk = window.__measureInk(metadata);
      const summary = root.querySelector('[class*="summary"]');
      const range = document.createRange();
      range.selectNodeContents(h1Element);
      return {
        chevronCenter: (backIcon.top + backIcon.bottom - titleInk.top - titleInk.bottom) / 2,
        chevronGap: innerWidth >= 1360 ? titleContent.left - backIcon.right : titleInk.left - backIcon.right,
        lineStart: metadataInk.left - titleInk.left,
        headerGap: getComputedStyle(headerElement).rowGap,
        summaryFont: summary ? getComputedStyle(summary).fontSize : 'n/a',
        summaryLine: summary ? getComputedStyle(summary).lineHeight : 'n/a',
        titleLines: range.getClientRects().length,
        h1Line: getComputedStyle(h1Element).lineHeight,
      };
    });
    await expect(header).toBeVisible();
    await expect(metadata).toBeVisible();
    await expect(back.locator('svg')).toBeVisible();
    expect(detail.headerGap).toBe('4px');
    expect(Math.abs(detail.chevronCenter)).toBeLessThanOrEqual(1);
    expect(Math.abs(detail.chevronGap - 8)).toBeLessThanOrEqual(1);
    if (width < 1360) expect(Math.abs(detail.lineStart)).toBeLessThanOrEqual(1);
    if (detail.summaryFont !== 'n/a') expect({ font: detail.summaryFont, line: detail.summaryLine }).toEqual({ font: '18px', line: '31.5px' });
    if (width < 640) expect(detail.h1Line).toBe('36px');
    if (width === 390 && grammar === 'detail' && (await page.url()).includes('writing-example-1')) expect(detail.titleLines).toBeGreaterThan(1);
    result['detail header'] = `chevron ${round(detail.chevronGap)}px/${round(detail.chevronCenter)}px; meta ${round(detail.lineStart)}px; summary ${detail.summaryFont}/${detail.summaryLine}`;
  } else result['detail header'] = 'n/a';

  const expandable = page.locator('summary[aria-controls]').first();
  if (await expandable.count()) {
    const label = page.locator('[class*="details"] h3').first();
    const labelStyle = await label.evaluate((element) => ({ font: getComputedStyle(element).fontSize, weight: getComputedStyle(element).fontWeight, color: getComputedStyle(element).color }));
    expect(labelStyle.font).toBe('12px');
    expect(labelStyle.weight).toBe('400');
    await expandable.focus();
    await expect(expandable).toHaveCSS('outline-width', '2px');
    await expect(expandable).toHaveCSS('outline-offset', '-2px');
    result['label/expand'] = `12px/400; outline ${await expandable.evaluate((element) => getComputedStyle(element).outlineOffset)}`;
  } else result['label/expand'] = 'n/a';

  if (grammar === 'event') {
    const dialog = page.getByRole('dialog', { name: '봄 행사' });
    await expect(dialog).toBeVisible();
    const rows = dialog.locator('[class*="row"]').filter({ hasText: /기록 워크숍|기록 모임/ });
    for (const row of await rows.all()) expect(Math.abs((await row.boundingBox())!.height - 44)).toBeLessThanOrEqual(1);
    result['event rows'] = `${await rows.count()}×44px`;
  } else result['event rows'] = 'n/a';

  result['rail-to-text'] = await measureRailStarts(page, grammar, width);
  result['category divider'] = await measureCategoryDivider(page, grammar, width);

  result['width'] = width;
  return result;
}

async function ink(locator: Locator, line: InkLine = 'first'): Promise<InkBounds> {
  return locator.evaluate((element, selectedLine) => window.__measureInk(element, selectedLine), line);
}

async function measureTextStack(page: Page, grammar: string) {
  const gaps: number[] = [];
  if (grammar === 'writing') {
    const row = page.locator('main article').first();
    const caption = row.locator('[class*="caption"]').first();
    const title = row.getByRole('heading').first();
    const summary = row.locator('[class*="writingSummary"]');
    gaps.push(await gapBetween(await ink(caption), await ink(title)));
    gaps.push(await gapBetween(await ink(title), await ink(summary)));
    const summaries = page.locator('main article [class*="writingSummary"]');
    const wrappedIndex = await firstWrappedSummaryIndex(summaries);
    if (wrappedIndex >= 0) await expectWrappedSummaryPitch(summaries.nth(wrappedIndex), 'writing summary');
  } else if (grammar === 'teaching') {
    const row = page.locator('main button[aria-controls^="teaching-details-"]').filter({ has: page.locator('[class*="skills"] > *') }).first();
    const title = row.getByRole('heading');
    const metadata = row.locator('[class*="rowMetadata"]');
    // The metadata line's top visible ink is its leading type icon, not the label glyphs.
    const typeIcon = metadata.locator('svg').first();
    gaps.push(await gapBetween(await ink(title), await typeIcon.evaluate(measureIconInk)));
    // The 12px metadata-ink-to-chip-box rule is measured independently below.
  } else if (grammar === 'projects') {
    const card = page.locator('main article').filter({ has: page.locator('p') }).first();
    const period = card.locator('[class*="period"]');
    const title = card.getByRole('heading');
    const summary = card.locator('p');
    const thumbnail = card.locator('a > div').first();
    expect.soft(Math.abs(await gapBetween(await boxInk(thumbnail), await ink(period)) - 16)).toBeLessThanOrEqual(1);
    if (page.viewportSize()!.width < 640) gaps.push(await gapBetween(await ink(period), await ink(title)));
    gaps.push(await gapBetween(await ink(title), await ink(summary)));
    const summaries = page.locator('main article p');
    const wrappedIndex = await firstWrappedSummaryIndex(summaries);
    if (wrappedIndex >= 0) await expectWrappedSummaryPitch(summaries.nth(wrappedIndex), 'project card summary', 24);
  } else if (grammar === 'resume' || grammar === 'role') {
    const card = grammar === 'resume'
      ? page.locator('main [class*="cards"] article').first()
      : page.locator('main [class*="developerCards"] article').first();
    const period = card.locator('[class*="cardPeriod"]');
    const title = card.locator('h3');
    const summary = card.locator('p');
    if (grammar === 'resume' || page.viewportSize()!.width < 1024) {
      const thumbnail = card.locator(':scope > div').first();
      expect.soft(Math.abs(await gapBetween(await boxInk(thumbnail), await ink(period)) - 16)).toBeLessThanOrEqual(1);
      gaps.push(await gapBetween(await ink(period), await ink(title)));
    }
    gaps.push(await gapBetween(await ink(title), await ink(summary)));
    const summaries = page.locator('main article p');
    const wrappedIndex = await firstWrappedSummaryIndex(summaries);
    if (wrappedIndex >= 0) await expectWrappedSummaryPitch(summaries.nth(wrappedIndex), 'resume card summary');
    // The 16px summary-ink-to-chip-box rule is measured in measureChipGrammar.
  }
  for (const [index, gap] of gaps.entries()) {
    const viewportWidth = page.viewportSize()!.width;
    const expectedGaps = grammar === 'writing' ? [8, 10]
        : grammar === 'teaching' ? [10]
        : grammar === 'projects' ? (viewportWidth < 640 ? [8, 10] : [10])
          : grammar === 'resume' ? [8, 10]
            : (viewportWidth < 1024 ? [8, 10] : [10]);
    const expected = expectedGaps[index];
    if (expected === undefined) throw new Error(`Missing expected text stack gap for ${grammar} at index ${index}`);
    expect.soft(Math.abs(gap - expected), `${grammar} text stack gap ${index + 1}`).toBeLessThanOrEqual(1);
  }
  return gaps.length ? `${gaps.join('/')}px` : 'n/a';
}

async function expectWrappedSummaryPitch(summary: Locator, label: string, expected = 22): Promise<void> {
  const lines = await summary.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getClientRects().length;
  });
  if (lines < 2) return;
  const pitch = (await ink(summary, 1)).top - (await ink(summary, 0)).top;
  console.log(`P04 ${label} pitch: ${pitch}px`);
  expect.soft(Math.abs(pitch - expected), `${label} wrapped line pitch`).toBeLessThanOrEqual(1);
}

async function firstWrappedSummaryIndex(locator: Locator): Promise<number> {
  return locator.evaluateAll((elements) => elements.findIndex((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getClientRects().length >= 2;
  }));
}

async function measureYearDividers(groups: Locator) {
  return groups.evaluateAll((elements) => elements.map((group, index) => {
    const next = elements[index + 1];
    const measure = (element: Element) => window.__measureInk(element);
    return { border: getComputedStyle(group).borderBottomWidth,
      gap: next ? measure(next.querySelector(':scope > h2')!).top - group.getBoundingClientRect().bottom : null };
  }));
}

async function measureChipGrammar(page: Page, grammar: string, width: number): Promise<string> {
  if (grammar === 'teaching' || grammar === 'teaching-table') {
    const table = grammar === 'teaching-table' && width >= 640;
    const row = table
      ? page.locator('main [role="rowgroup"] article').filter({ hasText: '열두 회차 워크숍' }).first()
      : page.locator('main button[aria-controls="teaching-details-teaching-many-sessions"]');
    const badges = table
      ? row.locator('[role="cell"] [class*="skills"] > span:not([class*="moreSkills"])')
      : row.locator('[class*="skills"] > span:not([class*="moreSkills"])');
    const texts = await badges.allTextContents();
    console.log(`P04 teaching badges ${width}px (${table ? 'table' : 'list'}): ${JSON.stringify(texts)}`);
    expect.soft(texts[0]).toBe('Google Docs');
    if (!table) expect.soft(texts.slice(0, 3)).toEqual(['Google Docs', 'Miro', '설계']);
    if (await badges.count()) await expectBadgeBox(badges.first(), 'technology');
    if (!table && await badges.count() > 2) {
      await expectBadgeBox(badges.nth(2), 'topic');
      const chipBox = await badges.first().boundingBox();
      const text = await row.locator('[class*="rowMetadata"]').evaluate((element) => window.__measureInk(element, 'last'));
      const gap = chipBox!.y - text.bottom;
      console.log(`P04 teaching text-to-chip-box ${width}px: ${gap}px`);
      expect.soft(Math.abs(gap - 12)).toBeLessThanOrEqual(1);
    }
    return table ? `table ${texts[0] ?? 'none'}` : `${texts.slice(0, 3).join(',')}`;
  }

  if (grammar === 'resume') {
    const card = page.locator('main [class*="cards"] article').first();
    const chip = card.locator('[class*="chips"] > *').first();
    if (await chip.count()) {
      await expectBadgeBox(chip, 'technology');
      const chipBox = await chip.boundingBox();
      const summary = card.locator('p');
      const text = await (await summary.count() ? summary : card.locator('h3')).evaluate((element) => window.__measureInk(element, 'last'));
      const gap = chipBox!.y - text.bottom;
      console.log(`P04 resume card text-to-chip-box ${width}px: ${gap}px`);
      expect.soft(Math.abs(gap - 16)).toBeLessThanOrEqual(1);
    }
    const noSummary = page.locator('main [class*="cards"] article').filter({ hasText: '작은 정원' }).first();
    const noSummaryChip = noSummary.locator('[class*="chips"] > *').first();
    if (await noSummaryChip.count()) {
      const chipBox = await noSummaryChip.boundingBox();
      const title = await noSummary.locator('h3').evaluate((element) => window.__measureInk(element, 'last'));
      const gap = chipBox!.y - title.bottom;
      console.log(`P04 resume no-summary card text-to-chip-box ${width}px: ${gap}px`);
      expect.soft(Math.abs(gap - 16)).toBeLessThanOrEqual(1);
    }
    return 'resume badge';
  }

  if (grammar === 'detail') {
    const linkChip = page.locator('main [class*="infoChips"] a > span').first();
    if (await linkChip.count()) {
      const metrics = await chipMetrics(linkChip);
      console.log(`P04 detail link chip ${width}px: ${JSON.stringify(metrics)}`);
      expect.soft(metrics.border).toBe('1px');
      expect.soft(metrics.background).toBe('rgba(0, 0, 0, 0)');
      expect.soft(metrics.color).toBe(metrics.expectedPrimary);
      return 'detail link chip';
    }
  }
  return 'n/a';
}

async function expectBadgeBox(locator: Locator, kind: 'technology' | 'topic') {
  const metrics = await chipMetrics(locator);
  console.log(`P04 ${kind} badge: ${JSON.stringify(metrics)}`);
  expect.soft(metrics.height).toBe(22);
  expect.soft(metrics.border).toBe('0px');
  expect.soft(metrics.background).toBe(metrics.expectedSubtle);
  expect.soft(metrics.color).toBe(kind === 'technology' ? metrics.expectedPrimary : metrics.expectedSecondary);
}

async function chipMetrics(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    const sample = document.createElement('span');
    document.body.append(sample);
    sample.style.color = 'var(--ds-color-text-primary)';
    const expectedPrimary = getComputedStyle(sample).color;
    sample.style.color = 'var(--ds-color-text-secondary)';
    const expectedSecondary = getComputedStyle(sample).color;
    sample.style.backgroundColor = 'var(--ds-color-bg-subtle)';
    const expectedSubtle = getComputedStyle(sample).backgroundColor;
    sample.remove();
    return { height: element.getBoundingClientRect().height, border: style.borderTopWidth, background: style.backgroundColor,
      color: style.color, expectedPrimary, expectedSecondary, expectedSubtle };
  });
}

async function boxInk(locator: Locator): Promise<InkBounds> {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Expected a visible image box');
  return { top: box.y, bottom: box.y + box.height, left: box.x, right: box.x + box.width };
}

async function measureRailStarts(page: Page, grammar: string, width: number) {
  const values: string[] = [];
  if (width >= 1024 && (grammar === 'writing' || grammar === 'projects')) {
    const group = page.getByRole('group', { name: '연재' });
    const option = group.getByRole('button', { name: '전체' }).first();
    if (await option.count()) values.push(`category ${await railGap(option)}`);

  }

  if (width >= 1024 && ['writing', 'projects', 'teaching', 'teaching-table'].includes(grammar)) {
    const sortButton = page.getByRole('button', { name: /^정렬:/ });
    if (await sortButton.count()) {
      await sortButton.click();
      const menu = page.locator('[popover]:popover-open').first();
      const menuOption = menu.locator('button[aria-current="true"]').first();
      if (await menuOption.count()) values.push(`popover ${await railGap(menuOption)}`);
      await page.keyboard.press('Escape');
    }
  }

  if (grammar === 'detail') {
    const tocButton = page.getByRole('button', { name: /목차/ }).first();
    if (width < 640 && await tocButton.count()) {
      await tocButton.click();
      const dialog = page.getByRole('dialog', { name: '목차' });
      const tocOption = dialog.locator('a[aria-current="location"], a[aria-current="true"], [aria-current="page"]').first();
      if (await tocOption.count()) values.push(`TOC ${await railGap(tocOption)}`);
      await page.keyboard.press('Escape');
    } else {
      const toc = page.getByRole('complementary', { name: /목차/ });
      const tocOption = toc.locator('a[aria-current="location"], a[aria-current="true"], [aria-current="page"]').first();
      if (await tocOption.count()) values.push(`TOC ${await railGap(tocOption)}`);
    }
  }
  return values.length ? values.join('; ') : 'n/a';
}

async function railGap(option: Locator) {
  const measurement = await option.evaluate((element) => {
    const style = getComputedStyle(element, '::before');
    const pseudoWidth = Number.parseFloat(style.width);
    const rect = element.getBoundingClientRect();
    const text = window.__measureInk(element);
    const startOffset = text.left - rect.left;
    return { startOffset, gap: startOffset - pseudoWidth };
  });
  return `${round(measurement.startOffset)}px start/${round(measurement.gap)}px gap`;
}

async function measureCategoryDivider(page: Page, grammar: string, width: number) {
  if (width < 1024 || (grammar !== 'writing' && grammar !== 'projects')) return 'n/a';
  const category = page.getByRole('complementary', { name: '분류 패널' });
  if (!(await category.count())) return 'n/a';
  const bounds = await category.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const count = element.querySelector('[class*="count"]')!;
    const countInk = window.__measureInk(count);
    const content = element.parentElement!.querySelector('[class*="main"]')!.getBoundingClientRect();
    return { panelWidth: rect.width, line: rect.right - 1, countEnd: countInk.right, contentStart: content.left };
  });
  expect(bounds.panelWidth).toBe(240);
  const leftGap = round(bounds.line - bounds.countEnd);
  const rightGap = round(bounds.contentStart - (bounds.line + 1));
  expect(Math.abs(leftGap - 24)).toBeLessThanOrEqual(1);
  expect(Math.abs(rightGap - 24)).toBeLessThanOrEqual(1);
  return `${leftGap}/${rightGap}px`;
}

function gapBetween(first: InkBounds, second: InkBounds) {
  return round(second.top - first.bottom);
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}

declare global {
  interface Window { __measureInk: typeof measureInk }
}
