import { expect, test } from '@playwright/test';

test('project card and filter group presentation follows the viewport', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';
  await page.goto('/projects');
  await page.evaluate(() => document.fonts.ready);
  const filterButton = page.getByRole('button', { name: '필터', exact: true });
  await filterButton.click();

  if (narrow) {
    const dialog = page.getByRole('dialog', { name: '필터' });
    const groups = dialog.locator('fieldset');
    const count = await groups.count();
    expect(count).toBeGreaterThan(1);
    expect(await groups.first().evaluate((element) => getComputedStyle(element, '::before').content)).toBe('none');
    for (let index = 1; index < count; index += 1) {
      const group = groups.nth(index);
      const previous = groups.nth(index - 1);
      const geometry = await group.evaluate((element) => {
        const style = getComputedStyle(element, '::before');
        const rect = element.getBoundingClientRect();
        const legendText = element.querySelector('legend span')!;
        const range = document.createRange();
        range.selectNodeContents(legendText);
        return { content: style.content, width: Number.parseFloat(style.width), height: Number.parseFloat(style.height),
          left: Number.parseFloat(style.left), top: Number.parseFloat(style.top),
          legendHeight: element.querySelector('legend')!.getBoundingClientRect().height,
          legendTextTop: range.getBoundingClientRect().top,
          rect: { x: rect.x, y: rect.y, width: rect.width } };
      });
      const previousLastTextBottom = await previous.evaluate((element) => {
        const lastText = element.querySelector('[class*="options"] label:last-child span')!;
        const range = document.createRange();
        range.selectNodeContents(lastText);
        return range.getBoundingClientRect().bottom;
      });
      expect(geometry.content).not.toBe('none');
      expect(geometry.height).toBe(1);
      expect(Math.abs(geometry.width - geometry.rect.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(geometry.left)).toBeLessThanOrEqual(1);
      const lineY = geometry.rect.y + geometry.legendHeight + geometry.top;
      expect(Math.abs(lineY - previousLastTextBottom - 24)).toBeLessThanOrEqual(2);
      expect(Math.abs(geometry.legendTextTop - (lineY + geometry.height) - 24)).toBeLessThanOrEqual(2);
    }
    await page.getByRole('button', { name: '필터 닫기' }).click();
  } else {
    const area = page.locator(`[id="${await filterButton.getAttribute('aria-controls')}"]`);
    const groups = area.locator('fieldset');
    const count = await groups.count();
    expect(count).toBeGreaterThan(1);
    expect(await groups.first().evaluate((element) => getComputedStyle(element, '::before').content)).toBe('none');
    const heights = await groups.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
    const tallest = Math.max(...heights);
    for (let index = 1; index < count; index += 1) {
      const group = groups.nth(index);
      const geometry = await group.evaluate((element) => {
        const style = getComputedStyle(element, '::before');
        const rect = element.getBoundingClientRect();
        return { content: style.content, width: Number.parseFloat(style.width), height: Number.parseFloat(style.height),
          left: Number.parseFloat(style.left), top: Number.parseFloat(style.top),
          legendHeight: element.querySelector('legend')!.getBoundingClientRect().height,
          rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height } };
      });
      const previousRect = await groups.nth(index - 1).boundingBox();
      expect(geometry.content).not.toBe('none');
      expect(Math.abs(geometry.height - (tallest - 16))).toBeLessThanOrEqual(1);
      expect(Math.abs(geometry.rect.y + geometry.legendHeight + geometry.top - (geometry.rect.y + 8))).toBeLessThanOrEqual(1);
      const lineX = geometry.rect.x + geometry.left;
      expect(Math.abs(lineX - previousRect!.x - previousRect!.width - 24)).toBeLessThanOrEqual(2);
      expect(Math.abs(geometry.rect.x - lineX - geometry.width - 23)).toBeLessThanOrEqual(2);
    }
  }

  const firstCard = page.locator('main article').first();
  await expect(firstCard.getByRole('link')).toHaveAccessibleName(/기록 아카이브/);
  const placeholderCard = page.locator('main article').nth(1);
  const badge = placeholderCard.getByRole('img', { name: /^(팀|개인)$/ });
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute('data-placeholder', '');
  await expect(firstCard.getByRole('img')).toHaveCount(1);
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    const colors = await badge.evaluate((element) => {
      const sample = document.createElement('span');
      sample.style.color = 'var(--ds-color-text-primary)';
      document.body.append(sample);
      const primary = getComputedStyle(sample).color;
      sample.remove();
      return {
      background: getComputedStyle(element).backgroundColor,
      icon: getComputedStyle(element.querySelector('svg')!).color,
      borderWidth: getComputedStyle(element).borderTopWidth,
      primary,
    };
    });
    expect(colors).toEqual({ background: 'rgba(0, 0, 0, 0)', icon: colors.primary, borderWidth: '0px', primary: colors.primary });
    await badge.evaluate((element) => element.removeAttribute('data-placeholder'));
    await expect(badge).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.64)');
    await expect(badge.locator('svg')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await badge.evaluate((element) => element.setAttribute('data-placeholder', ''));
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.getByRole('list', { name: '참여 형태 범례' }).locator('li')).toHaveText(['팀', '개인']);
  const badgeGeometry = await badge.evaluate((element) => {
    const badgeRect = element.getBoundingClientRect();
    const thumbnailRect = element.parentElement!.getBoundingClientRect();
    return { width: badgeRect.width, height: badgeRect.height, left: badgeRect.left - thumbnailRect.left,
      bottom: thumbnailRect.bottom - badgeRect.bottom, iconCount: element.querySelectorAll('svg').length };
  });
  expect(badgeGeometry).toMatchObject({ width: 24, height: 24, iconCount: 1 });
  expect(Math.abs(badgeGeometry.left - 8)).toBeLessThanOrEqual(1);
  expect(Math.abs(badgeGeometry.bottom - 8)).toBeLessThanOrEqual(1);
  await expect(firstCard.locator('[class*="meta"] svg')).toHaveCount(0);
  await expect(firstCard.locator('[class*="participationBadge"]')).toHaveCount(1);

  const title = firstCard.locator('h2');
  if (narrow) {
    await page.addStyleTag({ content: 'main article:first-child { width: 50px; }' });
    const layout = await title.evaluate((element) => {
      const titleRect = element.getBoundingClientRect();
      const periodRect = element.parentElement!.querySelector('[class*="period"]')!.getBoundingClientRect();
      const style = getComputedStyle(element);
      return { titleY: titleRect.y, titleHeight: titleRect.height, periodY: periodRect.y,
        whiteSpace: style.whiteSpace, overflow: style.textOverflow };
    });
    expect(layout.periodY).toBeLessThan(layout.titleY);
    expect(layout.titleHeight).toBeGreaterThan(31.5);
    expect(layout.whiteSpace).not.toBe('nowrap');
    expect(layout.overflow).not.toBe('ellipsis');
  } else {
    const overflowLink = page.locator('main article').first().locator('a');
    await page.addStyleTag({ content: 'main article:first-child { width: 180px; }' });
    const titleText = title.locator('span');
    await expect(title).toHaveAttribute('data-overflow', 'true');
    const row = await title.evaluate((element) => {
      const titleRect = element.getBoundingClientRect();
      const periodRect = element.parentElement!.querySelector('[class*="period"]')!.getBoundingClientRect();
      const style = getComputedStyle(element);
      const period = element.parentElement!.querySelector('[class*="period"]')!;
      const colorProbe = document.createElement('span');
      colorProbe.style.color = 'var(--ds-color-text-secondary)';
      document.body.append(colorProbe);
      const secondaryColor = getComputedStyle(colorProbe).color;
      colorProbe.remove();
      return { titleTop: titleRect.y, titleBottom: titleRect.bottom, titleHeight: titleRect.height,
        titleRight: titleRect.right, periodTop: periodRect.y, periodBottom: periodRect.bottom,
        periodLeft: periodRect.left, periodRight: periodRect.right,
        rowRight: element.parentElement!.getBoundingClientRect().right, whiteSpace: style.whiteSpace,
        overflow: style.textOverflow, periodSize: getComputedStyle(period).fontSize,
        periodNumeric: getComputedStyle(period).fontVariantNumeric,
        periodFamily: getComputedStyle(period).fontFamily,
        periodColor: getComputedStyle(period).color, secondaryColor };
    });
    expect(row.titleTop).toBeLessThan(row.periodBottom);
    expect(row.periodTop).toBeLessThan(row.titleBottom);
    expect(row.periodLeft - row.titleRight).toBeGreaterThanOrEqual(12);
    expect(Math.abs(row.periodRight - row.rowRight)).toBeLessThanOrEqual(1);
    expect(row.titleHeight).toBe(31.5);
    expect(row.whiteSpace).toBe('nowrap');
    expect(row.overflow).toBe('ellipsis');
    expect(row.periodSize).toBe('14px');
    expect(row.periodNumeric).toBe('tabular-nums');
    expect(row.periodFamily).toContain('Pretendard');
    expect(row.periodColor).toBe(row.secondaryColor);
    const initialX = (await titleText.boundingBox())!.x;
    await overflowLink.hover();
    await page.waitForTimeout(600);
    expect((await titleText.boundingBox())!.x).toBeLessThan(initialX - 4);
    await page.locator('h1').hover();
    await page.waitForTimeout(100);
    expect(Math.abs((await titleText.boundingBox())!.x - initialX)).toBeLessThanOrEqual(1);

    const shortTitle = page.locator('main article').nth(1).locator('h2');
    await expect(shortTitle).not.toHaveAttribute('data-overflow', 'true');
    const shortTitleText = shortTitle.locator('span');
    const shortInitialX = (await shortTitleText.boundingBox())!.x;
    await page.locator('main article').nth(1).locator('a').hover();
    await page.waitForTimeout(600);
    expect(Math.abs((await shortTitleText.boundingBox())!.x - shortInitialX)).toBeLessThanOrEqual(1);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reducedInitialX = (await titleText.boundingBox())!.x;
    await overflowLink.hover();
    await page.waitForTimeout(600);
    expect(Math.abs((await titleText.boundingBox())!.x - reducedInitialX)).toBeLessThanOrEqual(1);
    expect(await titleText.evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
  }
});
