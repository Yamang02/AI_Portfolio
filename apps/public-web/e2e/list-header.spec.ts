import { expect, test } from '@playwright/test';
import { measureInk } from './support/ink';

test('프로젝트 범례, 조건과 컨트롤', async ({ page }, testInfo) => {
  await page.goto('/projects');
  const legend = page.getByRole('list', { name: '참여 형태 범례' });
  const count = page.locator('main strong').filter({ hasText: /건$/ }).first();
  const card = page.locator('main article').first();
  await expect(legend.locator('li')).toHaveText(['팀', '개인']);
  await expect(card.getByRole('img', { name: '팀' })).toHaveCount(1);
  const sort = page.getByRole('button', { name: /^정렬:/ });
  const filter = page.locator('main button[aria-controls]');
  const visibleGap = await page.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>('main input[placeholder]')!;
    const heading = document.querySelector('main h1')!;
    const inputRect = input.getBoundingClientRect();
    const mirror = document.createElement('span');
    mirror.textContent = input.placeholder;
    Object.assign(mirror.style, { position: 'fixed', left: `${inputRect.left}px`, top: `${inputRect.top}px`,
      height: `${inputRect.height}px`, font: getComputedStyle(input).font, display: 'flex', alignItems: 'center' });
    document.body.append(mirror);
    const range = document.createRange();
    range.selectNodeContents(mirror);
    const placeholderTop = range.getBoundingClientRect().top;
    mirror.remove();
    range.selectNodeContents(heading);
    const headingBottom = range.getBoundingClientRect().bottom;
    const icons = [...document.querySelectorAll('main button[title^="정렬:"] svg, main .controls > button[aria-controls] svg')];
    return Math.min(placeholderTop, ...icons.map((icon) => icon.getBoundingClientRect().top)) - headingBottom;
  });
  expect(Math.abs(visibleGap - 24)).toBeLessThanOrEqual(2);
  for (const button of [sort, filter]) {
    await expect(button.locator('svg')).toBeVisible();
    await expect(button).toHaveAttribute('title', /.+/);
    const label = button.locator('span').last();
    if (testInfo.project.name === 'wide') await expect(label).toBeVisible();
    else await expect(label).toBeHidden();
  }
  if (testInfo.project.name === 'wide') {
    const [l, c, grid] = await Promise.all([legend.boundingBox(), count.boundingBox(), card.locator('..').boundingBox()]);
    expect(Math.abs(l!.x + l!.width - (grid!.x + grid!.width))).toBeLessThanOrEqual(1);
    expect(Math.abs(l!.y + l!.height / 2 - (c!.y + c!.height / 2))).toBeLessThanOrEqual(1);
    const icon = sort.locator('svg');
    const before = await icon.evaluate((e) => getComputedStyle(e).color);
    await sort.hover();
    expect(await icon.evaluate((e) => getComputedStyle(e).color)).not.toBe(before);
    const filterIcon = filter.locator('svg');
    const filterBefore = await filterIcon.evaluate((e) => getComputedStyle(e).color);
    await filter.hover();
    expect(await filterIcon.evaluate((e) => getComputedStyle(e).color)).not.toBe(filterBefore);
    const summary = card.locator('p');
    const color = await summary.evaluate((e) => getComputedStyle(e).color);
    await card.hover();
    expect(await summary.evaluate((e) => getComputedStyle(e).color)).toBe(color);
  }
  await filter.click();
  const options = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '필터' }) : page.locator('main');
  await options.getByRole('checkbox', { name: '팀' }).check();
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '필터 닫기' }).click();
  await expect(filter).toHaveAccessibleName('필터, 1개 적용');
  await expect(filter.locator('[class*="conditionDot"]')).toHaveCount(1);
  await expect(filter).not.toContainText('1');
  const chip = page.getByRole('button', { name: '참여 형태: 팀 조건 해제' });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveText('팀 ×');
  const reset = page.getByRole('button', { name: '조건 모두 해제' });
  await expect(reset).toHaveAttribute('title', '조건 모두 해제');
  await expect(reset.locator('svg')).toHaveAttribute('width', '14');
  await expect(reset.locator('svg')).toHaveAttribute('stroke-width', '2');
  await expect(reset.locator('svg')).toHaveCSS('color', 'rgb(88, 96, 100)');
  const countIndex = await count.evaluate((node) => [...node.parentElement!.children].indexOf(node));
  expect(await reset.evaluate((node) => [...node.parentElement!.children].indexOf(node))).toBe(countIndex + 1);
  expect((await reset.boundingBox())!.width).toBe(44);
  expect((await reset.boundingBox())!.height).toBe(44);
  await expect(count).toHaveText(/건$/);
  if (testInfo.project.name === 'wide') {
    const [resetBox, chipBox] = await Promise.all([reset.boundingBox(), chip.boundingBox()]);
    expect(Math.abs(chipBox!.x - (resetBox!.x + resetBox!.width) - 8)).toBeLessThanOrEqual(1);
  }
  await reset.click();
  await expect(page).toHaveURL('/projects');
  const search = page.getByRole('searchbox', { name: '검색' });
  await search.fill('기록');
  await expect(page).toHaveURL(/search=%EA%B8%B0%EB%A1%9D/);
  const searchChip = page.getByRole('button', { name: '검색어 기록 조건 해제' });
  await expect(searchChip).toHaveText('“기록” ×');
  await searchChip.click();
  await expect(page).toHaveURL('/projects');
});

