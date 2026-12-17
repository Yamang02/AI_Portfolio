import { expect, test, type Locator } from '@playwright/test';

async function geometry(group: Locator) {
  return group.evaluate((element) => {
    const legend = element.querySelector('legend > span')!;
    const first = element.querySelector('label, div > button')!;
    const text = first.querySelector('span') ?? first;
    const range = (node: Element) => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect(); };
    return { x: legend.getBoundingClientRect().left, itemX: first.getBoundingClientRect().left,
      gap: range(text).top - range(legend).bottom, last: range((element.querySelector('label:last-child span, div > button:last-child span') ?? text)).bottom,
      titleTop: range(legend).top, titleSize: getComputedStyle(legend).fontSize, optionSize: getComputedStyle(first).fontSize };
  });
}

test('분류와 필터의 선택지 정렬 및 묶음별 지우기 버튼 제거', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const panel = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '분류' }) : page.getByRole('complementary', { name: '분류 패널' });
  const series = panel.getByRole('group', { name: '연재' });
  const types = panel.getByRole('group', { name: '글 유형' });
  const a = await geometry(series);
  const b = await geometry(types);
  const panelHeaderX = await panel.locator('strong').first().evaluate((node) => node.getBoundingClientRect().left);
  const panelHeaderBottom = await panel.locator('strong').first().evaluate((node) => {
    const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect().bottom;
  });
  expect(Math.abs(a.x - panelHeaderX)).toBeLessThanOrEqual(1);
  expect(Math.abs(a.titleTop - panelHeaderBottom - 24)).toBeLessThanOrEqual(2);
  expect(Math.abs(a.x - a.itemX)).toBeLessThanOrEqual(1);
  expect(Math.abs(b.x - b.itemX)).toBeLessThanOrEqual(1);
  expect(Math.abs(a.gap - 12)).toBeLessThanOrEqual(2);
  expect(Math.abs(b.gap - 12)).toBeLessThanOrEqual(2);
  expect(Math.abs(b.titleTop - a.last - 40)).toBeLessThanOrEqual(2);
  expect(a.titleSize).toBe(a.optionSize);
  expect(b.titleSize).toBe(b.optionSize);
  await expect(series.getByRole('button', { name: '전체' })).toBeVisible();
  await expect(types.getByRole('button', { name: '전체' })).toHaveCount(0);
  const counts = await panel.locator('fieldset label b, fieldset button[aria-pressed] b').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().right));
  expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  await types.locator('input').first().check();
  await expect(types.getByRole('button', { name: '글 유형 선택 지우기' })).toHaveCount(0);
  await expect(panel.getByRole('button', { name: /선택 지우기$/ })).toHaveCount(0);
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류 닫기' }).click();
  await page.getByRole('button', { name: '조건 모두 해제' }).click();
  await expect(page).not.toHaveURL(/type=/);
  await page.getByRole('button', { name: '필터', exact: true }).click();
  const filters = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '필터' }) : page.locator('[id]').filter({ has: page.getByRole('group', { name: '발행 연도' }) }).last();
  const year = filters.getByRole('group', { name: '발행 연도' });
  const c = await geometry(year);
  expect(Math.abs(c.x - c.itemX)).toBeLessThanOrEqual(1);
  expect(Math.abs(c.gap - 12)).toBeLessThanOrEqual(2);
  const groups = filters.locator('fieldset');
  for (let index = 0; index < await groups.count(); index++) {
    const item = await geometry(groups.nth(index));
    expect(Math.abs(item.x - item.itemX)).toBeLessThanOrEqual(1);
    expect(Math.abs(item.gap - 12)).toBeLessThanOrEqual(2);
    expect(item.titleSize).toBe(item.optionSize);
    if (testInfo.project.name === 'narrow' && index > 0) {
      const previous = await geometry(groups.nth(index - 1));
      expect(Math.abs(item.titleTop - previous.last - 48)).toBeLessThanOrEqual(2);
    }
  }
  if (testInfo.project.name === 'narrow') {
    const headerX = await filters.locator('strong').first().evaluate((node) => node.getBoundingClientRect().left);
    const headerBottom = await filters.locator('strong').first().evaluate((node) => {
      const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect().bottom;
    });
    expect(Math.abs(c.x - headerX)).toBeLessThanOrEqual(1);
    expect(Math.abs(c.titleTop - headerBottom - 24)).toBeLessThanOrEqual(2);
  }
  await expect(year.getByRole('button', { name: '전체' })).toHaveCount(0);
  await year.locator('input').first().check();
  await expect(year.getByRole('button', { name: '발행 연도 선택 지우기' })).toHaveCount(0);
  await expect(filters.getByRole('button', { name: /선택 지우기$/ })).toHaveCount(0);
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '필터 닫기' }).click();
  await page.getByRole('button', { name: '조건 모두 해제' }).click();
  await expect(page).not.toHaveURL(/year=/);
  if (testInfo.project.name === 'wide') {
    const searchX = await page.getByRole('searchbox', { name: '검색' }).locator('..').evaluate((node) => node.getBoundingClientRect().left);
    expect(Math.abs(c.x - searchX)).toBeLessThanOrEqual(1);
    const first = await groups.nth(0).boundingBox();
    const second = await groups.nth(1).boundingBox();
    expect(Math.abs(second!.x - first!.x - first!.width - 48)).toBeLessThanOrEqual(1);
  }
  await page.getByRole('button', { name: /^정렬:/ }).click();
  const sortSize = await page.locator('[popover]:popover-open button').first().evaluate((node) => getComputedStyle(node).fontSize);
  expect(sortSize).toBe('14px');
});
