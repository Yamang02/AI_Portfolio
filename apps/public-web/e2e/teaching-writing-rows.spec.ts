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
  expect(summaryBox!.height).toBeLessThanOrEqual(40);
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
    await expect(table.getByRole('columnheader')).toHaveText(['과정', '기술·주제', '기관', '역할', '']);
    await expect(table.getByRole('columnheader', { name: '기간' })).toHaveCount(0);
    await page.getByLabel('검색').fill('워크숍');
    await expect(page).toHaveURL(/search=%EC%9B%8C%ED%81%AC%EC%88%8D.*view=table|view=table.*search=%EC%9B%8C%ED%81%AC%EC%88%8D/);
    await page.getByRole('button', { name: '조건 모두 해제' }).click();
    await expect(page).toHaveURL(/view=table/);
  }

  await page.goto('/teaching');
  const rows = page.locator('main button[aria-controls^="teaching-details-"]');
  const workshopRow = page.locator('main button[aria-controls="teaching-details-workshop"]');
  await expect(rows).toHaveCount(24);
  const caption = workshopRow.locator('[class*="caption"]');
  const title = workshopRow.getByRole('heading');
  const skills = workshopRow.locator('[class*="skills"]');
  const metadata = workshopRow.locator('div[class*="rowMetadata"]');
  const metadataItems = metadata.locator('[class*="metadataItem"]');
  await expect(caption).toHaveCount(0);
  const [titleBox, metadataBox, rowBox, contentBox] = await Promise.all([
    title.boundingBox(), metadata.boundingBox(),
    workshopRow.boundingBox(), workshopRow.locator('[class*="content"]').first().boundingBox(),
  ]);
  const [titleInk, typeInk, skillBox, metadataInk] = await Promise.all([
    title.evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element)),
    metadataItems.first().locator('[class*="pair"] > span').last().evaluate((element) =>
      (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element)),
    skills.locator('[class*="chip"]').first().boundingBox(),
    metadata.evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element, 'last')),
  ]);
  await expect(metadataItems).toHaveCount(3);
  await expect(workshopRow.locator('[class*="thumbnail"]')).toHaveCount(0);
  expect(await title.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('24px');
  expect(await metadata.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('20px');
  expect(Math.abs(titleBox!.y - (rowBox!.y + 12))).toBeLessThanOrEqual(1);
  expect(Math.abs(titleBox!.y - contentBox!.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(metadataBox!.y - titleBox!.y - titleBox!.height - 1.5)).toBeLessThanOrEqual(1);
  expect(Math.abs(typeInk.top - titleInk.bottom - 10)).toBeLessThanOrEqual(1);
  expect(Math.abs(skillBox!.y - metadataInk.bottom - 12)).toBeLessThanOrEqual(1);
  await expect(workshopRow.locator('[class*="skills"] > [class*="chip"]')).not.toHaveCount(0);
  await expect(workshopRow).not.toContainText(/2024|\d+회|\d+시간/);
  const typeIcon = metadataItems.nth(0).locator('svg');
  const typePair = metadataItems.nth(0).locator('[class*="pair"]');
  const roleIcon = metadataItems.nth(1).locator('svg');
  const organizationPair = metadataItems.nth(2).locator('[class*="organizationPair"]');
  for (const icon of [typeIcon, roleIcon, metadataItems.nth(2).locator('svg')]) {
    const [iconBox, metadataLine] = await Promise.all([icon.boundingBox(), metadata.boundingBox()]);
    expect(iconBox!.width).toBe(16);
    expect(iconBox!.height).toBe(16);
    expect(Math.abs(iconBox!.y + iconBox!.height / 2 - metadataLine!.y - metadataLine!.height / 2)).toBeLessThanOrEqual(1);
  }
  for (const pair of [metadataItems.nth(1).locator('[class*="pair"]'), organizationPair]) {
    expect(await pair.evaluate((element) => getComputedStyle(element).gap)).toBe('6px');
    const iconAndText = await pair.evaluate((element) => {
      const icon = element.querySelector('svg')!.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(element.querySelector('span:last-child')!);
      const text = range.getBoundingClientRect();
      return { iconRight: icon.right, iconCenterY: icon.top + icon.height / 2,
        textLeft: text.left, textCenterY: text.top + text.height / 2 };
    });
    expect(Math.abs(iconAndText.textLeft - iconAndText.iconRight - 6)).toBeLessThanOrEqual(1);
    expect(Math.abs(iconAndText.textCenterY - iconAndText.iconCenterY)).toBeLessThanOrEqual(1);
  }
  expect(await typePair.evaluate((element) => getComputedStyle(element).gap)).toBe('6px');
  const separators = metadata.locator('[class*="metadataDivider"]');
  await expect(separators).toHaveCount(2);
  for (let index = 0; index < 2; index++) {
    const [before, separator, after] = await Promise.all([
      metadataItems.nth(index).boundingBox(), separators.nth(index).boundingBox(), metadataItems.nth(index + 1).boundingBox(),
    ]);
    expect(Math.abs(separator!.x - before!.x - before!.width - 6)).toBeLessThanOrEqual(1);
    expect(Math.abs(after!.x - separator!.x - separator!.width - 6)).toBeLessThanOrEqual(1);
  }
  await expect(organizationPair).toHaveCSS('min-width', '0px');
  await expect(organizationPair.locator('[class*="pairText"]')).toHaveCSS('text-overflow', 'ellipsis');
  await expect(metadataItems.nth(0)).toHaveCSS('flex', '0 0 auto');
  await expect(metadataItems.nth(1)).toHaveCSS('flex', '0 0 auto');
  await expect(metadataItems.nth(2)).toHaveCSS('overflow', 'hidden');
  const longOrganization = await metadata.evaluate((element) => {
    const items = [...element.querySelectorAll('[class*="metadataItem"]')];
    const typeWidth = items[0]!.getBoundingClientRect().width;
    const roleWidth = items[1]!.getBoundingClientRect().width;
    const pairText = items[2]!.querySelector('[class*="pairText"]')!;
    const original = pairText.textContent;
    pairText.textContent = '가상 기관 이름이 매우 길어서 유형과 역할을 밀어내지 않고 기관에서만 말줄임되어야 합니다 '.repeat(3);
    const clipped = pairText.scrollWidth > pairText.clientWidth && getComputedStyle(pairText).textOverflow === 'ellipsis';
    const result = { clipped, typeWidth, roleWidth,
      typeWidthAfter: items[0]!.getBoundingClientRect().width,
      roleWidthAfter: items[1]!.getBoundingClientRect().width };
    pairText.textContent = original;
    return result;
  });
  expect(longOrganization.clipped).toBe(true);
  expect(Math.abs(longOrganization.typeWidthAfter - longOrganization.typeWidth)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(longOrganization.roleWidthAfter - longOrganization.roleWidth)).toBeLessThanOrEqual(0.5);
  const chevronPositions = await Promise.all([rows.nth(0), rows.nth(1), rows.nth(2)].map(async (row) => {
    const [rowBox, chevronBox] = await Promise.all([
      row.boundingBox(), row.locator('svg[class*="chevron"]').boundingBox(),
    ]);
    const headingBox = await row.getByRole('heading').boundingBox();
    const bundle = await row.locator('[class*="content"]').first().boundingBox();
    expect(Math.abs(chevronBox!.y + chevronBox!.height / 2 - headingBox!.y - headingBox!.height / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(bundle!.x + bundle!.width - chevronBox!.x - chevronBox!.width)).toBeLessThanOrEqual(1);
    return { x: chevronBox!.x, y: chevronBox!.y - rowBox!.y };
  }));
  expect(Math.max(...chevronPositions.map((box) => box.x)) - Math.min(...chevronPositions.map((box) => box.x))).toBeLessThanOrEqual(1);
  expect(Math.max(...chevronPositions.map((box) => box.y)) - Math.min(...chevronPositions.map((box) => box.y))).toBeLessThanOrEqual(1);
  const imageRow = page.locator('main button[aria-controls="teaching-details-teaching-many-sessions"]');
  await expect(imageRow.getByRole('img', { name: '열두 회차 워크숍 대표 이미지' })).toHaveCount(0);
  const manySkillsRow = page.locator('main button[aria-controls="teaching-details-teaching-example-25"]');
  await expect(manySkillsRow.locator('[class*="moreSkills"]')).toHaveText('+1');
  await expect(manySkillsRow.locator('[class*="moreSkills"]')).toHaveAttribute('aria-label', '기술·주제 1개 더');
  await manySkillsRow.click();
  await expect(manySkillsRow.locator('[class*="moreSkills"]')).toHaveCount(0);
  await expect(manySkillsRow.locator('[class*="skills"] > [class*="chip"]')).toHaveCount(4);

  await page.goto('/teaching?search=%EA%B0%80%EC%83%81%20%EA%B5%90%EC%9C%A1%202');
  const noOrganizationRow = page.locator('main button[aria-controls="teaching-details-teaching-example-2"]');
  await expect(noOrganizationRow).toBeVisible();
  await expect(noOrganizationRow.locator('[class*="metadataItem"]')).toHaveCount(2);
  await expect(noOrganizationRow.locator('[class*="metadataDivider"]')).toHaveCount(1);
  await expect(noOrganizationRow.locator('[class*="skills"]')).toHaveCount(0);
  const [noOrgTitle, noOrgChevron, noOrgContent] = await Promise.all([
    noOrganizationRow.getByRole('heading').boundingBox(),
    noOrganizationRow.locator('svg[class*="chevron"]').boundingBox(),
    noOrganizationRow.locator('[class*="content"]').first().boundingBox(),
  ]);
  expect(Math.abs(noOrgChevron!.y + noOrgChevron!.height / 2 - noOrgTitle!.y - noOrgTitle!.height / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(noOrgContent!.x + noOrgContent!.width - noOrgChevron!.x - noOrgChevron!.width)).toBeLessThanOrEqual(1);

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
  await expect(panel.locator('dt')).toHaveText(['실적', '기간', '기관', '행사', '기술']);
  await expect(panel.getByRole('table')).toHaveCount(0);
  await expect(panel.locator('dd').nth(4).locator('[class*="technologyChips"] > [data-chip-kind="technology"]')).toHaveText(['TypeScript']);
  await expect(panel.locator('[class*="technologyChips"] > [data-chip-kind="technology"]')).toHaveCount(1);
  await expect(panel.getByRole('img')).toHaveCount(0);
  const metadataLabel = await panel.locator('dt').first().boundingBox();
  expect(metadataLabel!.width).toBeCloseTo(48, 0);
  const detail = panel.getByRole('link', { name: '상세 보기' });
  const [detailBox, panelBox] = await Promise.all([detail.boundingBox(), panel.boundingBox()]);
  expect(Math.abs(panelBox!.x + panelBox!.width - detailBox!.x - detailBox!.width)).toBeLessThanOrEqual(1);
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
      await expect(openPanel.locator('dt')).toHaveText(['실적', '기간', '기술']);
      await expect(openPanel.locator('dd').nth(2).locator('[class*="technologyChips"] > [data-chip-kind="technology"]')).toHaveText(['Google Docs', 'Miro']);
      const imageBox = await panelImage.boundingBox();
      expect(imageBox!.width).toBeCloseTo(240, 0);
      expect(imageBox!.height).toBeCloseTo(135, 0);
      const detailLink = openPanel.getByRole('link', { name: '상세 보기' });
      const [linkBox, openPanelBox] = await Promise.all([detailLink.boundingBox(), openPanel.boundingBox()]);
      expect(Math.abs(openPanelBox!.x + openPanelBox!.width - linkBox!.x - linkBox!.width)).toBeLessThanOrEqual(1);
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
          tableRow.boundingBox(), tableRow.getByRole('cell').first().boundingBox(), row.locator('svg[class*="chevron"]').boundingBox(),
        ]);
        expect(Math.abs(chevronBox!.y + chevronBox!.height / 2 - tableTitleBox!.y - tableTitleBox!.height / 2)).toBeLessThanOrEqual(1);
        expect(Math.abs(tableRowBox!.x + tableRowBox!.width - chevronBox!.x - chevronBox!.width)).toBeLessThanOrEqual(1);
        const titleCell = tableRow.getByRole('cell').first();
        await page.mouse.move(0, 0);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        const tableText = await tableRow.evaluate((element) => {
          const style = (selector: string) => getComputedStyle(element.querySelector(selector)!);
          const icon = element.querySelector('[class*="tableTitle"] > svg')!.getBoundingClientRect();
          const name = element.querySelector('[class*="tableName"]')!.getBoundingClientRect();
          return {
            name: [style('[class*="tableName"]').fontSize, style('[class*="tableName"]').fontWeight, style('[class*="tableName"]').color],
            type: style('[class*="tableType"]').color,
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
        expect([tableText.type, tableText.organization]).toEqual([tokens.secondary, tokens.secondary]);
        expect(tableText.iconSize).toBeCloseTo(16, 0);
        expect(Math.abs(tableText.iconGap - 8)).toBeLessThanOrEqual(0.5);
        await expect(titleCell).toBeVisible();
        await row.click();
        await expect(tableRow.locator('[class*="moreSkills"]')).toHaveText('+5');
        await expect(tableRow.locator('[class*="moreSkills"]')).toHaveAttribute('aria-label', '기술·주제 5개 더');
        await row.click();
        await expect(tableRow.locator('[class*="moreSkills"]')).toHaveCount(0);
        await expect(tableRow.getByRole('cell').nth(1).locator('[class*="skills"] > [class*="chip"]')).toHaveCount(6);
      }
    }
  }
  await page.goto('/teaching?search=기록');
  const eventPanel = page.locator('#teaching-details-workshop');
  await page.locator('main button[aria-controls="teaching-details-workshop"]').click();
  await eventPanel.getByRole('link', { name: '봄 행사' }).click();
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
});
