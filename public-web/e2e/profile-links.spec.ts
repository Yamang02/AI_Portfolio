import { expect, test } from '@playwright/test';

test('resume and project detail render accessible site icons and fixture images', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';

  await page.goto('/resume');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => undefined)));
  });

  const avatar = page.locator('[class*="avatar"]');
  await expect(avatar).toBeVisible();
  await expect(avatar).toHaveCSS('width', narrow ? '80px' : '180px');
  await expect(avatar).toHaveCSS('background-image', /character\.svg/);
  const avatarResponse = await page.request.get('/fixtures/character.svg');
  expect(avatarResponse.status()).toBe(200);

  const links = page.locator('[data-site]');
  await expect(links).toHaveCount(2);
  for (const [label, site] of [['GitHub', 'github'], ['LinkedIn', 'linkedin']] as const) {
    const link = page.getByRole('link', { name: label, exact: true });
    await expect(link).toHaveAttribute('data-site', site);
    await expect(link).toContainText(label);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noreferrer');
  }
  const secondaryColor = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--ds-color-text-secondary)';
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  for (const link of await links.all()) {
    await expect(link.locator('svg')).toHaveCSS('color', secondaryColor);
    await expect(link.locator('svg')).toHaveCount(1);
  }

  await page.goto('/projects');
  await page.evaluate(() => document.fonts.ready);
  const imageCard = page.locator('main article').filter({ has: page.getByRole('link', { name: /기록 아카이브/ }) });
  const image = imageCard.locator('[style*="archive-cover.svg"]');
  await expect(image).toBeVisible();
  const badge = imageCard.getByRole('img', { name: '팀' });
  await expect(badge).toBeVisible();
  await expect(badge).not.toHaveAttribute('data-placeholder', '');
  await expect(badge).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.64)');
  expect((await page.request.get('/fixtures/archive-cover.svg')).status()).toBe(200);

  await page.goto('/projects/archive');
  await page.evaluate(() => document.fonts.ready);
  const repository = page.getByRole('link', { name: 'Repository', exact: true });
  await expect(repository).toHaveAttribute('data-site', 'github');
  await expect(repository).toHaveAttribute('href', 'https://github.com/example/archive');
  await expect(repository).toHaveAttribute('target', '_blank');
  await expect(repository).toHaveAttribute('rel', 'noreferrer');
});