test('교육 표의 머리와 연도 간격', async ({ page }, testInfo) => {
  await page.addInitScript({ content: `window.__measureInk = ${measureInk.toString()};` });
  await page.goto('/teaching?view=table');
  const table = page.getByRole('table', { name: '교육 목록' });
  const header = table.locator('[role="row"]').first();
  if (testInfo.project.name === 'narrow') {
    await expect(table).toHaveCount(0);
    await expect(page.getByRole('radiogroup', { name: '보기' })).toBeHidden();
  }
  else {
    await expect(header.getByRole('columnheader')).toHaveText(['과정', '주제', '기관', '역할', '']);
    const metrics = await table.evaluate((t) => {
      const header = t.querySelector('[role="row"]')!;
      const row = t.querySelector('[role="rowgroup"] [role="row"]')!;
      const cells = row.children;
      const text = (e: Element) => { const r = document.createRange(); const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        r.selectNode(walker.nextNode()!); return r.getBoundingClientRect(); };
      const heads = [...header.children];
      const years = [...t.querySelectorAll('h2')];
      const firstYearRows = t.querySelector('[role="rowgroup"]')!.querySelectorAll('[role="row"]');
      const rows = [...firstYearRows];
      const lastRow = rows[rows.length - 1]!;
      const hr = header.getBoundingClientRect();
      const ink = (element: Element, line: 'first' | 'last' = 'first') =>
        (window as unknown as Window & { __measureInk: typeof measureInk }).__measureInk(element, line);
      return { height: hr.height, center: text(heads[0]!).top + text(heads[0]!).height / 2 - (hr.top + (hr.height - 1) / 2),
        align: heads.slice(0, 4).map((h, i) => h.getBoundingClientRect().left - cells[i]!.getBoundingClientRect().left),
        first: text(years[0]!).top - hr.bottom, row: ink(cells[0]!).top - ink(years[0]!).bottom,
        between: ink(years[1]!).top - ink(lastRow.children[0]!, 'last').bottom,
        borders: years.map((e) => getComputedStyle(e).borderTopWidth) };
    });
    expect(metrics.height).toBe(32);
    expect(Math.abs(metrics.center)).toBeLessThanOrEqual(1);
    expect(metrics.align.every((v) => Math.abs(v) <= 1)).toBeTruthy();
    expect(Math.abs(metrics.first - 24)).toBeLessThanOrEqual(2);
    expect(Math.abs(metrics.row - 20)).toBeLessThanOrEqual(1);
    expect(Math.abs(metrics.between - 40)).toBeLessThanOrEqual(2);
    expect(metrics.borders.every((v) => v === '0px')).toBeTruthy();
    const title = table.locator('[role="rowgroup"] [role="row"] [class*="tableTitle"]').first();
    const disclosure = table.locator('[role="rowgroup"] [role="row"] button[aria-expanded]').first();
    const color = await title.evaluate((e) => getComputedStyle(e).color);
    await disclosure.hover();
    expect(await title.evaluate((e) => getComputedStyle(e).color)).not.toBe(color);
  }
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const panel = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '분류' }) : page.getByRole('complementary', { name: '분류 패널' });
  await expect(panel.getByLabel(/개인 지도/)).toBeDisabled();
});

test('연재 선택과 검색 크기', async ({ page }, testInfo) => {
  await page.goto('/writing');
  const input = page.getByRole('searchbox', { name: '검색' });
  expect(await input.evaluate((e) => getComputedStyle(e).fontSize)).toBe('16px');
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류' }).click();
  const panel = testInfo.project.name === 'narrow' ? page.getByRole('dialog', { name: '분류' }) : page.getByRole('complementary', { name: '분류 패널' });
  await expect(panel.getByRole('button', { name: '전체', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await panel.getByRole('button', { name: /만드는 과정/ }).click();
  if (testInfo.project.name === 'narrow') await page.getByRole('button', { name: '분류 닫기' }).click();
  await expect(page.getByRole('button', { name: '정렬: 연재 순서' })).toBeDisabled();
});

test('분류 선택 여부와 무관하게 좁은 화면 패널 버튼에 점을 표시하지 않는다', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'narrow');
  for (const path of ['/teaching?type=course', '/writing?series=building']) {
    await page.goto(path);
    const panel = page.getByRole('button', { name: /^분류/ });
    const sort = page.getByRole('button', { name: /^정렬:/ });
    const filter = page.getByRole('button', { name: '필터', exact: true });
    await expect(panel).toHaveAccessibleName('분류');
    await expect(panel.locator('[class*="conditionDot"]')).toHaveCount(0);
    await expect(panel).not.toContainText('1');
    const [p, s, f] = await Promise.all([
      panel.boundingBox(), sort.boundingBox(), filter.boundingBox(),
    ]);
    expect(p!.width).toBeGreaterThanOrEqual(44);
    expect(p!.height).toBeGreaterThanOrEqual(44);
    expect(s!.x - (p!.x + p!.width)).toBeGreaterThanOrEqual(8);
    expect(f!.x - (s!.x + s!.width)).toBeGreaterThanOrEqual(8);
  }
  await page.goto('/projects?participation=team');
  await expect(page.getByRole('button', { name: /^분류/ })).toHaveCount(0);
  const [sort, filter] = await Promise.all([
    page.getByRole('button', { name: /^정렬:/ }).boundingBox(),
    page.getByRole('button', { name: /^필터/ }).boundingBox(),
  ]);
  expect(filter!.x - (sort!.x + sort!.width)).toBeGreaterThanOrEqual(8);
});
