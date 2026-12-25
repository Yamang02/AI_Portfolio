import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/dev/components');
});

test('internal title link navigates without reloading the document', async ({ page }) => {
  await page.evaluate(() => { (window as Window & { navigationMarker?: string }).navigationMarker = 'preserved'; });
  await page.getByRole('link', { name: '토큰 견본으로 이동' }).click();
  await expect(page).toHaveURL(/\/dev\/tokens$/);
  await expect(page.getByRole('heading', { name: '토큰 견본' })).toBeVisible();
  expect(await page.evaluate(() => (window as Window & { navigationMarker?: string }).navigationMarker))
    .toBe('preserved');
});

test('component states, loading and frame spacing', async ({ page }) => {
  const icon = page.getByRole('button', { name: '검색', exact: true });
  await expect(icon).toHaveAttribute('title', '검색');
  await expect(icon).toHaveCSS('width', '44px');
  await expect(page.getByRole('button', { name: '비활성' })).toBeDisabled();
  await expect(page.getByRole('checkbox', { name: '선택됨' })).toBeChecked();
  await expect(page.getByRole('status', { name: '불러오는 중' }).locator('div')).toHaveCount(3);
  await page.getByRole('button', { name: '불러오는 중 전환' }).click();
  await expect(page.getByText('… 불러오는 중')).toBeVisible();
  await expect(page.locator('[aria-busy="true"]')).toHaveCSS('opacity', '0.5');
  await page.getByRole('button', { name: '교육 조건 해제' }).click();
  await expect(page.getByRole('button', { name: '교육 조건 해제' })).toHaveCount(0);
  const layout = page.getByRole('heading', { name: '컴포넌트 견본' }).locator('..').locator('..');
  await expect(layout).toHaveCSS('row-gap', '24px');
  await expect(layout.locator(':scope > div').last()).toHaveCSS('row-gap', '12px');
  await expect(page.locator('#first')).toHaveCSS('row-gap', '12px');
  await expect(page.locator('#first h2').locator('..')).toHaveCSS('border-top-width', '0px');
});

test('contents follows scrolling and stays expanded on wide screens', async ({ page }, testInfo) => {
  if (testInfo.project.name !== 'wide') return;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/archive');
  const toc = page.getByRole('navigation', { name: '목차 항목' }).first();
  await page.locator('main').evaluate((main) => {
    const spacer = document.createElement('div');
    spacer.style.height = '1200px';
    main.append(spacer);
  });
  await page.locator('#featured-writings').evaluate((section) => window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY - 100));
  await expect(toc.getByRole('link', { name: '대표 글' })).toHaveAttribute('aria-current', 'location');
  await page.locator('#overview-구조').evaluate((section) => window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY - 100));
  await expect(toc.getByRole('link', { name: '구조' })).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('button', { name: /목차 접기|목차 펼치기/ })).toHaveCount(0);
});

test('sort popover selects an option and closes on Escape', async ({ page }) => {
  const sort = page.getByRole('button', { name: '정렬: 최신순' });
  await sort.click();
  await page.getByRole('button', { name: '오래된 순' }).click();
  const selected = page.getByRole('button', { name: '정렬: 오래된 순' });
  await expect(selected).toBeVisible();
  await selected.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: '최신순' })).not.toBeVisible();
});

test('modal traps focus and closes by escape, close button and backdrop', async ({ page }) => {
  const opener = page.getByRole('button', { name: '행사 모달 열기' });
  const dialog = page.getByRole('dialog', { name: '견본 행사' });
  await opener.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: '닫기' })).toBeFocused();
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    await expect(dialog.locator(':focus')).toHaveCount(1);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
  await opener.click();
  await dialog.getByRole('button', { name: '닫기' }).click();
  await expect(opener).toBeFocused();
  await opener.click();
  if (test.info().project.name === 'wide') {
    await page.mouse.click(5, 5);
    await expect(dialog).not.toBeVisible();
    await expect(opener).toBeFocused();
  }
});

test('category panel responds to viewport', async ({ page }, testInfo) => {
  if (testInfo.project.name === 'wide') {
    await page.getByRole('button', { name: '분류' }).click();
    await expect(page.getByRole('complementary', { name: '분류 패널' })).toHaveCSS('width', '44px');
    await page.reload();
    await expect(page.getByRole('button', { name: '분류' })).toBeVisible();
  } else {
    const opener = page.getByRole('button', { name: '분류' });
    await opener.click();
    await expect(page.getByRole('dialog', { name: '분류' })).toBeVisible();
    await expect(page.getByRole('dialog', { name: '분류' }).getByRole('button', { name: '분류 닫기' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: '분류' })).not.toBeVisible();
    await expect(opener).toBeFocused();
  }
});

test('narrow contents sheet navigates and header tabs have a 44px target', async ({ page }, testInfo) => {
  if (testInfo.project.name !== 'narrow') return;
  await page.goto('/projects/archive');
  const tabs = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link');
  for (const tab of await tabs.all()) expect((await tab.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.getByRole('button', { name: '목차 열기' }).click();
  const sheet = page.getByRole('dialog', { name: '목차' });
  await expect(sheet.getByRole('button', { name: '목차 닫기' })).toBeFocused();
  await sheet.getByRole('link', { name: '구조' }).click();
  await expect(sheet).not.toBeVisible();
  await expect(page).toHaveURL(/#overview-%EA%B5%AC%EC%A1%B0$/i);
  await expect(page.locator('#overview-구조')).toBeInViewport();
});
