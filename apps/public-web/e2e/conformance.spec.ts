import { expect, test } from '@playwright/test';
import { measureInk } from './support/ink';

const style = async (locator: import('@playwright/test').Locator) => locator.evaluate((element) => {
  const value = getComputedStyle(element);
  return {
    family: value.fontFamily,
    size: value.fontSize,
    line: value.lineHeight,
    weight: value.fontWeight,
    numeric: value.fontVariantNumeric,
  };
});

test('type scale, numeric font and named display font follow the system', async ({ page }, info) => {
  const narrow = info.project.name === 'narrow';
  await page.goto('/projects');
  await page.evaluate(() => document.fonts.ready);

  const listTitle = page.getByRole('heading', { name: '프로젝트', level: 1 });
  const titleStyle = await style(listTitle);
  expect(titleStyle.family).toContain('REATI');
  expect(titleStyle.size).toBe(narrow ? '30px' : '36px');
  expect(titleStyle.line).toBe(narrow ? '36px' : '45px');
  expect(titleStyle.weight).toBe('700');
  const listSlotGap = await page.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>('main input[placeholder]')!;
    const heading = document.querySelector('main h1')!;
    const inputRect = input.getBoundingClientRect();
    const mirror = document.createElement('span');
    mirror.textContent = input.placeholder;
    Object.assign(mirror.style, { position: 'fixed', left: `${inputRect.left}px`, top: `${inputRect.top}px`,
      height: `${inputRect.height}px`, font: getComputedStyle(input).font, display: 'flex', alignItems: 'center' });
    document.body.append(mirror);
    const range = document.createRange();
    range.selectNodeContents(mirror);
    const placeholderTop = range.getBoundingClientRect().top;
    mirror.remove();
    range.selectNodeContents(heading);
    const headingBottom = range.getBoundingClientRect().bottom;
    const icons = [...document.querySelectorAll('main button[title^="정렬:"] svg, main button[title="필터"] svg')];
    return Math.min(placeholderTop, ...icons.map((icon) => icon.getBoundingClientRect().top)) - headingBottom;
  });
  expect(Math.abs(listSlotGap - 24)).toBeLessThanOrEqual(2);
  expect(await style(page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link').first())
    .then((value) => value.family)).toContain('REATI');

  const count = page.locator('main').getByText(/\d+건/).first();
  const countStyle = await style(count);
  expect(countStyle).toMatchObject({ size: '20px', line: '27.5px', weight: '700', numeric: 'tabular-nums' });
  expect(countStyle.family).toContain('Pretendard');
  const cardTitle = page.locator('main article h2').first();
  expect(await style(cardTitle)).toMatchObject({ size: '18px', line: '24px', weight: '600' });
  expect(await style(page.locator('main article [class*="titleRow"] + p').first()))
    .toMatchObject({ size: '16px', line: '24px', weight: '400' });

  await page.goto('/teaching');
  const metric = page.locator('main [class*="band"] strong').first();
  expect(await style(metric)).toMatchObject({ size: '30px', line: '30px', weight: '600', numeric: 'tabular-nums' });
  expect(await style(page.locator('main [class*="band"] small')))
    .toMatchObject({ size: '12px', line: '18px', weight: '400' });

  await page.goto('/teaching/workshop');
  const detailTitle = page.getByRole('heading', { name: '기록 워크숍', level: 1 });
  // Detail h1 sits one step below the list h1 (2026-12-25 IA hierarchy decision).
  expect(await style(detailTitle)).toMatchObject({
    size: '30px', line: narrow ? '36px' : '37.5px', weight: '700',
  });
  const metadata = page.locator('main header [class*="metadata"]');
  expect(await style(metadata)).toMatchObject({ size: '14px', line: '21px', weight: '400', numeric: 'tabular-nums' });
  const sectionTitle = page.getByRole('heading', { name: '회차', level: 2 });
  expect(await style(sectionTitle)).toMatchObject({ size: '24px', line: '33px', weight: '700' });
  expect((await style(sectionTitle)).family).toContain('Pretendard');
  await page.goto('/teaching/teaching-many-sessions');
  const sessionRow = page.locator('main [role="table"] summary[aria-controls]').first();
  expect(await style(sessionRow))
    .toMatchObject({ size: '16px', line: '28px', weight: '400', numeric: 'tabular-nums' });
  expect(await sessionRow.evaluate((element) => getComputedStyle(element).minHeight)).toBe('44px');

  await page.goto('/activities/community');
  for (const icon of await page.locator('main [class*="infoInline"] svg').all()) await expect(icon).toHaveAttribute('aria-hidden', 'true');

  await page.goto('/teaching/workshop');
  expect(await style(page.locator('main [class*="performanceBand"] span').first()))
    .toMatchObject({ size: '14px', line: '21px', weight: '400', numeric: 'tabular-nums' });
  await page.getByRole('link', { name: '봄 행사' }).first().click();
  const dialogTitle = page.getByRole('dialog').getByRole('heading', { name: '봄 행사', level: 2 });
  expect(await style(dialogTitle)).toMatchObject({ size: '24px', line: '33px', weight: '700' });

  const code = page.locator('main code').first();
  if (await code.count()) {
    expect(await style(code)).toMatchObject({ size: '14px', line: '21px', weight: '400' });
    expect((await style(code)).family).toContain('IBM Plex Mono');
  }
});

