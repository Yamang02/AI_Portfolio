import { expect, test } from '@playwright/test';

test('search control keeps its geometry and clears search from the field or Escape', async ({ page }) => {
  await page.goto('/projects');
  const input = page.getByRole('searchbox', { name: '검색' });
  const field = input.locator('..');
  const icon = field.locator(':scope > svg');
  const heading = page.locator('main h1').first();
  const initial = await Promise.all([field.boundingBox(), input.boundingBox(), icon.boundingBox(), heading.boundingBox()]);
  expect(initial[0]!.height).toBe(44);
  expect(initial[1]!.height).toBe(44);
  expect(Math.abs(initial[2]!.x + initial[2]!.width + 8 - initial[1]!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(initial[2]!.y + initial[2]!.height / 2 - (initial[0]!.y + initial[0]!.height / 2))).toBeLessThanOrEqual(1);
  expect(await icon.getAttribute('aria-hidden')).toBe('true');
  await input.click();
  await expect(field).toHaveCSS('box-shadow', /0px -2px 0px/);
  await expect(input).toHaveCSS('outline-style', 'none');
  const focused = await Promise.all([field.boundingBox(), input.boundingBox()]);
  expect(focused).toEqual(initial.slice(0, 2));
  await input.fill('기록');
  await expect(page).toHaveURL(/search=%EA%B8%B0%EB%A1%9D/);
  const clear = page.getByRole('button', { name: '검색어 지우기' });
  await expect(clear).toHaveAttribute('title', '검색어 지우기');
  expect((await clear.boundingBox())!.width).toBeGreaterThanOrEqual(44);
  expect((await clear.boundingBox())!.height).toBe(44);
  expect(Math.abs((await clear.locator('svg').boundingBox())!.x + (await clear.locator('svg').boundingBox())!.width -
    (await field.boundingBox())!.x - (await field.boundingBox())!.width)).toBeLessThanOrEqual(1);
  await clear.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(input).toBeFocused();
  await expect(field).toHaveCSS('box-shadow', /0px -2px 0px/);
  await input.press('Escape');
  await expect(page).toHaveURL('/projects');
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await input.fill('기록');
  await clear.click();
  await expect(page).toHaveURL('/projects');
  await expect(input).toBeFocused();
  await input.fill('다시 검색');
  await input.press('Escape');
  await expect(page).toHaveURL('/projects');
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
});

test('filter retains its attention dot while category buttons do not show one', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('button', { name: '필터', exact: true })).toHaveAttribute('title', '필터');
  await expect(page.locator('main button[title="필터"] [class*="conditionDot"]')).toHaveCount(0);
  const initialFilter = page.getByRole('button', { name: '필터', exact: true });
  const initialFilterGeometry = await initialFilter.evaluate((button) => {
    const icon = button.querySelector('svg')!.getBoundingClientRect();
    const label = button.querySelector(':scope > span:last-child')!.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    return { width: box.width, height: box.height, iconX: icon.x, iconY: icon.y, labelX: label.x, labelY: label.y };
  });
  await page.goto('/projects?participation=team');
  const filter = page.getByRole('button', { name: '필터, 1개 적용' });
  const filterDot = filter.locator('[class*="conditionDot"]');
  await expect(filterDot).toHaveCount(1);
  const filterDotStyle = await filterDot.evaluate((dot) => ({
    width: getComputedStyle(dot).width,
    height: getComputedStyle(dot).height,
    color: getComputedStyle(dot).backgroundColor,
    token: (() => {
      const probe = document.createElement('span');
      probe.style.backgroundColor = 'var(--ds-color-attention)';
      document.body.append(probe);
      const value = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return value;
    })(),
  }));
  expect(filterDotStyle.width).toBe('7px');
  expect(filterDotStyle.height).toBe('7px');
  expect(filterDotStyle.color).toBe(filterDotStyle.token);
  expect(await filterDot.evaluate((dot) => getComputedStyle(dot).boxShadow)).toBe('rgb(255, 255, 255) 0px 0px 0px 2px');
  const selectedFilterGeometry = await filter.evaluate((button) => {
    const icon = button.querySelector('svg')!.getBoundingClientRect();
    const label = button.querySelector(':scope > span:last-child')!.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    return { width: box.width, height: box.height, iconX: icon.x, iconY: icon.y, labelX: label.x, labelY: label.y };
  });
  expect(selectedFilterGeometry).toEqual(initialFilterGeometry);
  await expect(filter).not.toContainText('1');
  await filter.click();
  await page.getByRole('checkbox', { name: '팀' }).uncheck();
  await expect(page.getByRole('button', { name: '필터', exact: true })).toHaveAttribute('title', '필터');
  await expect(page.locator('main button[title="필터"] [class*="conditionDot"]')).toHaveCount(0);

  await page.goto('/teaching');
  await expect(page.getByRole('button', { name: '분류', exact: true })).toHaveAttribute('title', '분류');
  const initialCategory = page.getByRole('button', { name: '분류', exact: true });
  const initialCategoryGeometry = await initialCategory.evaluate((button) => {
    const icon = button.querySelector('svg')!.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    return { width: box.width, height: box.height, iconX: icon.x, iconY: icon.y };
  });
  await page.goto('/teaching?type=course');
  const category = page.getByRole('button', { name: '분류', exact: true });
  await expect(category.locator('[class*="conditionDot"]')).toHaveCount(0);
  await expect(category).not.toContainText('1');
  const categoryBounds = await category.boundingBox();
  expect(categoryBounds?.width).toBeGreaterThanOrEqual(44);
  expect(categoryBounds?.height).toBeGreaterThanOrEqual(44);
  const selectedCategoryGeometry = await category.evaluate((button) => {
    const icon = button.querySelector('svg')!.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    return { width: box.width, height: box.height, iconX: icon.x, iconY: icon.y };
  });
  expect(selectedCategoryGeometry).toEqual(initialCategoryGeometry);
  await page.goto('/writing?series=building');
  await expect(page.getByRole('button', { name: '분류', exact: true }).locator('[class*="conditionDot"]')).toHaveCount(0);
});

