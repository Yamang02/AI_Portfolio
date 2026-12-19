import { expect, test } from '@playwright/test';

for (const width of [1440, 375]) {
  test(`P30 T01: detail first-content spacing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of ['/projects/archive', '/activities/community', '/writing/archive-story']) {
      await page.goto(path);
      const spacing = await page.evaluate(() => {
        const main = document.querySelector('main')!;
        const content = main.querySelector('[class*="detailsections"]')!;
        const intro = main.querySelector('[class*="detailintro"]')!;
        const activityInfo = window.innerWidth < 1024 && location.pathname.startsWith('/activities/')
          ? main.querySelector('[class*="detailInfo"]') : null;
        const marker = activityInfo ?? content.querySelector('[class*="summary"]')
          ?? content.querySelector('[class*="cover"]')
          ?? (window.innerWidth < 1024 ? main.querySelector('[class*="detailInfo"]') : intro.querySelector('p'))!;
        const next = location.pathname.startsWith('/activities/') ? content.querySelector('section') : marker.matches('[class*="summary"]')
          ? content.querySelector('[class*="body"]') ?? content.querySelector('section')
          : content.querySelector('[class*="body"]') ?? content.querySelector('section');
        return { gap: next!.getBoundingClientRect().top - marker.getBoundingClientRect().bottom };
      });
      expect(Math.abs(spacing.gap - 48), `${path} first-content gap`).toBeLessThanOrEqual(1);
    }

    for (const path of ['/teaching/workshop', '/teaching/teaching-many-sessions']) {
      await page.goto(path);
      const spacing = await page.evaluate(() => {
        const content = document.querySelector('main [class*="detailsections"]')!;
        const intro = content.querySelector('[class*="summary"]');
        const band = content.querySelector('[class*="performanceBand"]')!;
        const firstSection = content.querySelector('section')!;
        return {
          introToBand: intro ? band.getBoundingClientRect().top - intro.getBoundingClientRect().bottom : null,
          bandToSection: firstSection.getBoundingClientRect().top - band.getBoundingClientRect().bottom,
          coverCount: content.querySelectorAll('[class*="cover"]').length,
        };
      });
      expect(spacing.coverCount, `${path} representative image`).toBe(0);
      if (spacing.introToBand != null) expect(Math.abs(spacing.introToBand - 24)).toBeLessThanOrEqual(1);
      expect(Math.abs(spacing.bandToSection - 48), `${path} band-to-section gap`).toBeLessThanOrEqual(1);
    }
  });
}

test('P30 T02: related and series title links have no underline and turn green on hover', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: testInfo.project.name === 'wide' ? 1440 : 375, height: 900 });
  for (const [path, name] of [
    ['/projects/archive', '아카이브 만들기'],
    ['/activities/community', '기록 아카이브'],
    ['/writing/archive-story', '기록 아카이브'],
    ['/teaching/workshop', '기록 아카이브'],
  ] as const) {
    await page.goto(path);
    const link = page.getByRole('link', { name, exact: true }).last();
    await expect(link).toBeVisible();
    await expect(link).toHaveCSS('text-decoration-line', 'none');
    await link.hover();
    await expect(link).toHaveCSS('text-decoration-line', 'none');
    await expect(link).toHaveCSS('color', 'rgb(56, 104, 75)');
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    await link.focus();
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS('text-decoration-line', 'none');
    await expect(link).toHaveCSS('color', 'rgb(56, 104, 75)');
  }
});

test('P30 T03: teaching detail shares the summary band metrics and hides absent values', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: testInfo.project.name === 'wide' ? 1440 : 375, height: 900 });
  await page.goto('/teaching/workshop');
  await expect(page.getByRole('heading', { name: '주제' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '기술' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '기술·역량' })).toHaveCount(0);
  const band = page.locator('main [class*="performanceBand"]');
  await expect(band.locator('strong')).toHaveText(['3', '6']);
  await expect(band.locator('p').first()).toHaveText('3회 6시간');
  await expect(band).not.toContainText('기관');
  await expect(page.getByText('실적', { exact: true })).toHaveCount(0);

  await page.goto('/teaching/teaching-many-sessions');
  const oneOrganizationBand = page.locator('main [class*="performanceBand"]');
  await expect(oneOrganizationBand.locator('strong')).toHaveText(['12', '24']);
  await expect(oneOrganizationBand).not.toContainText('기관');

  await page.goto('/teaching/mentoring');
  await expect(page.locator('main [class*="performanceBand"]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '주제' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '기술' })).toHaveCount(0);
});

test('P30 T03: teaching list band reads as one sentence with organizations and types on the second line', async ({ page }) => {
  await page.goto('/teaching');
  const band = page.locator('main [class*="band"]').first();
  // The unfiltered list count is the course count.
  const total = Number.parseInt(await page.getByLabel(/^\d+건$/).first().getAttribute('aria-label') ?? '', 10);
  await expect(band.locator('p').first()).toHaveText(`2개 기관에서 ${total}개 과정 · 총 3회 6시간`);
  await expect(band.locator('p').nth(1).locator('span')).toHaveText(['가상 도서관 외 1곳', /^[^·]+( · [^·]+)*$/]);
  await expect(band.locator('small')).toHaveText(/기준$/);
});

test('P30 T04: session rows disclose only available details and support keyboard and bulk actions', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: testInfo.project.name === 'wide' ? 1440 : 375, height: 900 });
  await page.goto('/teaching/workshop');
  await expect(page.getByRole('heading', { name: '회차' })).toBeVisible();
  await expect(page.getByRole('table', { name: '회차' }).getByRole('row')).toHaveCount(testInfo.project.name === 'wide' ? 2 : 1);
  await expect(page.getByRole('table', { name: '회차' }).getByRole('button')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '모두 펼치기' })).toHaveCount(0);

  await page.goto('/teaching/teaching-many-sessions');
  const table = page.getByRole('table', { name: '회차' });
  const expanders = table.getByRole('button', { name: /회 상세 펼치기/ });
  const expanderCount = await expanders.count();
  expect(expanderCount).toBeGreaterThanOrEqual(2);
  await expect(table.getByRole('row')).toHaveCount(testInfo.project.name === 'wide' ? 11 : 10);
  await expect(page.getByRole('button', { name: '전체 12회 보기' })).toBeVisible();
  await expect(page.getByRole('button', { name: '모두 펼치기' })).toBeVisible();
  expect(await table.locator('[aria-expanded]').count()).toBe(expanderCount);

  await page.getByRole('button', { name: '전체 12회 보기' }).click();
  await expect(table.getByRole('row')).toHaveCount(testInfo.project.name === 'wide' ? 13 : 12);

  const keyboardExpander = table.locator('summary[aria-controls]').first();
  await keyboardExpander.focus();
  await expect(keyboardExpander).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(keyboardExpander).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Space');
  await expect(keyboardExpander).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: '모두 펼치기' }).click();
  await expect(table.locator('[aria-expanded="true"]')).toHaveCount(expanderCount);
  await page.getByRole('button', { name: '모두 접기' }).click();
  await expect(table.locator('[aria-expanded="true"]')).toHaveCount(0);
});

for (const width of [1440, 375]) {
  test(`P30 PM: session rows share padding and minutes column at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/teaching/teaching-many-sessions');
    const rows = await page.locator('[role="table"][aria-label="회차"] [role="row"]').evaluateAll((elements) => elements.slice(1).map((row) => {
      const minutes = row.querySelector('[class*="minutes"]')!.getBoundingClientRect();
      const number = row.querySelector('[class*="number"]')!.getBoundingClientRect();
      return { right: minutes.right, padTop: number.top - row.getBoundingClientRect().top };
    }));
    expect(rows.length).toBeGreaterThan(5);
    for (const row of rows) {
      expect(Math.abs(row.right - rows[0]!.right)).toBeLessThanOrEqual(1);
      expect(Math.abs(row.padTop - rows[0]!.padTop)).toBeLessThanOrEqual(1);
    }
  });
}
