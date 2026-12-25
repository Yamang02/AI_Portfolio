import { expect, test } from '@playwright/test';
import { measureInk } from './support/ink';

test('writing rows share the teaching type sizes and align publication-date ink to the thumbnail bottom', async ({ page }, testInfo) => {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });
  await page.goto('/writing');
  const first = page.locator('main article').first();
  const caption = first.locator('[class*="caption"]').first();
  const title = first.getByRole('heading').first();
  const footer = first.locator('[class*="writingFooter"]');
  const summary = footer.locator('[class*="writingSummary"]');
  const date = footer.locator('time');
  const thumbnail = first.locator('[class*="thumbnail"]').first();
  const [captionBox, titleBox, summaryBox, thumbnailBox, dateInk] = await Promise.all([
    caption.boundingBox(), title.boundingBox(), summary.boundingBox(), thumbnail.boundingBox(),
    date.evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element)),
  ]);
  expect(captionBox!.y).toBeLessThan(titleBox!.y);
  expect(Math.abs(thumbnailBox!.y - captionBox!.y)).toBeLessThanOrEqual(1);
  expect(summaryBox!.height).toBeLessThanOrEqual(42);
  expect(Math.abs(dateInk.bottom - thumbnailBox!.y - thumbnailBox!.height)).toBeLessThanOrEqual(1);
  expect(await title.getAttribute('title')).toBe(await title.getAttribute('aria-label'));
  expect(await caption.evaluate((element) => getComputedStyle(element).fontSize)).toBe('12px');
  expect(await title.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('24px');
  expect(await summary.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('22px');
  if (testInfo.project.name === 'narrow') {
    expect(thumbnailBox!.width).toBeCloseTo(100, 0);
    expect(thumbnailBox!.height).toBeCloseTo(56, 0);
  } else {
    expect(thumbnailBox!.width).toBeCloseTo(160, 0);
    expect(thumbnailBox!.height).toBeCloseTo(90, 0);
  }
  await page.goto('/writing?series=notes');
  const memo = page.locator('main article').filter({ hasText: '제목 없이 남기는 짧은 기록입니다.' }).first();
  await expect(memo.getByRole('heading')).toHaveCount(0);
  const memoBody = memo.locator('p[class*="untitled"]');
  const memoDate = memo.locator('time');
  await expect(memoBody).toBeVisible();
  const memoThumbnailBox = await memo.locator('[class*="thumbnail"]').first().boundingBox();
  const [memoBodyBox, memoDateInk] = await Promise.all([memoBody.boundingBox(), memoDate.evaluate((element) =>
    (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element))]);
  expect(memoBodyBox!.height).toBeLessThanOrEqual(60);
  expect(Math.abs(memoDateInk.bottom - memoThumbnailBox!.y - memoThumbnailBox!.height)).toBeLessThanOrEqual(1);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('teaching rows reveal metadata in both views and preserve view query state', async ({ page }, testInfo) => {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });
  await page.goto('/teaching');
  if (testInfo.project.name === 'narrow') {
    await expect(page.getByRole('radiogroup', { name: '보기' })).toBeHidden();
    await page.goto('/teaching?view=table');
    await expect(page.getByRole('table', { name: '교육 목록' })).toHaveCount(0);
  } else {
    const group = page.getByRole('radiogroup', { name: '보기' });
    await expect(group.getByRole('radio', { name: '목록' })).toBeChecked();
    await group.locator('label').filter({ hasText: '표' }).click();
    await expect(page).toHaveURL(/view=table/);
    const table = page.getByRole('table', { name: '교육 목록' });
    await expect(table.getByRole('columnheader')).toHaveText(['기간', '과정', '기관', '역할', '']);
    await page.getByLabel('검색').fill('워크숍');
    await expect(page).toHaveURL(/search=%EC%9B%8C%ED%81%AC%EC%88%8D.*view=table|view=table.*search=%EC%9B%8C%ED%81%AC%EC%88%8D/);
    await page.getByRole('button', { name: '조건 모두 해제' }).click();
    await expect(page).toHaveURL(/view=table/);
  }

  await page.goto('/teaching');
  const rows = page.locator('main button[aria-controls^="teaching-details-"]');
  const workshopRow = page.locator('main button[aria-controls="teaching-details-workshop"]');
  await expect(rows).toHaveCount(24);
  await expect(workshopRow.locator('[class*="period"]')).not.toHaveText('');
  await expect(workshopRow.locator('[class*="rowTitle"] svg')).toHaveCount(1);
  await expect(workshopRow.locator('[class*="rowOrganization"]')).toHaveText('가상 도서관 외 1곳');
  await expect(workshopRow.locator('[class*="skills"]')).toHaveCount(0);
  await expect(workshopRow).not.toContainText(/\d+회|\d+시간/);
  const [titleText, organizationLine] = await Promise.all([
    workshopRow.locator('[class*="titleText"]').boundingBox(), workshopRow.locator('[class*="rowOrganization"]').boundingBox(),
  ]);
  expect(Math.abs(titleText!.x - organizationLine!.x)).toBeLessThanOrEqual(1);
  const chevronPositions = await Promise.all([rows.nth(0), rows.nth(1), rows.nth(2)].map(async (row) => {
    const [rowBox, chevronBox] = await Promise.all([row.boundingBox(), row.locator('svg[class*="chevron"]').boundingBox()]);
    return { x: chevronBox!.x, y: chevronBox!.y - rowBox!.y };
  }));
  expect(Math.max(...chevronPositions.map((box) => box.x)) - Math.min(...chevronPositions.map((box) => box.x))).toBeLessThanOrEqual(1);
  expect(Math.max(...chevronPositions.map((box) => box.y)) - Math.min(...chevronPositions.map((box) => box.y))).toBeLessThanOrEqual(1);

  await page.goto('/teaching?search=%EA%B0%80%EC%83%81%20%EA%B5%90%EC%9C%A1%202');
  const noOrganizationRow = page.locator('main button[aria-controls="teaching-details-teaching-example-2"]');
  await expect(noOrganizationRow).toBeVisible();
  await expect(noOrganizationRow.locator('[class*="rowOrganization"]')).toHaveCount(0);

  await page.goto('/teaching');
  await expect(rows.first()).toHaveAttribute('aria-expanded', 'false');
  await rows.first().focus();
  await page.keyboard.press('Space');
  await expect(rows.first()).toHaveAttribute('aria-expanded', 'true');
  await rows.nth(1).click();
  await expect(rows.nth(1)).toHaveAttribute('aria-expanded', 'true');
  await expect(rows.first()).toHaveAttribute('aria-expanded', 'true');
  await workshopRow.click();
  await expect(workshopRow).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator('#teaching-details-workshop');
  await expect(panel.locator('dt')).toHaveText(['실적', '기관', '행사', '주제', '기술']);
  await expect(panel.locator('dd').first()).toHaveText('3회 · 6시간 (회당 2시간)');
  await expect(panel.getByRole('table')).toHaveCount(0);
  await expect(panel.locator('dd').nth(4).locator('[class*="technologyChips"] > [data-chip-kind="technology"]')).toHaveText(['TypeScript']);
  await expect(panel.locator('[class*="technologyChips"] > [data-chip-kind="technology"]')).toHaveCount(1);
  await expect(panel.getByRole('img')).toHaveCount(0);
  const metadataLabel = await panel.locator('dt').first().boundingBox();
  expect(metadataLabel!.width).toBeCloseTo(48, 0);
  const detail = panel.getByRole('link', { name: '상세 보기' });
  const [detailBox, panelBox] = await Promise.all([detail.boundingBox(), panel.boundingBox()]);
  // The detail link ends on the collapsed row's period edge: 18px chevron column + 12px gap in from the right (2026-12-25).
  expect(Math.abs(panelBox!.x + panelBox!.width - 30 - detailBox!.x - detailBox!.width)).toBeLessThanOrEqual(1);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  if (testInfo.project.name === 'wide') {
    for (const view of ['list', 'table'] as const) {
      await page.goto(`/teaching?search=${encodeURIComponent('열두 회차')}${view === 'table' ? '&view=table' : ''}`);
      const row = page.locator('main button[aria-controls="teaching-details-teaching-many-sessions"]');
      const tableRow = page.getByRole('row').filter({ hasText: '열두 회차 워크숍' });
      await row.click();
      const openPanel = page.locator('#teaching-details-teaching-many-sessions');
      const panelImage = openPanel.getByRole('img', { name: '열두 회차 워크숍 대표 이미지' });
      await expect(panelImage).toBeVisible();
      await expect(openPanel.locator('dt')).toHaveText(['실적', '주제', '기술']);
      await expect(openPanel.locator('dd').nth(2).locator('[class*="technologyChips"] > [data-chip-kind="technology"]')).toHaveText(['Google Docs', 'Miro']);
      const imageBox = await panelImage.boundingBox();
      expect(imageBox!.width).toBeCloseTo(240, 0);
      expect(imageBox!.height).toBeCloseTo(135, 0);
      const detailLink = openPanel.getByRole('link', { name: '상세 보기' });
      const [linkBox, openPanelBox] = await Promise.all([detailLink.boundingBox(), openPanel.boundingBox()]);
      expect(Math.abs(openPanelBox!.x + openPanelBox!.width - 30 - linkBox!.x - linkBox!.width)).toBeLessThanOrEqual(1);
      if (view === 'table') {
        const yearGroups = page.locator('[role="rowgroup"]');
        const [headerBox, yearBox, rowBox] = await Promise.all([
          page.getByRole('row').first().boundingBox(),
          yearGroups.first().locator('h2').boundingBox(),
          yearGroups.first().locator('[role="row"] [role="cell"]').first().evaluate((element) =>
            (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element)),
        ]);
        expect(yearBox!.y - (headerBox!.y + headerBox!.height)).toBeCloseTo(24, 0);
        const yearInk = await yearGroups.first().locator('h2').evaluate((element) =>
          (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
        expect(Math.abs(rowBox!.top - yearInk.bottom - 20)).toBeLessThanOrEqual(1);
        await row.locator('svg[class*="chevron"]').evaluate((icon) => Promise.all(icon.getAnimations().map((animation) => animation.finished)));
        const [tableRowBox, tableTitleBox, chevronBox] = await Promise.all([
          tableRow.boundingBox(), tableRow.getByRole('cell').nth(1).boundingBox(), row.locator('svg[class*="chevron"]').boundingBox(),
        ]);
        expect(Math.abs(chevronBox!.y + chevronBox!.height / 2 - tableTitleBox!.y - tableTitleBox!.height / 2)).toBeLessThanOrEqual(1);
        expect(Math.abs(tableRowBox!.x + tableRowBox!.width - chevronBox!.x - chevronBox!.width)).toBeLessThanOrEqual(1);
        const titleCell = tableRow.getByRole('cell').nth(1);
        await page.mouse.move(0, 0);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        const tableText = await tableRow.evaluate((element) => {
          const style = (selector: string) => getComputedStyle(element.querySelector(selector)!);
          const icon = element.querySelector('[class*="tableTitle"] > svg')!.getBoundingClientRect();
          const name = element.querySelector('[class*="tableName"]')!.getBoundingClientRect();
          return {
            name: [style('[class*="tableName"]').fontSize, style('[class*="tableName"]').fontWeight, style('[class*="tableName"]').color],
            organization: style('[class*="tableOrganization"]').color,
            iconSize: icon.width,
            iconGap: name.left - icon.right,
          };
        });
        const tokens = await page.evaluate(() => {
          const probe = document.createElement('span');
          document.body.append(probe);
          probe.style.color = 'var(--ds-color-text-primary)';
          const primary = getComputedStyle(probe).color;
          probe.style.color = 'var(--ds-color-text-secondary)';
          const secondary = getComputedStyle(probe).color;
          probe.remove();
          return { primary, secondary };
        });
        expect(tableText.name).toEqual(['16px', '600', tokens.primary]);
        expect(tableText.organization).toEqual(tokens.secondary);
        expect(tableText.iconSize).toBeCloseTo(16, 0);
        expect(Math.abs(tableText.iconGap - 8)).toBeLessThanOrEqual(0.5);
        await expect(titleCell).toBeVisible();
      }
    }
  }
  await page.goto('/teaching?search=기록');
  const eventPanel = page.locator('#teaching-details-workshop');
  await page.locator('main button[aria-controls="teaching-details-workshop"]').click();
  await eventPanel.getByRole('link', { name: '봄 행사' }).click();
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
});
