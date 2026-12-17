import { expect, test } from '@playwright/test';

test('resume header orders contact links before the introduction on wide and narrow layouts', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';
  await page.goto('/resume');
  const contacts = page.locator('[class*="links"]').first();
  await expect(contacts.getByRole('link', { name: '프로필' })).toBeVisible();
  await expect(contacts.getByRole('link', { name: 'GitHub' })).toContainText('GitHub');
  await expect(contacts.getByRole('link', { name: 'LinkedIn' })).toContainText('LinkedIn');
  await expect(contacts.getByRole('button', { name: '메일 보내기' })).toBeVisible();
  await expect(contacts.locator('[class*="printAddress"]')).toHaveCount(3);
  for (const address of await page.locator('[class*="printAddress"], [class*="printEmail"]').all()) await expect(address).toBeHidden();
  const name = page.locator('main h2').first();
  const avatar = page.locator('[class*="avatar"]');
  const summary = page.locator('[class*="summary"]').first();
  const headline = page.locator('main h2').first().locator('xpath=following-sibling::p');
  const [nameBox, contactBox, summaryBox, avatarBox] = await Promise.all([
    name.boundingBox(), contacts.boundingBox(), summary.boundingBox(), avatar.boundingBox(),
  ]);
  if (narrow) {
    expect(contactBox!.y).toBeGreaterThanOrEqual(summaryBox!.y + summaryBox!.height);
  } else {
    expect(contactBox!.x).toBeGreaterThanOrEqual(summaryBox!.x + summaryBox!.width);
    for (const box of [nameBox, avatarBox]) expect(Math.abs(box!.y - contactBox!.y)).toBeLessThanOrEqual(2);
    expect(Math.abs(nameBox!.x - (avatarBox!.x + avatarBox!.width) - 32)).toBeLessThanOrEqual(2);
    const headlineBox = await headline.boundingBox();
    expect(summaryBox!.y - (headlineBox!.y + headlineBox!.height)).toBeLessThanOrEqual(20);
  }
  const entries = contacts.locator(':scope > a, :scope > button');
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
  for (const address of await page.locator('[class*="printAddress"], [class*="printEmail"]').all()) await expect(address).toBeHidden();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ media: 'print' });
  await expect(contacts.getByText('(github.com/example)', { exact: false })).toBeVisible();
  await expect(contacts.getByText('(yamang02.com)', { exact: false })).toBeVisible();
  await expect(page.locator('[class*="printEmail"]')).toHaveText('hello@example.com');
});

test('contact dialog validates, copies, reports the disabled sender and restores focus', async ({ page }) => {
  await page.goto('/resume');
  const trigger = page.getByRole('button', { name: '메일 보내기' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: '메일 보내기' });
  await expect(dialog).toBeVisible();
  const dialogBox = await dialog.boundingBox();
  const headingBox = await dialog.getByRole('heading', { name: '메일 보내기' }).boundingBox();
  expect(Math.abs(headingBox!.x - (dialogBox!.x + 24))).toBeLessThanOrEqual(1);
  const close = dialog.getByRole('button', { name: '닫기' });
  await expect(close).toBeFocused();
  await expect(dialog.getByText('hello@example.com')).toBeVisible();
  await expect(dialog.getByRole('button', { name: '메일 주소 복사' })).toBeVisible();
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await dialog.getByRole('button', { name: '메일 주소 복사' }).click();
  await expect(dialog.getByText('복사됨')).toBeVisible();

  const form = dialog.locator('form');
  const submit = form.getByRole('button', { name: '보내기' });
  const primaryBackground = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.backgroundColor = 'var(--ds-color-action-primary-default)';
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  await expect(submit).toHaveCSS('background-color', primaryBackground);
  await submit.click();
  await expect(form.locator(':invalid')).toHaveCount(4);
  await form.locator('[name="name"]').fill('보내는 사람');
  await form.locator('[name="replyEmail"]').fill('sender@example.com');
  await form.locator('[name="subject"]').fill('문의 제목');
  await form.locator('[name="message"]').fill('안녕하세요. 문의 내용을 적습니다.');
  await form.getByRole('button', { name: '보내기' }).click();
  const alert = dialog.getByRole('alert');
  await expect(alert).toContainText('아직 메일을 보낼 수 없습니다. 위 주소로 직접 보내 주세요.');
  const nameLabel = form.locator('label').filter({ hasText: '이름' });
  const emailLabel = form.locator('label').filter({ hasText: '회신 받을 메일' });
  const nameInputBox = await nameLabel.locator('input').boundingBox();
  const emailLabelBox = await emailLabel.boundingBox();
  expect(Math.abs(emailLabelBox!.y - (nameInputBox!.y + nameInputBox!.height) - 16)).toBeLessThanOrEqual(2);
  const submitBox = await form.getByRole('button', { name: '보내기' }).boundingBox();
  const submitText = await form.getByRole('button', { name: '보내기' }).evaluate((button) => {
    const range = document.createRange();
    range.selectNodeContents(button);
    return range.getBoundingClientRect();
  });
  expect(submitText.left - submitBox!.x).toBeGreaterThanOrEqual(14);
  expect(submitBox!.x + submitBox!.width - submitText.right).toBeGreaterThanOrEqual(14);
  const messageInputBox = await form.locator('[name="message"]').boundingBox();
  const alertBox = await alert.boundingBox();
  expect(Math.abs(alertBox!.y - (messageInputBox!.y + messageInputBox!.height) - 8)).toBeLessThanOrEqual(2);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  const secondForm = page.getByRole('dialog', { name: '메일 보내기' }).locator('form');
  await secondForm.locator('[name="website"]').fill('bot');
  await secondForm.getByRole('button', { name: '보내기' }).click();
  await expect(page.getByRole('dialog').getByRole('status')).toContainText('메시지를 보냈습니다.');
  await page.getByRole('dialog').getByRole('button', { name: '닫기' }).click();
  await expect(trigger).toBeFocused();
});

test('resume timeline has certifications immediately after work', async ({ page }) => {
  await page.goto('/resume');
  const sections = page.locator('main section');
  const workIndex = await sections.locator('h2').allTextContents().then((titles) => titles.indexOf('경력'));
  const certIndex = await sections.locator('h2').allTextContents().then((titles) => titles.indexOf('자격'));
  expect(certIndex).toBe(workIndex + 1);
  await expect(page.locator('#certifications > div:last-child > div')).toHaveCount(2);
});
