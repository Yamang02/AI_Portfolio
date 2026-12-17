import { expect, test } from '@playwright/test';

test('header, navigation underline and single-width brand typography are stable', async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === 'narrow';
  await page.goto('/resume');
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.fonts.check('700 16px REATICFixed');
  });

  const header = page.locator('header').first();
  await expect(header).toHaveCSS('height', narrow ? '89px' : '45px');
  const background = await header.evaluate((element) => getComputedStyle(element).backgroundColor);
  const alpha = background.match(/\/\s*([0-9.]+)\s*\)?$/)?.[1];
  expect(alpha).toBeDefined();
  expect(Number(alpha)).toBeGreaterThan(0);
  expect(Number(alpha)).toBeLessThan(1);
  await expect(header).toHaveCSS('backdrop-filter', /blur\(16px\)/);
  await expect(header).toHaveCSS('border-bottom-width', '1px');
  await expect(header).toHaveCSS('border-bottom-color', 'rgb(227, 232, 234)');

  const nav = page.getByRole('navigation', { name: '주 메뉴' });
  const current = nav.getByRole('link', { name: '이력' });
  await expect(current).toHaveCSS('color', 'rgb(56, 104, 75)');
  expect((await current.boundingBox())?.height).toBe(44);
  const label = current.locator('span');
  expect(await label.evaluate((element) => getComputedStyle(element, '::after').borderBottomWidth)).toBe('2px');
  expect(await label.evaluate((element) => getComputedStyle(element, '::after').borderBottomColor)).toBe('rgb(56, 104, 75)');
  const underlineGap = await (async () => {
    const textBox = await label.boundingBox();
    const lineTop = await label.evaluate((element) => {
      const style = getComputedStyle(element, '::after');
      return element.getBoundingClientRect().bottom - Number.parseFloat(style.bottom) - Number.parseFloat(style.borderBottomWidth);
    });
    const screenshot = await page.screenshot({ clip: textBox! });
    const ink = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let lastInkRow = -1;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const offset = (y * canvas.width + x) * 4;
          const red = pixels[offset] ?? 0;
          const green = pixels[offset + 1] ?? 0;
          const blue = pixels[offset + 2] ?? 0;
          const alpha = pixels[offset + 3] ?? 0;
          if (alpha > 0 && green - red > 12 && green - blue > 5) {
            lastInkRow = y;
            break;
          }
        }
      }
      return lastInkRow;
    }, screenshot.toString('base64'));
    return lineTop - (textBox!.y + ink + 1);
  })();
  console.log(`Current navigation underline ink gap (${testInfo.project.name}): ${underlineGap}px`);
  expect(Math.abs(underlineGap - 4)).toBeLessThanOrEqual(1);
  const inactive = nav.getByRole('link', { name: '프로젝트' });
  await inactive.hover();
  await expect(inactive).toHaveCSS('text-decoration-line', 'none');
  await expect(inactive).toHaveCSS('color', 'rgb(56, 104, 75)');

  const brand = page.getByRole('link', { name: '야망록', exact: true });
  await expect(brand).toBeVisible();
  await expect(brand).toHaveText('야망록');
  await expect(brand.locator('span')).toHaveCount(0);
  await expect(brand).toHaveCSS('font-family', /REATICFixed/);
  await expect(brand).toHaveCSS('font-weight', '700');
  await expect(brand).toHaveCSS('color', 'rgb(30, 36, 39)');
  await expect(brand).toHaveCSS('font-size', '20px');
  const navFirst = nav.getByRole('link').first();
  const firstNavX = await navFirst.evaluate((element) => element.getBoundingClientRect().x);
  await brand.hover();
  expect(await navFirst.evaluate((element) => element.getBoundingClientRect().x)).toBe(firstNavX);
  await brand.focus();
  expect(await navFirst.evaluate((element) => element.getBoundingClientRect().x)).toBe(firstNavX);
});

test('brand has no stretch animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/resume');
  const brand = page.getByRole('link', { name: '야망록', exact: true });
  await brand.hover();
  await expect(brand.locator('span')).toHaveCount(0);
  await expect(brand).toHaveAccessibleName('야망록');
});
