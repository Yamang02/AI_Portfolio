import { expect, test } from '@playwright/test';

test('writing rows share the teaching type sizes and place publication dates at the lower right', async ({ page }, testInfo) => {
  await page.goto('/writing');
  const first = page.locator('main article').first();
  const caption = first.locator('[class*="caption"]').first();
  const title = first.getByRole('heading').first();
  const footer = first.locator('[class*="writingFooter"]');
  const summary = footer.locator('[class*="writingSummary"]');
  const date = footer.locator('time');
  const thumbnail = first.locator('[class*="thumbnail"]').first();
  const [captionBox, titleBox, summaryBox, dateBox, footerBox, thumbnailBox] = await Promise.all([
    caption.boundingBox(), title.boundingBox(), summary.boundingBox(), date.boundingBox(), footer.boundingBox(), thumbnail.boundingBox(),
  ]);
  expect(captionBox!.y).toBeLessThan(titleBox!.y);
  expect(Math.abs(thumbnailBox!.y - captionBox!.y)).toBeLessThanOrEqual(1);
  expect(summaryBox!.height).toBeLessThanOrEqual(40);
  expect(Math.abs(dateBox!.x + dateBox!.width - footerBox!.x - footerBox!.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(dateBox!.y + dateBox!.height - summaryBox!.y - summaryBox!.height)).toBeLessThanOrEqual(2);
  expect(await title.getAttribute('title')).toBe(await title.getAttribute('aria-label'));
  expect(await caption.evaluate((element) => getComputedStyle(element).fontSize)).toBe('12px');
  expect(await title.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('24px');
  expect(await summary.evaluate((element) => getComputedStyle(element).lineHeight)).toBe('20px');
  if (testInfo.project.name === 'narrow') {
    expect(thumbnailBox!.width).toBeCloseTo(100, 0);
    expect(thumbnailBox!.height).toBeCloseTo(56, 0);
  }
  await page.goto('/writing?series=notes');
  const memo = page.locator('main article').filter({ hasText: '제목 없이 남기는 짧은 기록입니다.' }).first();
  await expect(memo.getByRole('heading')).toHaveCount(0);
  const memoBody = memo.locator('p[class*="untitled"]');
  const memoDate = memo.locator('time');
  await expect(memoBody).toBeVisible();
  const [memoBodyBox, memoDateBox] = await Promise.all([memoBody.boundingBox(), memoDate.boundingBox()]);
  expect(memoBodyBox!.height).toBeLessThanOrEqual(60);
  expect(Math.abs(memoBodyBox!.y + memoBodyBox!.height - memoDateBox!.y - memoDateBox!.height)).toBeLessThanOrEqual(2);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('teaching rows reveal metadata in both views and preserve view query state', async ({ page }, testInfo) => {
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
    await expect(table.getByRole('columnheader')).toHaveText(['과정', '분야', '기관', '역할', '']);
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
  const caption = workshopRow.locator('[class*="caption"]').first();
  const title = workshopRow.getByRole('heading');
  const skills = workshopRow.locator('[class*="skills"]');
  const organization = workshopRow.locator('[class*="organizationMeta"]:visible');
  const [captionBox, titleBox, skillsBox, organizationBox, thumbBox] = await Promise.all([
    caption.boundingBox(), title.boundingBox(), skills.boundingBox(), organization.boundingBox(),
    workshopRow.locator('[class*="thumbnail"]').first().boundingBox(),
  ]);
  expect(Math.abs(captionBox!.y - thumbBox!.y)).toBeLessThanOrEqual(1);
  expect(captionBox!.y).toBeLessThan(titleBox!.y);
  expect(await title.evaluate((element) => getComputedStyle(element).marginTop)).toBe('6px');
  expect(titleBox!.y).toBeLessThan(skillsBox!.y);
  await expect(workshopRow.locator('[class*="skills"] > *')).toHaveCount(1);
  if (testInfo.project.name === 'wide') {
    expect(Math.abs(captionBox!.y + captionBox!.height / 2 - organizationBox!.y - organizationBox!.height / 2)).toBeLessThanOrEqual(2);
  } else {
    expect(organizationBox!.y).toBeGreaterThan(titleBox!.y);
    expect(organizationBox!.y).toBeLessThan(skillsBox!.y);
  }
  await expect(workshopRow).not.toContainText(/2024|\d+회|\d+시간/);
  const typeIcon = caption.locator('svg').first();
  const roleIcon = caption.locator('svg').nth(1);
  for (const icon of [typeIcon, roleIcon]) {
    const [iconBox, captionLine] = await Promise.all([icon.boundingBox(), caption.boundingBox()]);
    expect(Math.abs(iconBox!.y + iconBox!.height / 2 - captionLine!.y - captionLine!.height / 2)).toBeLessThanOrEqual(1);
  }
  for (const [pair, gap] of [[caption.locator('[class*="captionPair"]').first(), 4],
    [caption.locator('[class*="captionPair"]').nth(1), 4], [organization.locator('[class*="captionPair"]'), 4]] as const) {
    expect(await pair.evaluate((element) => getComputedStyle(element).gap)).toBe(`${gap}px`);
    const iconAndText = await pair.evaluate((element) => {
      const icon = element.querySelector('svg')!.getBoundingClientRect();
      const range = document.createRange();
      range.selectNode(element.querySelector('svg')!.nextSibling!);
      const text = range.getBoundingClientRect();
      return { iconRight: icon.right, iconCenterY: icon.top + icon.height / 2,
        textLeft: text.left, textCenterY: text.top + text.height / 2 };
    });
    expect(Math.abs(iconAndText.textCenterY - iconAndText.iconCenterY)).toBeLessThanOrEqual(1);
  }
  const chevronPositions = await Promise.all([rows.nth(0), rows.nth(1), rows.nth(2)].map(async (row) => {
    const [rowBox, chevronBox] = await Promise.all([
      row.boundingBox(), row.locator('svg[class*="chevron"]').boundingBox(),
    ]);
    return { x: chevronBox!.x, y: chevronBox!.y - rowBox!.y };
  }));
  expect(Math.max(...chevronPositions.map((box) => box.x)) - Math.min(...chevronPositions.map((box) => box.x))).toBeLessThanOrEqual(1);
  expect(Math.max(...chevronPositions.map((box) => box.y)) - Math.min(...chevronPositions.map((box) => box.y))).toBeLessThanOrEqual(1);
  const imageRow = page.locator('main button[aria-controls="teaching-details-teaching-many-sessions"]');
  await expect(imageRow.getByRole('img', { name: '열두 회차 워크숍 대표 이미지' })).toBeVisible();
  await expect(workshopRow.locator('[class*="thumbnail"] svg')).toBeVisible();
  if (testInfo.project.name === 'narrow') {
    expect(thumbBox!.width).toBeCloseTo(100, 0);
    expect(thumbBox!.height).toBeCloseTo(56, 0);
  } else {
    for (const row of [rows.nth(0), rows.nth(1), rows.nth(2), workshopRow]) {
      const [bundle, org, chevron, skillLine] = await Promise.all([
        row.locator('[class*="content"]').first().boundingBox(), row.locator('[class*="organizationMeta"]:visible').boundingBox(),
        row.locator('svg[class*="chevron"]').boundingBox(), row.locator('[class*="footer"]').boundingBox(),
      ]);
      expect(Math.abs(bundle!.x + bundle!.width - org!.x - org!.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(bundle!.x + bundle!.width - chevron!.x - chevron!.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(skillLine!.y + 12 - chevron!.y - chevron!.height / 2)).toBeLessThanOrEqual(1);
    }
  }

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
  await expect(panel.locator('dd').nth(4)).not.toContainText('설계');
  const detail = panel.getByRole('link', { name: '상세 보기' });
  const [detailBox, panelBox] = await Promise.all([detail.boundingBox(), panel.boundingBox()]);
  expect(Math.abs(panelBox!.x + panelBox!.width - detailBox!.x - detailBox!.width)).toBeLessThanOrEqual(1);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  if (testInfo.project.name === 'wide') {
    for (const view of ['list', 'table'] as const) {
      await page.goto(`/teaching?search=${encodeURIComponent('열두 회차')}${view === 'table' ? '&view=table' : ''}`);
      const row = page.locator('main button[aria-controls="teaching-details-teaching-many-sessions"]');
      await row.click();
      const openPanel = page.locator('#teaching-details-teaching-many-sessions');
      if (view === 'list') await expect(openPanel.getByRole('img')).toHaveCount(0);
      else await expect(openPanel.getByRole('img', { name: '열두 회차 워크숍 대표 이미지' })).toBeVisible();
      const detailLink = openPanel.getByRole('link', { name: '상세 보기' });
      const [linkBox, openPanelBox] = await Promise.all([detailLink.boundingBox(), openPanel.boundingBox()]);
      expect(Math.abs(openPanelBox!.x + openPanelBox!.width - linkBox!.x - linkBox!.width)).toBeLessThanOrEqual(1);
      if (view === 'table') {
        const yearGroups = page.locator('[role="rowgroup"]');
        const [headerBox, yearBox, rowBox] = await Promise.all([
          page.getByRole('row').first().boundingBox(),
          yearGroups.first().locator('h2').boundingBox(),
          yearGroups.first().locator('[role="row"] [role="cell"]').first().boundingBox(),
        ]);
        expect(yearBox!.y - (headerBox!.y + headerBox!.height)).toBeCloseTo(24, 0);
        expect(Math.abs(rowBox!.y - (yearBox!.y + yearBox!.height) - 12)).toBeLessThanOrEqual(1);
      }
    }
  }
  await page.goto('/teaching?search=기록');
  const eventPanel = page.locator('#teaching-details-workshop');
  await page.locator('main button[aria-controls="teaching-details-workshop"]').click();
  await eventPanel.getByRole('link', { name: '봄 행사' }).click();
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
});
