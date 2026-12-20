import { expect, test, type Locator } from '@playwright/test';
import { expectGap, measureInk, type InkBounds } from './support/ink';

test('view segment selection, keyboard outline and zero label gap follow the shared rule', async ({ page }, testInfo) => {
  if (testInfo.project.name !== 'wide') return;
  await page.goto('/teaching');
  const group = page.getByRole('radiogroup', { name: '보기' });
  const labels = group.locator('label');
  await expect(labels.first()).toHaveCSS('background-color', 'rgb(232, 241, 235)');
  const [first, second] = await Promise.all([labels.nth(0).boundingBox(), labels.nth(1).boundingBox()]);
  expect(Math.abs(second!.x - first!.x - first!.width)).toBeLessThanOrEqual(0.1);
  await labels.first().click();
  await expect(labels.first()).toHaveCSS('outline-style', 'none');
  await page.getByRole('button', { name: '필터', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(labels.first().locator('input')).toBeFocused();
  await expect(labels.first()).toHaveCSS('outline-style', 'solid');
  await expect(labels.first()).toHaveCSS('outline-width', '2px');
});

test('shared icon text steps use the requested visible gaps', async ({ page }, testInfo) => {
  if (testInfo.project.name !== 'wide') return;
  await installInk(page);
  // Caption-size icon text: the resume legend (the project list no longer has one).
  await page.goto('/resume');
  const captionItem = page.getByRole('list', { name: '아이콘 범례' }).locator('li').first();
  const captionIcon = await captionItem.locator('svg').evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  const captionText = await captionItem.locator('span').last().evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  expectGap(captionIcon, captionText, 4);

  await page.goto('/projects');
  const sortButton = page.getByRole('button', { name: /^정렬:/ });
  const bodySmIcon = await sortButton.locator('svg').evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  const bodySmText = await sortButton.locator('span').last().evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  expectGap(bodySmIcon, bodySmText, 6);

  await page.evaluate(() => {
    const pair = document.createElement('span');
    pair.dataset.bodyMdFixture = '';
    Object.assign(pair.style, { display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '16px', lineHeight: '24px' });
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    Object.assign(icon.style, { width: '16px', height: '16px', flex: 'none' });
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M2 8h12');
    icon.append(path);
    const label = document.createElement('span');
    label.textContent = '기간';
    pair.append(icon, label);
    document.body.append(pair);
  });
  const bodyMdPair = page.locator('[data-body-md-fixture]');
  const bodyMdIcon = await bodyMdPair.locator('svg').evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  const bodyMdText = await bodyMdPair.locator('span').evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  expectGap(bodyMdIcon, bodyMdText, 8);
});

test('underline tabs, selection rails and category divider use shared measurements', async ({ page }, testInfo) => {
  if (testInfo.project.name !== 'wide') return;
  await installInk(page);
  await page.goto('/resume');
  const shellLabel = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '이력' }).locator('span');
  await expectTabGap(shellLabel);
  await expect(shellLabel.locator('..')).toHaveCSS('font-weight', '600');
  const resumeTab = page.getByRole('navigation', { name: '이력 페이지' }).getByRole('link', { name: '활동 이력' });
  await expectTabGap(resumeTab);
  await expect(resumeTab).toHaveCSS('font-weight', '600');

  await page.goto('/writing?page=2');
  const currentPage = page.locator('[class*="widePages"] [aria-current="page"] [class*="pageNumber"]');
  if (await currentPage.count()) {
    await expectTabGap(currentPage);
    await expect(currentPage.locator('..')).toHaveCSS('font-weight', '600');
  }
  const category = page.getByRole('complementary', { name: '분류 패널' });
  expect((await category.boundingBox())?.width).toBe(240);
  const count = await category.locator('[class*="count"]').first().evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  const border = await category.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { left: rect.right - 1, right: rect.right, top: rect.top, bottom: rect.bottom };
  });
  expectGap(count, border, 24);
  const contentLeft = await category.locator('..').locator('[class*="main"]').evaluate((element) => element.getBoundingClientRect().left);
  expect(Math.abs(contentLeft - border.right - 24)).toBeLessThanOrEqual(1);
  const headerIcon = await category.locator('[class*="panelBar"] button svg').evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  const lastCount = await category.locator('[class*="count"]').first().evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  expect(Math.abs(headerIcon.right - lastCount.right)).toBeLessThanOrEqual(1);

  const single = page.getByRole('group', { name: '연재' }).getByRole('button', { name: '전체' });
  const rail = await single.evaluate((element) => {
    const style = getComputedStyle(element);
    const before = getComputedStyle(element, '::before');
    return { width: before.width, color: before.backgroundColor, weight: style.fontWeight };
  });
  expect(rail).toEqual({ width: '2px', color: 'rgb(56, 104, 75)', weight: '600' });
});

async function expectTabGap(locator: Locator) {
  const ink = await locator.evaluate((element) => (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element));
  const line = await locator.evaluate((element): InkBounds => {
    const style = getComputedStyle(element, '::after');
    const rect = element.getBoundingClientRect();
    const height = Number.parseFloat(style.borderBottomWidth);
    const top = rect.bottom - Number.parseFloat(style.bottom) - height;
    return { top, bottom: top + height, left: rect.left, right: rect.right };
  });
  expect(Math.abs(line.top - ink.bottom - 4)).toBeLessThanOrEqual(1);
  expect(line.bottom - line.top).toBe(2);
}

async function installInk(page: import('@playwright/test').Page) {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });
}
