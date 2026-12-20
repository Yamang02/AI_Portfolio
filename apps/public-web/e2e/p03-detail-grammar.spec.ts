import { expect, test } from '@playwright/test';
import { measureInk } from './support/ink';

declare global {
  interface Window {
    __measureInk: typeof measureInk;
  }
}

test('P03 detail grammar follows shared ink rules at 1440, 1200 and 390px', async ({ page }) => {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });

  for (const width of [1440, 1200, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of ['/projects/archive', '/teaching/workshop', '/activities/community', '/writing/archive-story', '/writing/writing-example-1']) {
      await page.goto(path);
      const result = await page.evaluate(() => {
        const main = document.querySelector('main')!;
        const header = main.querySelector('header[class*="header"]')!;
        const h1 = main.querySelector('h1')!;
        const metadata = header.querySelector('[class*="metadata"]')!;
        const summary = main.querySelector('[class*="summary"]');
        const narrow = window.innerWidth < 640;
        // Narrow screens move the back link onto the line above the title; wider screens keep it beside the title.
        const back = (narrow ? main.querySelector('[class*="eyebrowBack"] a') : h1.parentElement!.querySelector('a'))!;
        const titleInk = window.__measureInk(h1, 'first');
        const titleRange = document.createRange();
        titleRange.selectNodeContents(h1);
        const titleLines = titleRange.getClientRects().length;
        const chevron = window.__measureInk(back.querySelector('svg')!);
        const titleContent = main.querySelector('[class*="detailintro"]')!.getBoundingClientRect();
        const metadataInk = window.__measureInk(metadata, 'first');
        return {
          headerGap: getComputedStyle(header).rowGap,
          metadataFont: getComputedStyle(metadata).fontSize,
          summary: summary && { font: getComputedStyle(summary).fontSize, line: getComputedStyle(summary).lineHeight },
          narrow,
          backText: back.textContent,
          centerDelta: (chevron.top + chevron.bottom - titleInk.top - titleInk.bottom) / 2,
          chevronGap: window.innerWidth >= 1360 ? titleContent.left - chevron.right : titleInk.left - chevron.right,
          titleStart: titleInk.left - titleContent.left,
          chevronAboveTitle: chevron.bottom <= titleInk.top,
          lineStartDelta: metadataInk.left - titleInk.left,
          h1LineHeight: getComputedStyle(h1).lineHeight,
          titleLines,
          seriesStartDelta: (() => {
            const series = header.querySelector('[class*="seriesHeader"]');
            return series ? window.__measureInk(series, 'first').left - titleInk.left : null;
          })(),
        };
      });

      expect(result.headerGap, `${path} shared header`).toBe('4px');
      expect(result.metadataFont, `${path} metadata`).toBe('14px');
      if (result.narrow) {
        expect(result.chevronAboveTitle, `${path} narrow back link above the title`).toBe(true);
        expect(Math.abs(result.titleStart), `${path} narrow title uses the full width`).toBeLessThanOrEqual(2);
        if (!path.startsWith('/writing/archive-story')) expect(result.backText, `${path} narrow back label`).not.toBe('');
      } else {
        expect(Math.abs(result.centerDelta), `${path} first-line chevron center`).toBeLessThanOrEqual(1);
        expect(Math.abs(result.chevronGap - (width >= 1360 ? 16 : 13)), `${path} chevron-to-title gap`).toBeLessThanOrEqual(1);
      }
      if (width < 1360) expect(Math.abs(result.lineStartDelta), `${path} metadata start`).toBeLessThanOrEqual(1);
      if (width >= 640 && width < 1360 && result.seriesStartDelta != null) expect(Math.abs(result.seriesStartDelta), `${path} series start`).toBeLessThanOrEqual(1);
      if (width === 1200 && path === '/writing/writing-example-1') expect(result.titleLines).toBeGreaterThan(1);
      if (path === '/teaching/workshop' || path === '/projects/archive' || path === '/writing/archive-story') {
        expect(result.summary, `${path} summary body-lg`).toEqual({ font: '18px', line: '31.5px' });
      }
      if (width < 640) expect(result.h1LineHeight, `${path} mobile h1`).toBe('36px');
    }

    await page.goto('/teaching/workshop');
    const teachingSummary = page.locator('main [class*="summary"]').first();
    const teachingInfoPair = page.locator('main [class*="infoInline"] [class*="pair"]').first();
    await expect(teachingSummary).toHaveCSS('font-size', '18px');
    await expect(teachingSummary).toHaveCSS('line-height', '31.5px');
    const displayMdLeading = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ds-text-display-md-leading').trim());
    expect(displayMdLeading).toBe('1');
    const pairGap = await teachingInfoPair.evaluate((pair) => {
      const icon = pair.children[0]!.getBoundingClientRect();
      const label = pair.children[1]!.getBoundingClientRect();
      return label.left - icon.right;
    });
    expect(Math.abs(pairGap - 6)).toBeLessThanOrEqual(1);

    await page.goto('/projects/archive');
    const siteButton = page.locator('main [data-site] [class*="pair"]').first();
    await expect(siteButton).toBeVisible();
    const siteButtonGap = await siteButton.evaluate((pair) => {
      const icon = pair.children[0]!.getBoundingClientRect();
      const label = pair.children[1]!.getBoundingClientRect();
      return label.left - icon.right;
    });
    expect(Math.abs(siteButtonGap - 6)).toBeLessThanOrEqual(1);

    await page.goto('/resume');
    const siteText = page.locator('[data-site] [class*="pair"]').first();
    await expect(siteText).toBeVisible();
    const siteTextGap = await siteText.evaluate((pair) => {
      const icon = pair.children[0]!.getBoundingClientRect();
      const label = pair.children[1]!.getBoundingClientRect();
      return label.left - icon.right;
    });
    expect(Math.abs(siteTextGap - 6)).toBeLessThanOrEqual(1);

    await page.goto('/events/spring');
    const dialog = page.getByRole('dialog', { name: '봄 행사' });
    await expect(dialog).toBeVisible();
    const eventRows = dialog.locator('[class*="row"]').filter({ hasText: /기록 워크숍|기록 모임/ });
    await expect(eventRows).toHaveCount(2);
    for (const row of await eventRows.all()) expect(Math.abs((await row.boundingBox())!.height - 44)).toBeLessThanOrEqual(1);
    const firstEventRow = eventRows.first();
    const eventPair = firstEventRow.locator('[class*="pair"]');
    const eventPairGap = await eventPair.evaluate((pair) => {
      const icon = pair.children[0]!.getBoundingClientRect();
      const label = pair.children[1]!.getBoundingClientRect();
      return label.left - icon.right;
    });
    expect(Math.abs(eventPairGap - 8)).toBeLessThanOrEqual(1);
    await expect(eventRows.first()).not.toHaveCSS('border-top-width', '1px');
    await expect(eventRows.nth(1)).toHaveCSS('border-top-width', '1px');

    await page.goto('/teaching/teaching-many-sessions');
    const sessionLabel = page.locator('[class*="details"] h3').first();
    await expect(sessionLabel).toHaveCSS('font-size', '12px');
    await expect(sessionLabel).toHaveCSS('font-weight', '400');
    const muted = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--ds-color-text-muted)';
      document.body.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    });
    await expect(sessionLabel).toHaveCSS('color', muted);
    const expander = page.locator('summary[aria-controls]').first();
    await expander.focus();
    await expect(expander.locator('svg')).toHaveCSS('transition-duration', '0.16s');
    await expect(expander.locator('svg')).toHaveCSS('color', muted);
    await expect(expander).toHaveCSS('outline-width', '2px');
    await expect(expander).toHaveCSS('outline-offset', '-2px');

    await page.goto('/projects/archive');
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect(page.locator('main [class*="backBar"]')).toBeVisible();
    await expect(page.locator('main [class*="stickyTitle"]')).toHaveText('기록 아카이브');
  }

  await page.goto('/teaching/workshop');
  const row = page.locator('main #related [class*="row"]').first();
  if (await row.count()) expect(Math.abs((await row.boundingBox())!.height - 44)).toBeLessThanOrEqual(1);
});
