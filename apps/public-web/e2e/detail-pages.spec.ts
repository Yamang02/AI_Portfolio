import { expect, test } from '@playwright/test';

test('event opens over teaching, changes content, closes, and supports direct entry', async ({ page }, testInfo) => {
  await page.goto('/teaching/workshop');
  const opener = page.getByRole('link', { name: '봄 행사' });
  await opener.click();
  await expect(page).toHaveURL(/\/events\/spring$/);
  const dialog = page.getByRole('dialog', { name: '봄 행사' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('outline-style', 'none');
  await expect(page.getByRole('heading', { name: '봄 행사', level: 2 })).toBeVisible();
  await expect(dialog.getByRole('button', { name: '닫기' })).toBeFocused();
  await expect(dialog.getByRole('heading', { name: '소개' })).toHaveCount(0);
  await expect(dialog.getByText('행사', { exact: true })).toHaveCount(0);
  await expect(dialog.locator('[class*="meta"]')).toContainText('행사 ·');
  const titleBox = await dialog.getByRole('heading', { name: '봄 행사' }).boundingBox();
  const closeBox = await dialog.getByRole('button', { name: '닫기' }).boundingBox();
  expect(Math.abs((titleBox!.y + titleBox!.height / 2) - (closeBox!.y + closeBox!.height / 2))).toBeLessThanOrEqual(1);
  const activityRow = dialog.locator('[class*="row"]').filter({ hasText: '기록 워크숍' });
  await expect(activityRow).not.toContainText('2024.03');
  const relatedRow = dialog.locator('[class*="relatedRow"]');
  await expect(relatedRow.locator('svg')).toHaveCount(0);
  const relatedLink = relatedRow.getByRole('link').first();
  const relatedPeriod = relatedRow.locator('[class*="period"]');
  if (testInfo.project.name === 'wide') {
    const [linkBox, periodBox] = await Promise.all([relatedLink.boundingBox(), relatedPeriod.boundingBox()]);
    expect(Math.abs((linkBox!.y + linkBox!.height / 2) - (periodBox!.y + periodBox!.height / 2))).toBeLessThanOrEqual(1);
    expect(periodBox!.x).toBeGreaterThan(linkBox!.x + linkBox!.width);
    await expect(relatedPeriod).toHaveCSS('color', 'rgb(88, 96, 100)');
  } else {
    expect((await relatedLink.boundingBox())!.y).toBeLessThan((await relatedPeriod.boundingBox())!.y);
  }
  const headerBottom = await dialog.locator('[class*="modalHeader"]').evaluate((element) => {
    const box = element.getBoundingClientRect();
    return { bottom: box.bottom, border: getComputedStyle(element).borderBottomWidth };
  });
  expect(headerBottom.border).toBe('1px');
  const introduction = dialog.locator('[class*="introduction"]');
  const introBox = await introduction.boundingBox();
  expect(headerBottom.bottom).toBeGreaterThanOrEqual(introBox!.y + introBox!.height);
  await dialog.evaluate((element) => {
    const filler = document.createElement('div');
    filler.style.height = '1000px';
    element.append(filler);
    element.scrollTop = 240;
    element.dispatchEvent(new Event('scroll'));
  });
  await expect(dialog.locator('[class*="modalHeader"]')).toHaveAttribute('data-scrolled', 'true');
  await expect(dialog.locator('[class*="titleRow"]')).toHaveCSS('border-bottom-width', '1px');
  const activityTitle = activityRow.getByRole('link', { name: '기록 워크숍' });
  await expect(activityTitle).toHaveCSS('text-decoration-line', 'none');
  await activityTitle.hover();
  await expect(activityTitle).toHaveCSS('text-decoration-line', 'none');
  await expect(activityTitle).toHaveCSS('color', 'rgb(56, 104, 75)');
  await dialog.getByRole('link', { name: '가을 행사' }).click();
  await expect(page.getByRole('dialog', { name: '가을 행사' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/teaching\/workshop$/);
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(page).toHaveURL(/\/events\/spring$/);
  await page.reload();
  const directDialog = page.getByRole('dialog', { name: '봄 행사' });
  await expect(directDialog).toBeVisible();
  await expect(page.getByRole('heading', { name: '이력', level: 1 })).toBeVisible();
  await expect(directDialog.getByRole('button', { name: '닫기' })).toBeFocused();
  await directDialog.getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('link', { name: '이력으로 돌아가기' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  await page.goto('/events/spring');
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole('dialog', { name: '봄 행사' }).getByRole('link', { name: '가을 행사' }).click();
  await expect(page).toHaveURL(/\/events\/autumn$/);
  await expect(page.getByRole('dialog', { name: '가을 행사' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await page.goto('/events/spring');
  await page.getByRole('dialog', { name: '봄 행사' }).getByRole('button', { name: '닫기' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/events/spring');
  await expect(page.getByRole('dialog', { name: '봄 행사' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await page.goto('/events/missing'))?.status()).toBe(404);
});

test('detail navigation, empty contents, series and relations', async ({ page }, testInfo) => {
  await page.goto('/writing/note');
  if (testInfo.project.name === 'wide') await expect(page.getByRole('complementary', { name: '목차' })).toHaveCount(0);
  else await expect(page.getByRole('button', { name: /목차/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '만드는 과정' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '메모', level: 1 })).toBeVisible();
  await page.goto('/writing/archive-story?series=building');
  await expect(page.getByRole('link', { name: '만드는 과정' })).toBeVisible();
  await expect(page.locator('#series').getByRole('link', { name: '메모' })).toBeVisible();
  await expect(page.locator('#series [class*="_row"]').first()).toContainText('2023.02.01');
  await expect(page.locator('#series [class*="_row"]').first()).toContainText('다음');
  await page.getByRole('link', { name: '기록 아카이브' }).click();
  await expect(page).toHaveURL(/\/projects\/archive$/);
  await page.getByRole('link', { name: '아카이브 만들기' }).click();
  await expect(page).toHaveURL(/\/writing\/archive-story$/);
  await page.goto('/teaching/mentoring');
  await expect(page.getByRole('heading', { name: '회차' })).toHaveCount(0);
  await page.goto('/activities/community');
  await expect(page.getByRole('link', { name: '이력으로 돌아가기' })).toHaveAttribute('href', '/resume');
  await page.getByRole('link', { name: '이력으로 돌아가기' }).click();
  await expect(page).toHaveURL(/\/resume$/);
  expect((await page.goto('/projects/missing'))?.status()).toBe(404);
});

test('R1-R5 detail grid, title back control, metadata and sticky TOC follow the design rules', async ({ page }, testInfo) => {
  if (testInfo.project.name === 'wide') await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/resume');
  const resumeHeading = await page.getByRole('heading', { name: '이력', level: 1 }).boundingBox();
  const resumeHeader = await page.locator('header').first().boundingBox();
  const resumeAvatar = await page.locator('main [class*="avatar"]').boundingBox();
  const resumeOffset = resumeHeading!.y - resumeHeader!.y - resumeHeader!.height;
  expect(resumeOffset).toBeCloseTo(40, 0);
  expect(resumeHeading!.y + resumeHeading!.height).toBeLessThanOrEqual(resumeAvatar!.y);
  await page.goto('/writing/archive-story?series=building');
  const seriesName = await page.locator('main [class*="seriesHeader"]').boundingBox();
  const writingShell = await page.locator('header').first().boundingBox();
  expect(Math.abs((seriesName!.y - writingShell!.y - writingShell!.height) - (resumeHeading!.y - resumeHeader!.y - resumeHeader!.height))).toBeLessThanOrEqual(2);
  await page.goto('/projects/archive');
  const h1 = page.getByRole('heading', { name: '기록 아카이브', level: 1 });
  const titleRow = h1.locator('..');
  const inlineBack = titleRow.getByRole('link', { name: '프로젝트 목록으로 돌아가기' });
  const eyebrowBack = page.locator('main [class*="eyebrowBack"]').getByRole('link', { name: '프로젝트 목록으로 돌아가기' });
  const visibleBack = testInfo.project.name === 'narrow' ? eyebrowBack : inlineBack;
  await expect(visibleBack).toHaveAttribute('title', '프로젝트 목록으로 돌아가기');
  await expect(visibleBack).toHaveText(testInfo.project.name === 'narrow' ? '프로젝트 목록' : '');
  await expect(visibleBack).toHaveCSS('text-decoration-line', 'none');
  if (testInfo.project.name === 'narrow') await expect(inlineBack).toBeHidden();
  else await expect(inlineBack).toHaveCSS('width', '44px');
  await expect(visibleBack).toHaveCSS('height', '44px');
  await expect(visibleBack.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('main [class*="backBar"]')).toBeHidden();
  await expect(page.getByRole('heading', { name: '사용 기술' })).toHaveCount(0);
  await expect(page.locator('main header p')).toHaveCount(1);
  const content = await page.locator('main [class*="detailintro"]').boundingBox();
  const titleBox = await h1.boundingBox();
  const svgBox = await visibleBack.locator('svg').boundingBox();
  if (testInfo.project.name === 'wide') {
    const shell = await page.locator('header').first().boundingBox();
    expect(Math.abs((titleBox!.y - shell!.y - shell!.height) - resumeOffset)).toBeLessThanOrEqual(2);
    expect(Math.abs(titleBox!.x - content!.x)).toBeLessThanOrEqual(1);
    await expect(page.getByRole('complementary', { name: '목차' })).toBeVisible();
    const info = await page.locator('main [data-slot="info"]').boundingBox();
    const tocGroup = page.locator('main [class*="tocGroup"]');
    const tocLabel = await tocGroup.getByRole('heading', { name: '목차' }).evaluate((element) => {
      const style = getComputedStyle(element);
      return { size: style.fontSize, weight: style.fontWeight, color: style.color,
        labelSize: getComputedStyle(document.documentElement).getPropertyValue('--ds-text-caption-size').trim() || '12px',
        labelWeight: '400',
        muted: (() => {
          const sample = document.createElement('span');
          sample.style.color = 'var(--ds-color-text-muted)';
          document.body.append(sample);
          const value = getComputedStyle(sample).color;
          sample.remove();
          return value;
        })() };
    });
    expect(Math.abs(svgBox!.x + svgBox!.width - content!.x + 16)).toBeLessThanOrEqual(2);
    // Metadata rail left of the body, toc rail right of it (2026-12-25).
    expect(Math.abs(info!.x + info!.width + 48 - content!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(info!.width - 240)).toBeLessThanOrEqual(1);
    const tocRail = await tocGroup.boundingBox();
    expect(Math.abs(tocRail!.width - 200)).toBeLessThanOrEqual(1);
    expect(Math.abs(tocRail!.x - content!.x - content!.width - 48)).toBeLessThanOrEqual(1);
    expect(Math.abs(tocRail!.y - info!.y)).toBeLessThanOrEqual(4);
    // 속성 values carry text labels, no icon-only or bare values.
    const attributeLabels = await page.locator('main [data-slot="info"] dt').allTextContents();
    expect(attributeLabels).toEqual(['참여', '역할']);
    const titleRowBox = await titleRow.boundingBox();
    // Sticky rails start at the fixed-bar offset (104), below the title top.
    expect(info!.y - titleRowBox!.y).toBeGreaterThanOrEqual(16);
    expect(info!.y - titleRowBox!.y).toBeLessThanOrEqual(24);
    expect(tocLabel.size).toBe(tocLabel.labelSize);
    expect(tocLabel.weight).toBe(tocLabel.labelWeight);
    expect(tocLabel.color).toBe(tocLabel.muted);
    const linkButton = page.locator('main [class*="detailInfo"] a[class*="button"]').first();
    const chips = page.locator('main [class*="infoChips"]').first();
    expect((await linkButton.boundingBox())!.y).toBeLessThan((await chips.boundingBox())!.y);
    const backBar = page.locator('main [class*="backBar"]');
    await page.evaluate(() => window.scrollTo(0, 500));
    const backBarBox = await backBar.boundingBox();
    expect(Math.abs(backBarBox!.x - content!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(backBarBox!.width - content!.width)).toBeLessThanOrEqual(1);
    const backBarBackground = await backBar.evaluate((element) => {
      const style = getComputedStyle(element, '::before');
      return { left: Number.parseFloat(style.left), width: Number.parseFloat(style.width), root: document.documentElement.getBoundingClientRect().width };
    });
    expect(backBarBackground.left).toBe(0);
    expect(Math.abs(backBarBackground.width - backBarBackground.root)).toBeLessThanOrEqual(1);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const toc = page.locator('main [class*="tocGroup"]');
    await expect(toc).toBeVisible();
    const tocBox = await toc.boundingBox();
    // Both rails stick: metadata slot top matches the toc top after scrolling.
    const infoBox = await page.locator('main [data-slot="info"]').boundingBox();
    expect(Math.abs(infoBox!.y - tocBox!.y)).toBeLessThanOrEqual(4);
    const tocHeading = toc.locator('h2');
    const tocLabelBox = await tocHeading.boundingBox();
    const bottomBackBar = await backBar.boundingBox();
    expect(Math.abs(tocBox!.y - (bottomBackBar!.y + bottomBackBar!.height + 16))).toBeLessThanOrEqual(4);
    expect(tocBox!.y).toBeGreaterThanOrEqual(bottomBackBar!.y + bottomBackBar!.height);
    const tocLabelHit = await page.evaluate(({ x, y }) => {
      const hit = document.elementFromPoint(x, y);
      return Boolean(hit && document.querySelector('[class*="tocGroup"]')?.contains(hit));
    }, { x: tocLabelBox!.x + tocLabelBox!.width / 2, y: tocLabelBox!.y + tocLabelBox!.height / 2 });
    expect(tocLabelHit).toBe(true);
    const bodyColumn = await page.locator('main [class*="detailGrid"] > [class*="detailsections"]').boundingBox();
    const diagram = page.locator('main [class*="markdown"] > div[class*="code"]');
    await expect(diagram).toBeVisible();
    expect(Math.abs((await diagram.boundingBox())!.width - bodyColumn!.width)).toBeLessThanOrEqual(2);
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto('/resume');
    const resume1024 = await page.getByRole('heading', { name: '이력', level: 1 }).boundingBox();
    const shell1024 = await page.locator('header').first().boundingBox();
    await page.goto('/projects/archive');
    const detail1024 = await page.getByRole('heading', { name: '기록 아카이브', level: 1 }).boundingBox();
    const detailShell1024 = await page.locator('header').first().boundingBox();
    expect(Math.abs((detail1024!.y - detailShell1024!.y - detailShell1024!.height) - (resume1024!.y - shell1024!.y - shell1024!.height))).toBeLessThanOrEqual(2);
    await page.setViewportSize({ width: 1280, height: 900 });
    const h11280 = page.getByRole('heading', { name: '기록 아카이브', level: 1 });
    const link1280 = h11280.locator('..').getByRole('link', { name: '프로젝트 목록으로 돌아가기' });
    const narrowTitle = await h11280.boundingBox();
    const narrowIcon = await link1280.locator('svg').boundingBox();
    expect(narrowIcon!.x + narrowIcon!.width).toBeLessThan(narrowTitle!.x);
    await page.setViewportSize({ width: 1440, height: 900 });
  } else {
    await page.goto('/resume');
    const narrowResumeHeading = await page.getByRole('heading', { name: '이력', level: 1 }).boundingBox();
    const narrowResumeHeader = await page.locator('header').first().boundingBox();
    const narrowAvatar = await page.locator('main [class*="avatar"]').boundingBox();
    const narrowResumeOffset = narrowResumeHeading!.y - narrowResumeHeader!.y - narrowResumeHeader!.height;
    expect(narrowResumeOffset).toBeCloseTo(40, 0);
    expect(narrowResumeHeading!.y + narrowResumeHeading!.height).toBeLessThanOrEqual(narrowAvatar!.y);
    await page.goto('/projects/archive');
    const narrowFirstLine = await page.locator('main [class*="eyebrowBack"] a span').boundingBox();
    const narrowShell = await page.locator('header').first().boundingBox();
    expect(Math.abs((narrowFirstLine!.y - narrowShell!.y - narrowShell!.height) - narrowResumeOffset)).toBeLessThanOrEqual(4);
    expect(svgBox!.y + svgBox!.height).toBeLessThanOrEqual(titleBox!.y);
    expect(Math.abs(titleBox!.x - content!.x)).toBeLessThanOrEqual(1);
    await expect(page.getByRole('button', { name: '목차 열기' })).toBeHidden();
    const metadata = await page.locator('main header p').first().innerText();
    expect(metadata).toBe('2023.03 – 2024.02');
  }
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(page.locator('main [class*="backBar"]')).toBeVisible();
  await expect(page.locator('main [class*="stickyTitle"]')).toHaveText('기록 아카이브');
  await expect(page.locator('main [class*="backBar"]')).toHaveCSS('border-bottom-width', '0px');
  const row = await page.locator('main [class*="backBar"]').boundingBox();
  const backdrop = await page.locator('main [class*="backBar"]').evaluate((element) => {
    const style = getComputedStyle(element, '::before');
    return { left: style.left, width: Number.parseFloat(style.width), position: style.position, root: document.documentElement.getBoundingClientRect().width };
  });
  expect(backdrop.position).toBe('fixed');
  expect(backdrop.left).toBe('0px');
  expect(Math.abs(backdrop.width - backdrop.root)).toBeLessThanOrEqual(1);
  const shellHeader = await page.locator('header').first().boundingBox();
  expect(Math.abs(row!.y - (shellHeader!.y + shellHeader!.height))).toBeLessThanOrEqual(1);
  if (testInfo.project.name === 'narrow') await expect(page.getByRole('button', { name: '목차 열기' })).toBeVisible();
  await h1.evaluate((element) => element.scrollIntoView());
  await expect(page.locator('main [class*="backBar"]')).toBeHidden();
});

test('Activity returns to the detail or event background that opened it', async ({ page }) => {
  await page.goto('/projects/archive');
  await page.getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await page.getByRole('link', { name: '이력으로 돌아가기' }).click();
  await expect(page).toHaveURL(/\/projects\/archive$/);
  await page.goto('/teaching/workshop');
  await page.getByRole('link', { name: '봄 행사' }).click();
  await page.getByRole('dialog', { name: '봄 행사' }).getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await page.getByRole('link', { name: '이력으로 돌아가기' }).click();
  await expect(page).toHaveURL(/\/teaching\/workshop$/);
});

test('writing uses the selected series and its boundary neighbors', async ({ page }) => {
  await page.goto('/writing?series=notes');
  await page.getByRole('link', { name: /아카이브 만들기/ }).click();
  await expect(page).toHaveURL(/series=notes/);
  await expect(page.locator('#series').getByRole('link', { name: '메모' })).toBeVisible();
  await expect(page.locator('#series [class*="_row"]').first()).toContainText('2023.02.01');
  await expect(page.locator('#series [class*="_row"]').first()).toContainText('이전');
  await expect(page.locator('#series').getByRole('link', { name: /아카이브 만들기/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '기록 노트' })).toBeVisible();
  await expect(page.getByRole('link', { name: '만드는 과정' })).toHaveCount(0);
  await page.goto('/writing/archive-story');
  await expect(page.getByRole('link', { name: '기록 노트' })).toBeVisible();
  await expect(page.getByRole('link', { name: '만드는 과정' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: /이전|다음/ })).toHaveCount(0);
  await page.goto('/writing/note?series=building');
  const seriesRows = page.locator('#series [class*="_row"]');
  await expect(seriesRows).toHaveCount(2);
  await expect(seriesRows.nth(0)).toContainText('이전');
  await expect(seriesRows.nth(1)).toContainText('다음');
  await page.goto('/writing/essay?series=building');
  const previousMemo = page.locator('#series [class*="_row"]').first();
  await expect(previousMemo).toContainText('메모');
  await expect(previousMemo).toContainText('2023.02.01');
  await expect(previousMemo).toContainText('이전');
});

test('T04 project detail shows featured posts as cards and as sidebar buttons, and no related list', async ({ page }) => {
  await page.goto('/projects/archive');
  await expect(page.locator('#related')).toHaveCount(0);
  const cards = page.locator('#featured-writings article');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('아티클');
  await expect(cards.first().getByRole('heading', { name: '아카이브 만들기' })).toBeVisible();
  await expect(cards.first().getByRole('link')).toHaveAttribute('href', '/writing/archive-story');
  const cover = page.locator('main [class*="cover"]').first();
  const overview = page.locator('#overview');
  const [coverBox, overviewBox] = await Promise.all([cover.boundingBox(), overview.boundingBox()]);
  expect(Math.abs(overviewBox!.y - coverBox!.y - coverBox!.height - 48)).toBeLessThanOrEqual(1);
});

test('P31 teaching and activity covers follow the project cover geometry', async ({ page }) => {
  for (const [path, title] of [['/teaching/teaching-many-sessions', '열두 회차 워크숍'], ['/activities/community', '기록 모임']] as const) {
    await page.goto(path);
    const cover = page.getByRole('img', { name: `${title} 대표 이미지` });
    const box = await cover.boundingBox();
    const detailHeader = await page.locator('main header').last().boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs(box!.width / box!.height - 16 / 9)).toBeLessThan(0.01);
    expect(Math.abs(box!.y - detailHeader!.y - detailHeader!.height - 32)).toBeLessThanOrEqual(1);
  }
  await page.goto('/teaching/workshop');
  await expect(page.getByRole('img', { name: '기록 워크숍 대표 이미지' })).toHaveCount(0);
});

test('detail chips open the corresponding filtered lists', async ({ page }) => {
  await page.goto('/projects/archive');
  await page.getByRole('link', { name: 'TypeScript' }).click();
  await expect(page).toHaveURL(/technology=TypeScript/);
  await page.goto('/writing/archive-story');
  await page.getByRole('link', { name: '기록', exact: true }).click();
  await expect(page).toHaveURL(/tag=/);
});

test('missing activity and event return HTTP 404', async ({ page }) => {
  expect((await page.goto('/activities/missing'))?.status()).toBe(404);
  expect((await page.goto('/events/missing'))?.status()).toBe(404);
});

test('table of contents navigates to existing sections', async ({ page }) => {
  await page.goto('/projects/archive');
  // Toc rail only at 1360+; wide (1280) and narrow both use the sheet.
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.getByRole('button', { name: '목차 열기' }).click();
  await page.getByRole('dialog', { name: '목차' }).getByRole('link', { name: '구조' }).click();
  await expect(page.getByRole('dialog', { name: '목차' })).not.toBeVisible();
  await expect(page).toHaveURL(/#overview-%EA%B5%AC%EC%A1%B0$/i);
  await expect(page.locator('#overview-구조')).toBeVisible();
});

for (const [section, id] of [
  ['projects', 'archive'], ['teaching', 'workshop'], ['writing', 'archive-story'],
] as const) {
  test(`${section}: direct detail returns to the default list`, async ({ page }) => {
    await page.goto(`/${section}/${id}`);
    await page.getByRole('link', { name: /목록으로 돌아가기/ }).click();
    await expect(page).toHaveURL(new RegExp(`/${section}$`));
    expect((await page.goto(`/${section}/missing`))?.status()).toBe(404);
  });
}

test('event close controls, Back, backdrop, focus and activity navigation', async ({ page }, testInfo) => {
  await page.goto('/teaching/workshop');
  await page.evaluate(() => window.scrollTo(0, 200));
  const opener = page.getByRole('link', { name: '봄 행사' });
  await opener.scrollIntoViewIfNeeded();
  for (const action of ['close', 'back', ...(testInfo.project.name === 'wide' ? ['outside'] : [])]) {
    await opener.click();
    const originalScroll = await page.evaluate(() => window.scrollY);
    const dialog = page.getByRole('dialog', { name: '봄 행사' });
    await expect(dialog).toBeVisible();
    if (action === 'close') await dialog.getByRole('button', { name: '닫기' }).click();
    else if (action === 'back') await page.goBack();
    else await page.mouse.click(5, 5);
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(originalScroll);
  }
  await opener.click();
  const dialog = page.getByRole('dialog', { name: '봄 행사' });
  if (testInfo.project.name === 'narrow') {
    const box = await dialog.boundingBox();
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(box!.width).toBeLessThanOrEqual(viewportWidth);
    expect(box?.height).toBeGreaterThanOrEqual(812);
  }
  await dialog.getByRole('link', { name: '기록 모임' }).click();
  await expect(page).toHaveURL(/\/activities\/community$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('Markdown supports Mermaid, theme change, keyboard disclosure and copying', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/projects/archive');
  const diagram = page.locator('main svg[id^="mermaid-"]');
  await expect(diagram).toBeVisible();
  const before = await diagram.innerHTML();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => diagram.innerHTML()).not.toBe(before);
  await page.getByRole('button', { name: '복사' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('graph LR');
  const summary = page.locator('main summary').filter({ hasText: '자세히' });
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(summary.locator('..')).toHaveAttribute('open', '');
  await page.keyboard.press('Enter');
  await expect(summary.locator('..')).not.toHaveAttribute('open', '');
});

for (const section of [
  { path: 'projects', count: 15, mode: 'all' },
  { path: 'teaching', count: 30, mode: 'more' },
  { path: 'writing', count: 12, mode: 'pages' },
]) {
  test(`${section.path}: detail returns to conditions, loaded range and scroll`, async ({ page }, testInfo) => {
    await page.goto(`/${section.path}?sort=recent`);
    if (section.mode === 'more') await page.getByRole('button', { name: '더 보기' }).click();
    if (section.mode === 'pages') await (testInfo.project.name === 'narrow'
      ? page.locator('[class*="narrowPages"] a[aria-label="다음 페이지"]')
      : page.getByRole('link', { name: '2', exact: true })).click();
    await expect(page).toHaveURL(section.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    const teaching = section.path === 'teaching';
    const links = page.locator(`main a[href^="/${section.path}/"]`);
    const teachingRows = page.locator('main button[aria-controls^="teaching-details-"]');
    if (teaching) await expect(teachingRows).toHaveCount(section.count);
    else await expect(links).toHaveCount(section.count);
    await (teaching ? teachingRows.last() : links.last()).scrollIntoViewIfNeeded();
    if (teaching) {
      await teachingRows.last().click();
      await page.getByRole('link', { name: '상세 보기' }).last().scrollIntoViewIfNeeded();
    }
    const before = await page.evaluate(() => window.scrollY);
    if (teaching) await page.getByRole('link', { name: '상세 보기' }).last().click();
    else await links.last().click();
    await page.getByRole('link', { name: /목록으로 돌아가기/ }).click();
    await expect(page).toHaveURL(section.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    if (teaching) await expect(teachingRows).toHaveCount(section.count);
    else await expect(links).toHaveCount(section.count);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 20);
    if (teaching) {
      await teachingRows.last().scrollIntoViewIfNeeded();
      await teachingRows.last().click();
      await page.getByRole('link', { name: '상세 보기' }).last().click();
    } else await links.last().click();
    await expect(page).toHaveURL(new RegExp(`/${section.path}/[^?]+`));
    await page.goBack();
    await expect(page).toHaveURL(section.mode === 'all' ? /\/projects\?sort=recent$/ : /page=2/);
    if (teaching) await expect(teachingRows).toHaveCount(section.count);
    else await expect(links).toHaveCount(section.count);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 20);
  });
}