test('detail spacing and one responsive table of contents tree', async ({ page }, info) => {
  await page.goto('/projects/archive');
  const toc = page.locator('main aside[aria-label="목차"]');
  await expect(toc).toHaveCount(1);
  // Toc rail only at 1360+; wide (1280) and narrow both use the sheet.
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.getByRole('button', { name: '목차 열기' }).click();
  const nav = page.getByRole('navigation', { name: '목차 항목' }).filter({ visible: true });
  await expect(nav.getByRole('link', { name: '구조', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: '대표 글', exact: true })).toBeVisible();

  const distances = await page.locator('main [class*="sections"] > section').evaluateAll((sections) => {
    const first = sections[0];
    const second = sections[1];
    if (!first || !second) return null;
    const header = first.querySelector(':scope > :first-child');
    const content = first.querySelector(':scope > div:last-child');
    const title = first.querySelector('h2');
    const next = second.querySelector('h2');
    if (!header || !content || !title || !next) return null;
    return {
      titleToContent: content.getBoundingClientRect().top - header.getBoundingClientRect().bottom,
      sectionToSection: (() => {
        const range = document.createRange();
        range.selectNodeContents(next);
        const nextTitleTop = range.getBoundingClientRect().top;
        const lastContent = first.querySelector(':scope > div:last-child > *:last-child');
        if (!lastContent) return Number.NaN;
        const contentRange = document.createRange();
        contentRange.selectNodeContents(lastContent);
        return nextTitleTop - contentRange.getBoundingClientRect().bottom;
      })(),
    };
  });
  expect(distances).not.toBeNull();
  expect(Math.abs(distances!.titleToContent - 12)).toBeLessThanOrEqual(2);
  expect(Math.abs(distances!.sectionToSection - 64)).toBeLessThanOrEqual(2);

  const heading = page.locator('main h2').first();
  expect((await style(heading)).family).toContain('Pretendard');
  const rail = await page.evaluate(() => {
    const header = document.querySelector('main [class*="tocGroup"] h2')!;
    const link = document.querySelector('main [class*="tocGroup"] nav a')!;
    const headerRange = document.createRange(); headerRange.selectNodeContents(header);
    const linkRange = document.createRange(); linkRange.selectNodeContents(link);
    return { labelX: headerRange.getBoundingClientRect().x, railTextX: linkRange.getBoundingClientRect().x,
      headerVisible: header.getBoundingClientRect().width > 0 };
  });
  // Toc rail only at 1360+; at wide (1280) the sheet title replaces the rail label.
  {
    void info;
    expect(rail.headerVisible).toBe(false);
    const sheetTitle = page.getByRole('dialog', { name: '목차' }).locator('strong').first();
    await expect(sheetTitle).toHaveCSS('font-weight', '400');
    await expect(sheetTitle).toHaveCSS('font-size', '12px');
  }
});

