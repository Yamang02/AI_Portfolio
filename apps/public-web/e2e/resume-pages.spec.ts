import { expect, test } from '@playwright/test';

test('resume titles, legends and column headers match each page', async ({ page }, testInfo) => {
  const cases = [
    { path: '/resume', kinds: ['경력', '강의', '활동', '행사', '프로젝트', '자격', '학력'], headers: 5 },
    { path: '/resume/developer', kinds: ['프로젝트'], headers: 0 },
    { path: '/resume/educator', kinds: ['강의', '행사', '학력'], headers: 3 },
    { path: '/resume/entrepreneur', kinds: ['프로젝트'], headers: 0 },
  ];
  for (const item of cases) {
    await page.goto(item.path);
    await expect(page.getByRole('heading', { name: '이력', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: '가상의 이름', level: 2 })).toBeVisible();
    const legend = page.getByRole('list', { name: '유형 범례' });
    await expect(legend.locator('li')).toHaveText(item.kinds);
    const rows = page.locator('main [class*="rowTitle"]');
    for (const kind of await rows.locator('[title]').all()) {
      const label = await kind.getAttribute('title');
      const accessibleLabel = kind.locator('[class*="srOnly"]');
      await expect(accessibleLabel).toHaveText(label!);
      await expect(accessibleLabel).toHaveCSS('clip', 'rect(0px, 0px, 0px, 0px)');
    }
    const section = page.locator('main section').first();
    if (item.path !== '/resume') {
      await expect(section.locator(':scope > div').first()).toHaveCSS('border-top-width', '0px');
    } else {
      await expect(page.locator('main [class*="year"] h2').first()).toHaveCSS('border-top-width', '0px');
    }
    const headers = page.locator('main [class*="columnHeader"]');
    await expect(headers).toHaveCount(item.headers);
    if (testInfo.project.name === 'wide') {
      const nav = await page.getByRole('navigation', { name: '이력 페이지' }).boundingBox();
      const box = await legend.boundingBox();
      const content = await (item.path === '/resume' ? page.locator('main [class*="year"]').first() : section).boundingBox();
      expect(Math.abs(box!.x + box!.width - (content!.x + content!.width))).toBeLessThanOrEqual(1);
      expect(box!.y).toBeLessThan(nav!.y + nav!.height);
      expect(box!.y + box!.height).toBeGreaterThan(nav!.y);
      for (const header of await headers.all()) {
        await expect(header).toBeVisible();
        const cells = header.locator('span');
        const firstRow = item.path === '/resume'
          ? page.locator('main [class*="_row"]').first()
          : section.locator('[class*="_row"]').first();
        const rowCells = firstRow.locator(':scope > *');
        for (let i = 0; i < Math.min(await rowCells.count(), 3); i++) {
          const headBox = await cells.nth(i).boundingBox();
          const cellBox = await rowCells.nth(i).boundingBox();
          expect(Math.abs(headBox!.x - cellBox!.x)).toBeLessThanOrEqual(1);
        }
      }
    } else {
      for (const header of await headers.all()) await expect(header).toBeHidden();
      if (await rows.count()) await expect(rows.first().getByText('기록:')).toHaveCount(1);
    }
  }
});

test('resume pages navigate at both viewport sizes and hide empty sections', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.locator('footer')).toHaveText(
    '© 2026 야망솔루션 · 대표 이정준 · 사업자등록번호 882-30-01752 · 정보통신업 · 컴퓨터 프로그래밍 서비스업',
  );
  await expect(page.locator('main').getByRole('link', { name: '프로필 사이트' })).toBeVisible();
  await expect(page.locator('header').getByRole('link', { name: '프로필 사이트' })).toHaveCount(0);
  const plainTitle = page.locator('#certifications').getByText('가상 자격 인증', { exact: true });
  await expect(plainTitle).toBeVisible();
  await expect(plainTitle).toHaveJSProperty('tagName', 'SPAN');
  await expect(page.getByRole('link', { name: '가상 자격 인증' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '기록 아카이브' }).first()).toHaveAttribute('href', '/projects/archive');
  const nav = page.getByRole('navigation', { name: '이력 페이지' });
  for (const [label, path] of [
    ['개발', '/resume/developer'], ['교육', '/resume/educator'],
    ['사업', '/resume/entrepreneur'], ['활동 이력', '/resume'],
  ]) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await nav.getByRole('link', { name: '개발', exact: true }).click();
  await expect(page.getByRole('heading', { name: '학습' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '주요 프로젝트 전체 보기' })).toHaveCount(0);
  await page.goto('/resume/educator');
  await expect(page.getByRole('link', { name: '교육 활동 전체 보기' })).toHaveAttribute('href', '/teaching');
  await expect(page.locator('main section h2')).toHaveText(['교육 활동', '교직 경력', '학력']);
  await expect(page.locator('main section').filter({ has: page.getByRole('heading', { name: '학력' }) }).getByText('과정:')).toHaveCount(0);
  await page.goto('/resume');
  await expect(page.locator('main section h2').first()).toHaveText('경력');
  await expect(page.locator('main section h2').nth(1)).toHaveText('학력');
  await expect(page.locator('main section h2').nth(2)).toHaveText('자격');
  await expect(page.locator('main section h2').nth(3)).toHaveText('주요 프로젝트');
  await page.goto('/resume/entrepreneur');
  await expect(page.locator('main a[href="https://example.com"]')).toHaveCount(0);
});

test('resume event opens in a modal and Back restores focus', async ({ page }) => {
  await page.goto('/resume');
  const opener = page.getByRole('link', { name: '봄 행사' });
  await opener.click();
  await expect(page).toHaveURL(/\/events\/spring$/);
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(opener).toBeFocused();
});

test('activity detail returns to resume by link and browser Back', async ({ page }) => {
  await page.goto('/resume');
  const activity = page.getByRole('link', { name: '기록 모임' });
  await activity.click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await page.getByRole('link', { name: '이력으로 돌아가기' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  await activity.click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(activity).toBeVisible();
});
