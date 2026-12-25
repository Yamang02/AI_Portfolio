import { expect, test } from '@playwright/test';

async function expectRailMarker(option: import('@playwright/test').Locator) {
  const marker = await option.evaluate((element) => getComputedStyle(element, '::before').height);
  expect(marker).toBe('20px');
}

test('P05: icon slot sizes and selected rail markers render at their owned values', async ({ page }, testInfo) => {
  await page.goto('/writing?series=building');
  const reset = page.getByRole('button', { name: '조건 모두 해제' });
  const icon = reset.locator('svg');
  const iconBox = await icon.boundingBox();
  expect(iconBox?.width).toBe(16);
  expect(iconBox?.height).toBe(16);
  expect((await reset.boundingBox())?.width).toBe(44);

  const sort = page.getByRole('button', { name: /^정렬:/ });
  const filter = page.getByRole('button', { name: /^필터/ });
  for (const button of [sort, filter]) {
    const box = await button.locator('svg').boundingBox();
    expect(box?.width).toBe(16);
    expect(box?.height).toBe(16);
  }

  if (testInfo.project.name === 'wide') {
    const category = page.getByRole('complementary', { name: '분류 패널' });
    const activeCategory = category.locator('[aria-current], [aria-pressed="true"]').first();
    await expectRailMarker(activeCategory);
  }

  await page.goto('/writing');
  await page.getByRole('button', { name: /^정렬:/ }).click();
  const sortPopover = page.locator('[popover]:popover-open');
  await expectRailMarker(sortPopover.locator('[aria-current]').first());

  await page.goto('/projects/archive');
  if (testInfo.project.name === 'wide') {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects/archive');
    const toc = page.getByRole('complementary', { name: '목차' });
    await expectRailMarker(toc.locator('[aria-current]').first());
  } else {
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.getByRole('button', { name: '목차 열기' }).click();
    const toc = page.getByRole('dialog', { name: '목차' });
    await expectRailMarker(toc.getByRole('navigation', { name: '목차 항목' }).locator('[aria-current]').first());
  }
});