test('icons, callout and Mermaid colors follow the system', async ({ page }) => {
  await page.goto('/activities/community');
  for (const name of [/^기관:/, /^역할:/, /^기간:/]) {
    const group = page.getByRole('group', { name }).first();
    if (await group.count()) await expect(group.locator('svg')).toBeVisible();
  }
  await page.goto('/projects/archive');
  await expect(page.locator('main svg[id^="mermaid-"]')).toBeVisible();
  const diagram = page.locator('main svg[id^="mermaid-"]');
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await expect.poll(() => diagram.locator('.node rect').first().evaluate((node) => getComputedStyle(node).stroke))
      .toMatch(/^rgb\(/);
    const colors = await page.evaluate(() => {
      const callout = document.querySelector('main aside[class*="callout"]')!;
      const node = document.querySelector('main svg[id^="mermaid-"] .node rect')!;
      const sample = document.createElement('span');
      sample.style.backgroundColor = 'var(--ds-color-bg-subtle)';
      sample.style.borderColor = 'var(--ds-color-border-strong)';
      document.body.append(sample);
      const subtle = getComputedStyle(sample).backgroundColor;
      const border = getComputedStyle(sample).borderColor;
      sample.remove();
      return {
        callout: getComputedStyle(callout).backgroundColor,
        subtle,
        nodeFill: getComputedStyle(node).fill,
        nodeStroke: getComputedStyle(node).stroke,
        border,
        edge: getComputedStyle(document.querySelector('main svg[id^="mermaid-"] .flowchart-link')!).stroke,
      };
    });
    expect(colors.callout).toBe(colors.subtle);
    expect(colors.nodeFill).toBe(colors.subtle);
    expect(colors.nodeStroke).toBe(colors.border);
    expect(colors.edge).toBe(colors.border);
  }
});

