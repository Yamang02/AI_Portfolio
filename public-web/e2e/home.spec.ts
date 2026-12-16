import { expect, test } from '@playwright/test';

// 예시 흐름 테스트. 실행 경로(빌드 → 서버 → 브라우저)가 동작함을 확인한다.
test('빈 페이지가 열린다', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('Portfolio');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
