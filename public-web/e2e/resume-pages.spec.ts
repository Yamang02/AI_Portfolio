import { expect, test } from '@playwright/test';

test('resume pages navigate at both viewport sizes and hide empty sections', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.locator('footer')).toHaveText(
    '© 2026 야망솔루션 · 대표 이정준 · 사업자등록번호 882-30-01752 · 정보통신업 · 컴퓨터 프로그래밍 서비스업',
  );
  await expect(page.getByRole('link', { name: '프로필 ↗' })).toBeVisible();
  const plainTitle = page.getByText('가상 자격 인증', { exact: true });
  await expect(plainTitle).toBeVisible();
  await expect(plainTitle).toHaveJSProperty('tagName', 'SPAN');
  await expect(page.getByRole('link', { name: '가상 자격 인증' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '기록 아카이브' })).toHaveAttribute('href', '/projects/archive');
  const nav = page.getByRole('navigation', { name: '이력 페이지' });
  for (const [label, path] of [
    ['개발', '/resume/developer'], ['교육', '/resume/educator'],
    ['창업', '/resume/entrepreneur'], ['활동 이력', '/resume'],
  ]) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await nav.getByRole('link', { name: '개발', exact: true }).click();
  await expect(page.getByRole('heading', { name: '학습' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '주요 프로젝트 전체 보기' })).toHaveAttribute('href', '/projects');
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
  await page.getByRole('link', { name: '← 목록' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  await activity.click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(activity).toBeVisible();
});
