import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`technology chips use the theme tokens and preserve the general chip size (${theme})`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: testInfo.project.name === 'wide' ? 1440 : 375, height: 1000 });
    await page.emulateMedia({ colorScheme: theme });

    for (const path of ['/projects/archive', '/writing/archive-story', '/teaching/workshop', '/resume/developer']) {
      await page.goto(path);
      const technology = page.locator('main [data-chip-kind="technology"]').first();
      await expect(technology).toBeVisible();
      const styles = await technology.evaluate((element) => {
        const style = getComputedStyle(element);
        const resolver = document.createElement('span');
        resolver.style.backgroundColor = 'var(--ds-color-bg-subtle)';
        document.body.append(resolver);
        const subtle = getComputedStyle(resolver).backgroundColor;
        resolver.style.backgroundColor = '';
        resolver.style.color = 'var(--ds-color-text-primary)';
        const primary = getComputedStyle(resolver).color;
        resolver.remove();
        return { background: style.backgroundColor, color: style.color, border: style.borderTopWidth,
          variant: element.getAttribute('data-chip-variant'), subtle, primary };
      });
      expect(styles.color).toBe(styles.primary);
      expect(styles.variant).toBe(path.includes('archive-story') ? 'link' : path === '/projects/archive' ? 'link' : path === '/teaching/workshop' ? 'badge' : 'badge');
      expect(styles.border).toBe(styles.variant === 'link' ? '1px' : '0px');
      expect(styles.background).toBe(styles.variant === 'link' ? 'rgba(0, 0, 0, 0)' : styles.subtle);
      await expect(technology).toHaveCSS('height', '22px');

      const defaultChip = path === '/writing/archive-story' || path === '/teaching/workshop'
        ? page.locator('main [data-chip-kind="topic"]').first()
        : null;
      if (defaultChip) {
        await expect(defaultChip).toBeVisible();
        const [technologyBox, defaultBox] = await Promise.all([technology.boundingBox(), defaultChip.boundingBox()]);
        expect(Math.abs(technologyBox!.height - defaultBox!.height)).toBeLessThanOrEqual(0.5);
      }
    }

    await page.goto('/teaching');
    const workshop = page.locator('main button[aria-controls="teaching-details-workshop"]');
    await workshop.click();
    const panel = page.locator('#teaching-details-workshop');
    await expect(panel.locator('dt')).toHaveText(['실적', '기간', '기관', '행사', '기술']);
    const panelChips = panel.locator('[class*="technologyChips"] [data-chip-kind="technology"]');
    await expect(panelChips).toHaveText(['TypeScript']);
    await expect(panel.locator('[class*="technologyChips"]')).toHaveCSS('column-gap', '6px');
    await expect(panel).not.toContainText('도구');

    await page.goto('/teaching/teaching-many-sessions');
    await expect(page.getByRole('heading', { name: '기술' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '도구' })).toHaveCount(0);
    await expect(page.locator('main [class*="infoChips"] [data-chip-kind="technology"]').first()).toBeVisible();
  });
}
