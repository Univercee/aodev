import { expect, test } from '@playwright/test';
import { DEFAULT_RACK, LIMITS, LOADS, price, requestText } from '../src/lib/rack';

for (const width of [320, 360, 768, 1440]) {
  test(`нет горизонтальной прокрутки и ошибок на ${width} px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('калькулятор меняет сумму, заявку и чертёж с клавиатуры', async ({ page }) => {
  await page.goto('/');
  const sum = page.locator('[data-sum]');
  const before = await sum.textContent();
  const drawingBefore = await page.locator('.rack').innerHTML();
  await page.getByRole('slider', { name: 'Секций в ряду' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(sum).not.toHaveText(before!);
  await expect(page.locator('[data-request]')).toContainText('3 секции');
  expect(await page.locator('.rack').innerHTML()).not.toBe(drawingBefore);

  const middle = await sum.textContent();
  await page.getByRole('radio', { name: '350' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(sum).not.toHaveText(middle!);
  await expect(page.locator('[data-request]')).toContainText('до 500 кг');
});

test('на телефоне ползунки не сдвигаются при изменении размеров', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const slider = page.getByRole('slider', { name: 'Секций в ряду' });
  const top = (await slider.boundingBox())!.y;
  await slider.evaluate((el: HTMLInputElement) => {
    el.value = '4';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('[data-request]')).toContainText('4 секции');
  expect((await slider.boundingBox())!.y).toBe(top);
});

test('любой параметр на максимуме дороже, чем на минимуме', () => {
  for (const [key, { min, max }] of Object.entries(LIMITS)) {
    expect(price({ ...DEFAULT_RACK, [key]: max }), key).toBeGreaterThan(price({ ...DEFAULT_RACK, [key]: min }));
  }
  const byLoad = LOADS.map((load) => price({ ...DEFAULT_RACK, load }));
  expect([...byLoad].sort((a, b) => a - b)).toEqual(byLoad);
  expect(requestText({ ...DEFAULT_RACK, sections: 1 })).toContain('1 секция');
});
