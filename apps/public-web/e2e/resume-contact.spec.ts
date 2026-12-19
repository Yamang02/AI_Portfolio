import { expect, test } from '@playwright/test';

test('resume header places the introduction and contact links in the intended order', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';
  await page.goto('/resume');
  const contacts = page.locator('[class*="links"]').first();
  await expect(contacts.getByRole('link', { name: '프로필' })).toBeVisible();
  await expect(contacts.getByRole('link', { name: 'GitHub' })).toContainText('GitHub');
  await expect(contacts.getByRole('link', { name: 'LinkedIn' })).toContainText('LinkedIn');
  const links = contacts.locator(':scope > a');
  await expect(links).toHaveCount(3);
  await expect(links.nth(0)).toHaveAttribute('aria-label', '프로필');
  await expect(links.nth(1)).toContainText('GitHub');
  await expect(links.nth(2)).toContainText('LinkedIn');
  await expect(contacts.getByRole('button', { name: '메일 보내기' })).toHaveCount(0);
  await expect(contacts.locator('[class*="printAddress"]')).toHaveCount(3);
  await expect(page.locator('[class*="printEmail"]')).toHaveCount(0);
  for (const address of await page.locator('[class*="printAddress"]').all()) await expect(address).toBeHidden();
  const summary = page.locator('[class*="summary"]').first();
  const [contactBox, summaryBox] = await Promise.all([contacts.boundingBox(), summary.boundingBox()]);
  if (narrow) expect(contactBox!.y).toBeGreaterThan(summaryBox!.y + summaryBox!.height);
  const entries = links;
  if (narrow) {
    for (let index = 1; index < await entries.count(); index++) {
      const [before, after] = await Promise.all([entries.nth(index - 1).boundingBox(), entries.nth(index).boundingBox()]);
      if (Math.abs(before!.y - after!.y) < 1) expect(Math.abs(after!.x - before!.x - before!.width - 16)).toBeLessThanOrEqual(1);
      else expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(48);
    }
  }
  let commonFontSize = '';
  let commonColor = '';
  for (const entry of await entries.all()) {
    const [fontSize, color] = await Promise.all([
      entry.evaluate((element) => getComputedStyle(element).fontSize),
      entry.evaluate((element) => getComputedStyle(element).color),
    ]);
    if (!commonFontSize) commonFontSize = fontSize;
    if (!commonColor) commonColor = color;
    expect(fontSize).toBe(commonFontSize);
    expect(color).toBe(commonColor);
    await entry.hover();
    await expect(entry).toHaveCSS('text-decoration-line', 'none');
    const primaryColor = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--ds-color-action-primary-default)';
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });
    await expect(entry).toHaveCSS('color', primaryColor);
  }

  const html = await (await page.request.get('/resume')).text();
  expect(html).not.toContain('hello@example.com');
  await page.emulateMedia({ colorScheme: 'dark' });
  for (const address of await page.locator('[class*="printAddress"]').all()) await expect(address).toBeHidden();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ media: 'print' });
  await expect(contacts.getByText('(github.com/example)', { exact: false })).toBeVisible();
  await expect(contacts.getByText('(yamang02.com)', { exact: false })).toBeVisible();
});

test('resume header aligns its columns at wide widths and stacks the introduction at narrow widths', async ({ page }) => {
  await page.goto('/resume');
  const contacts = page.locator('[class*="links"]').first();
  const name = page.locator('main h2').first();
  const headline = name.locator('..').locator('p');
  const avatar = page.locator('[class*="avatar"]');
  const summary = page.locator('[class*="summary"]').first();
  const tableHeader = page.locator('main section').first().locator('[class*="columnHeader"]').first();
  const organizationColumn = tableHeader.locator('> span').nth(2);

  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 1000 });
    const [identityBox, nameBox, headlineBox, contactBox, summaryBox, avatarBox, organizationBox] = await Promise.all([
      name.locator('..').boundingBox(), name.boundingBox(), headline.boundingBox(), contacts.boundingBox(), summary.boundingBox(), avatar.boundingBox(), organizationColumn.boundingBox(),
    ]);
    expect(Math.abs(contactBox!.x - organizationBox!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(nameBox!.x - avatarBox!.x - avatarBox!.width - 32)).toBeLessThanOrEqual(2);
    expect(identityBox!.x + identityBox!.width).toBeLessThanOrEqual(contactBox!.x);
    expect(summaryBox!.x + summaryBox!.width).toBeLessThanOrEqual(contactBox!.x);
    expect(summaryBox!.y - (headlineBox!.y + headlineBox!.height)).toBeLessThanOrEqual(20);
  }

  for (const width of [800, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    const [summaryBox, avatarBox, contactBox] = await Promise.all([
      summary.boundingBox(), avatar.boundingBox(), contacts.boundingBox(),
    ]);
    expect(summaryBox!.y).toBeGreaterThan(avatarBox!.y + avatarBox!.height);
    expect(Math.abs(summaryBox!.x - avatarBox!.x)).toBeLessThanOrEqual(1);
    expect(contactBox!.y).toBeGreaterThan(summaryBox!.y + summaryBox!.height);
  }
});

test('resume timeline places education and certifications after work', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.locator('main section > div:first-child h2')).toHaveText(['경력', '학력', '자격', '주요 프로젝트', '전체 이력']);
  await expect(page.locator('#certifications > div:last-child > div')).toHaveCount(2);
});
