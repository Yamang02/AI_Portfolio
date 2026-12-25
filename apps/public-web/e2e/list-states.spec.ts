import { expect, test } from '@playwright/test';

test('정렬 메뉴 위치, 레일과 올림 상태', async ({ page }) => {
  await page.goto('/projects');
  const trigger = page.getByRole('button', { name: /^정렬:/ });
  await trigger.click();
  const menu = page.locator('[popover]:popover-open');
  const triggerBox = (await trigger.boundingBox())!;
  const menuBox = (await menu.boundingBox())!;
  expect(Math.abs(menuBox.y - triggerBox.y - triggerBox.height - 8)).toBeLessThanOrEqual(1);
  expect(Math.abs(menuBox.x - Math.max(0, triggerBox.x + triggerBox.width - menuBox.width))).toBeLessThanOrEqual(1);
  expect(menuBox.x).toBeGreaterThanOrEqual(0);
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  const active = menu.locator('[aria-current]');
  const other = menu.getByRole('button').filter({ hasNot: page.locator('[aria-current]') }).last();
  const states = await Promise.all([active, other].map((item) => item.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const rail = getComputedStyle(element, '::before');
    return { x: range.getBoundingClientRect().left, width: rail.width, height: rail.height, color: rail.backgroundColor,
      green: getComputedStyle(element).getPropertyValue('--ds-color-action-primary-default').trim() };
  })));
  expect(Math.abs(states[0]!.x - states[1]!.x)).toBeLessThanOrEqual(1);
  expect(states[0]!.width).toBe('2px');
  expect(states[0]!.height).toBe('20px');
  expect(states[0]!.color).toBe(await active.evaluate((element) => getComputedStyle(element).color));
  const before = await other.evaluate((element) => getComputedStyle(element).color);
  await other.hover();
  expect(await other.evaluate((element) => getComputedStyle(element).color)).not.toBe(before);
  await page.keyboard.press('Escape');
  await expect(menu).not.toBeVisible();
});

test('분류 선택 항목의 레일과 올림 상태', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const group = page.getByRole('group', { name: '연재' }).filter({ visible: true });
  const items = group.locator('button[aria-pressed]');
  await items.first().click();
  const active = group.locator('button[aria-pressed="true"]');
  const other = group.locator('button[aria-pressed="false"]').first();
  await expect(active).toBeVisible();
  const positions = await Promise.all([active, other].map((item) => item.locator('span').evaluate((element) => element.getBoundingClientRect().left)));
  expect(Math.abs(positions[0]! - positions[1]!)).toBeLessThanOrEqual(1);
  expect(await active.evaluate((element) => getComputedStyle(element, '::before').width)).toBe('2px');
  expect(await active.evaluate((element) => getComputedStyle(element, '::before').backgroundColor))
    .toBe(await active.evaluate((element) => getComputedStyle(element).color));
  const before = await other.evaluate((element) => getComputedStyle(element).color);
  await other.hover();
  expect(await other.evaluate((element) => getComputedStyle(element).color)).not.toBe(before);
});

test('포인터에 따른 선택지 높이와 패널 글자 및 아이콘 단계', async ({ page }, testInfo) => {
  const rowHeight = testInfo.project.name === 'wide' ? '32px' : '44px';
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const panel = testInfo.project.name === 'wide'
    ? page.getByRole('complementary', { name: '분류 패널' }) : page.getByRole('dialog', { name: '분류' });
  const title = panel.getByText('분류', { exact: true });
  await expect(title).toHaveCSS('font-size', '16px');
  await expect(title).toHaveCSS('font-weight', '700');
  expect(await title.evaluate((element) => getComputedStyle(element).fontFamily)).toContain('Pretendard');
  const group = panel.getByRole('group', { name: '연재' });
  const legend = group.locator('legend');
  await expect(legend).toHaveCSS('font-size', '14px');
  await expect(legend).toHaveCSS('font-weight', '600');
  await expect(group.locator('button[aria-pressed]').first()).toHaveCSS('min-height', rowHeight);
  const checkbox = panel.getByRole('group', { name: '글 유형' }).locator('label').first();
  await expect(checkbox).toHaveCSS('min-height', rowHeight);
  const icon = panel.getByRole('button', { name: testInfo.project.name === 'wide' ? '분류' : '분류 닫기' });
  await expect(icon).toHaveCSS('width', '44px');
  await expect(icon.locator('svg')).toHaveCSS('width', '18px');
  await expect(icon.locator('svg')).toHaveCSS('height', '18px');
  const normal = await icon.evaluate((element) => ({ color: getComputedStyle(element).color, background: getComputedStyle(element).backgroundColor }));
  await icon.hover();
  const hover = await icon.evaluate((element) => ({ color: getComputedStyle(element).color, background: getComputedStyle(element).backgroundColor }));
  expect(hover.color).not.toBe(normal.color);
  expect(hover.background).toBe(normal.background);
  await page.mouse.down();
  const pressed = await icon.evaluate((element) => ({ color: getComputedStyle(element).color, background: getComputedStyle(element).backgroundColor }));
  expect(pressed.color).not.toBe(hover.color);
  expect(pressed.background).toBe(normal.background);
  await page.mouse.move(0, 0);
  await page.mouse.up();
  if (testInfo.project.name === 'narrow') await panel.getByRole('button', { name: '분류 닫기' }).click();
  await page.getByRole('button', { name: '필터', exact: true }).click();
  const filterGroup = page.getByRole('group', { name: '발행 연도' }).filter({ visible: true });
  await expect(filterGroup.locator('label').first()).toHaveCSS('min-height', rowHeight);
  if (testInfo.project.name === 'narrow') {
    const filterTitle = page.getByRole('dialog', { name: '필터' }).getByText('필터', { exact: true });
    await expect(filterTitle).toHaveCSS('font-weight', '700');
    await expect(filterTitle).toHaveCSS('font-size', '16px');
    await page.keyboard.press('Escape');
  }
  await page.getByRole('button', { name: /^정렬:/ }).click();
  await expect(page.locator('[popover]:popover-open button').first()).toHaveCSS('min-height', rowHeight);
  await page.goto('/projects/archive');
  // Toc rail only at 1360+; wide (1280) and narrow both use the sheet.
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.getByRole('button', { name: '목차 열기' }).click();
  await expect(page.getByRole('navigation', { name: '목차 항목' }).filter({ visible: true }).getByRole('link').first())
    .toHaveCSS('min-height', rowHeight);
});