test('event direct entry, modal pinning and timeline table details', async ({ page }, info) => {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });
  if (info.project.name === 'wide') await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/events/spring');
  const directDialog = page.getByRole('dialog', { name: '봄 행사' });
  await expect(directDialog).toBeVisible();
  const directTitle = page.getByRole('heading', { name: '이력', level: 1 });
  await expect(directTitle).toBeVisible();
  await expect(directTitle).not.toHaveAttribute('data-jamo-motion', 'playing');
  await expect(directDialog.getByRole('button', { name: '닫기' })).toBeFocused();

  await page.goto('/resume');
  await page.getByRole('link', { name: '봄 행사' }).first().click();
  const dialog = page.getByRole('dialog', { name: '봄 행사' });
  await expect(dialog).toBeVisible();
  if (info.project.name === 'narrow') {
    const sticky = dialog.locator('[class*="titleRow"]');
    const meta = dialog.locator('[class*="meta"]');
    await expect(sticky).toHaveCSS('position', 'sticky');
    await expect(meta).toHaveCSS('position', 'static');
  }

  await page.goto('/resume');
  const resumeTitle = page.getByRole('heading', { name: '이력', level: 1 });
  const identity = page.getByRole('heading', { name: '가상의 이름', level: 2 });
  const avatarIdentityAlignment = await page.evaluate(() => {
    const avatar = document.querySelector('main [class*="avatar"]')!.getBoundingClientRect();
    const identity = document.querySelector('main [class*="identity"]')!.getBoundingClientRect();
    return Math.abs(avatar.left + avatar.width / 2 - (identity.left + identity.width / 2));
  });
  await expect(resumeTitle).toBeVisible();
  await expect(identity).toBeVisible();
  expect(avatarIdentityAlignment).toBeLessThanOrEqual(1);
  const year = page.locator('main [class*="year"] h2').first();
  expect(await style(year)).toMatchObject({ size: '24px', weight: '700', numeric: 'tabular-nums' });
  expect((await style(year)).family).toContain('Pretendard');
  await expect(year).toHaveCSS('color', await page.evaluate(() => {
    const sample = document.createElement('span');
    sample.style.color = 'var(--ds-color-action-primary-default)';
    document.body.append(sample);
    const result = getComputedStyle(sample).color;
    sample.remove();
    return result;
  }));
  const eventIcon = page.locator('main [title="행사"] svg').first();
  const activityIcon = page.locator('main [title="활동"] svg').first();
  expect(await eventIcon.innerHTML()).not.toBe(await activityIcon.innerHTML());

  const eventFirstYearGap = await page.evaluate(() => {
    const history = document.querySelector('main [class*="resumeSections"] > section:has(> div > section[class*="yearGroup"])')!;
    const group = history.querySelector('section[class*="yearGroup"]')!;
    const year = group.querySelector(':scope > h2')!;
    const surface = [...group.querySelectorAll('[class*="event"]')]
      .find((element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)')!;
    const measure = (element: Element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element);
    return surface.getBoundingClientRect().top - measure(year).bottom;
  });
  console.log(`conformance resume event-first surface gap: ${eventFirstYearGap}px`);
  expect.soft(Math.abs(eventFirstYearGap - 20)).toBeLessThanOrEqual(1);
  const resumeDividers = await page.evaluate(() => {
    const history = document.querySelector('main [class*="resumeSections"] > section:has(> div > section[class*="yearGroup"])')!;
    const groups = [...history.querySelectorAll('section[class*="yearGroup"]')];
    const measure = (element: Element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element);
    const separators = groups.slice(0, -1).map((group, index) => ({
      border: getComputedStyle(group).borderBottomWidth,
      nextInkFromLine: measure(groups[index + 1]!.querySelector(':scope > h2')!).top - group.getBoundingClientRect().bottom,
    }));
    return { separators, lastBorder: getComputedStyle(groups[groups.length - 1]!).borderBottomWidth };
  });
  console.log(`conformance resume dividers: ${JSON.stringify(resumeDividers)}`);
  resumeDividers.separators.forEach((divider, index) => {
    expect.soft(divider.border, `resume divider ${index + 1}`).toBe('1px');
    expect.soft(Math.abs(divider.nextInkFromLine - 24)).toBeLessThanOrEqual(1);
  });
  expect.soft(resumeDividers.lastBorder).toBe('0px');

  if (info.project.name === 'wide') {
    const spacing = await page.evaluate(() => {
      const header = document.querySelector('main section:last-of-type [class*="columnHeader"]')!;
      const historySection = document.querySelector('main [class*="resumeSections"] > section:has(> div > section[class*="yearGroup"])')!;
      const firstYearGroup = historySection.querySelector('section[class*="yearGroup"]')!;
      const firstYear = firstYearGroup.querySelector('h2')!;
      const firstRow = firstYearGroup.querySelector('[class*="rowTitle"]')!;
      const firstRowContainer = firstRow.parentElement!;
      const nextYear = historySection.querySelectorAll('section[class*="yearGroup"] h2')[1]!;
      const rows = firstYearGroup.querySelectorAll('[class*="rowTitle"]');
      const titleText = (wrapper: Element) => [...wrapper.children].find((element) => !element.className.toString().includes('mobileLabel')
        && !element.className.toString().includes('kind')) ?? wrapper;
      const lastTitleWrapper = rows[rows.length - 1] ?? firstRow;
      const lastTitle = titleText(lastTitleWrapper);
      const lastRow = lastTitle.parentElement!;
      const measure = (element: Element, line: 'first' | 'last' = 'first') =>
        (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element, line);
      const lastEventSurface = [...firstYearGroup.querySelectorAll('[class*="event"]')]
        .find((surface) => surface.contains(lastRow) && getComputedStyle(surface).backgroundColor !== 'rgba(0, 0, 0, 0)');
      const alignmentRow = [...document.querySelectorAll('main [class*="yearGroup"] [class*="row"]')].find((row) => row.querySelector('[class*="period"]')
        && row.querySelector('[class*="rowTitle"]') && row.querySelector('[class*="meta"]'))!;
      const alignmentWrapper = alignmentRow.querySelector('[class*="rowTitle"]')!;
      const alignmentTitle = titleText(alignmentWrapper);
      const center = (element: Element) => { const bounds = measure(element); return (bounds.top + bounds.bottom) / 2; };
      return {
        headerToYear: firstYear.getBoundingClientRect().top - header.getBoundingClientRect().bottom,
        yearToRow: lastEventSurface!.getBoundingClientRect().top - measure(firstYear).bottom,
        rowToYear: measure(nextYear).top - firstYearGroup.getBoundingClientRect().bottom,
        periodTitleCenter: center(alignmentRow.querySelector('[class*="period"]')!) - center(alignmentTitle),
        metaTitleCenter: center(alignmentRow.querySelector('[class*="meta"]')!) - center(alignmentTitle),
        rowPadding: getComputedStyle(firstRowContainer).paddingTop,
        yearBorder: getComputedStyle(firstYear).borderTopWidth,
        headerHeight: getComputedStyle(header).height,
        headerAlign: getComputedStyle(header).alignItems,
      };
    });
    expect(Math.abs(spacing.headerToYear - 24)).toBeLessThanOrEqual(2);
    console.log(`conformance resume wide: year/event ${spacing.yearToRow}px; year break ${spacing.rowToYear}px; period/title center ${spacing.periodTitleCenter}px; meta/title center ${spacing.metaTitleCenter}px`);
    expect.soft(Math.abs(spacing.yearToRow - 20)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(spacing.rowToYear - 24)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(spacing.periodTitleCenter)).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(spacing.metaTitleCenter)).toBeLessThanOrEqual(1);
    expect(spacing.rowPadding).toBe('12px');
    expect(spacing.yearBorder).toBe('0px');
    expect(spacing.headerHeight).toBe('32px');
    expect(spacing.headerAlign).toBe('center');
  }

  await page.goto('/projects/archive');
  await page.mouse.move(0, 0);
  const linkChip = page.locator('main [class*="infoChips"] a > span').first();
  const linkChipStyle = await linkChip.evaluate((element) => {
    const style = getComputedStyle(element);
    const sample = document.createElement('span');
    sample.style.color = 'var(--ds-color-text-primary)';
    document.body.append(sample);
    const expectedPrimary = getComputedStyle(sample).color;
    sample.remove();
    return { border: style.borderTopWidth, background: style.backgroundColor, color: style.color, expectedPrimary };
  });
  console.log(`conformance detail link chip: ${JSON.stringify(linkChipStyle)}`);
  expect.soft(linkChipStyle.border).toBe('1px');
  expect.soft(linkChipStyle.background).toBe('rgba(0, 0, 0, 0)');
  expect.soft(linkChipStyle.color).toBe(linkChipStyle.expectedPrimary);
});

test('no non-code element computes to the system monospace font', async ({ page }) => {
  await page.goto('/projects/archive');
  const offenders = await page.locator('body *').evaluateAll((elements) => elements.flatMap((element) => {
    if (element.closest('code, pre, kbd, samp')) return [];
    return getComputedStyle(element).fontFamily.includes('IBM Plex Mono')
      ? [`${element.tagName}.${(element as HTMLElement).className}`] : [];
  }));
  expect(offenders).toEqual([]);
});
