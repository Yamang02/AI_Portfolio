import { expect, test } from '@playwright/test';

test('필터를 열고 조건을 변경한다', async ({ page }, testInfo) => {
  await page.goto('/projects');
  const search = page.getByRole('searchbox', { name: '검색' });
  const before = await search.boundingBox();
  const button = page.locator('main button[aria-controls]');
  await button.click();
  if (testInfo.project.name === 'narrow') {
    await expect(page.getByRole('dialog', { name: '필터' }).getByRole('button', { name: '필터 닫기' })).toBeFocused();
  }
  const after = await search.boundingBox();
  expect(after).toEqual(before);
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  if (testInfo.project.name === 'wide') {
    const area = page.locator(`[id="${await button.getAttribute('aria-controls')}"]`);
    const box = await area.boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(before!.y + before!.height);
    expect(box!.width).toBeGreaterThan(before!.width);
  }
  await page.getByRole('checkbox', { name: '팀' }).check();
  await expect(page).toHaveURL(/participation=team/);
  await expect(page.locator('main strong').filter({ hasText: /건$/ }).first()).not.toHaveText('15건');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  if (testInfo.project.name === 'narrow') {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: '필터' })).not.toBeVisible();
  }
});

test('분류 패널을 접고 펼친다', async ({ page }, testInfo) => {
  await page.goto('/writing');
  if (testInfo.project.name === 'narrow') {
    await page.getByRole('button', { name: '분류' }).click();
    await expect(page.getByRole('dialog', { name: '분류' })).toBeVisible();
    await page.getByRole('button', { name: '분류 닫기' }).click();
  } else {
    await page.getByRole('button', { name: '분류' }).click();
    await page.getByRole('button', { name: '분류' }).click();
    await expect(page.getByRole('button', { name: '분류' })).toBeVisible();
    await page.goto('/projects/archive');
    await page.getByRole('button', { name: '목차 접기' }).click();
    await page.getByRole('button', { name: '목차 펼치기' }).click();
    await expect(page.getByRole('button', { name: '목차 접기' })).toBeVisible();
  }
});

test('긴 연도 선택지와 마지막 필터에 접근한다', async ({ page }, testInfo) => {
  await page.goto('/writing');
  await page.getByRole('button', { name: '필터', exact: true }).click();
  if (testInfo.project.name === 'narrow') {
    const dialog = page.getByRole('dialog', { name: '필터' });
    const header = dialog.getByRole('button', { name: '필터 닫기' });
    const before = await header.boundingBox();
    const box = await dialog.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    const last = dialog.getByRole('group', { name: '태그' }).getByLabel('개발', { exact: false });
    const scroll = await last.evaluate((element) => {
      let parent = element.parentElement;
      while (parent && parent.scrollHeight <= parent.clientHeight) parent = parent.parentElement;
      if (!parent) return null;
      parent.scrollTop = parent.scrollHeight;
      return { top: parent.scrollTop, height: parent.scrollHeight, client: parent.clientHeight };
    });
    expect(scroll).not.toBeNull();
    expect(scroll!.top).toBeGreaterThan(0);
    await expect(last).toBeInViewport();
    expect(await header.boundingBox()).toEqual(before);
    await last.check();
    await expect(page).toHaveURL(/tag=/);
  } else {
    const group = page.getByRole('group', { name: '발행 연도' });
    const first = await group.getByLabel('2024', { exact: false }).boundingBox();
    const next = await group.getByLabel('2023', { exact: false }).boundingBox();
    const later = await group.getByLabel('2019', { exact: false }).boundingBox();
    expect(next!.y).toBeGreaterThan(first!.y);
    expect(later!.x).toBeGreaterThan(first!.x);
    expect(later!.y).toBeLessThan(next!.y);
  }
});
