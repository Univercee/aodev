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
  await page.getByRole('slider', { name: /^Секций/ }).focus();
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
  const slider = page.getByRole('slider', { name: /^Секций/ });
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

test('шапка на любой ширине в одну строку, между частями есть просвет', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 360, 368, 369, 390, 544, 560, 896, 897, 1000, 1100, 1216, 1217, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    const boxes = (await page.locator('header .name, header summary, header .section-link, header .write').evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        const p = parseFloat(getComputedStyle(e).paddingLeft);
        return { left: r.left + p, right: r.right - p, height: r.height - 2 * p, width: r.width };
      }).filter((r) => r.width > 0).sort((a, b) => a.left - b.left).map((r) => ({ left: r.left, right: r.right, height: r.height })),
    ));
    for (const [i, box] of boxes.entries()) {
      expect(box.height, `${width} px`).toBeLessThan(32);
      if (i) expect(box.left - boxes[i - 1].right, `${width} px`).toBeGreaterThanOrEqual(12);
    }
    expect(boxes.at(-1)!.right, `${width} px`).toBeLessThanOrEqual(width);
  }
});

for (const [width, height] of [[1280, 600], [1366, 640], [1440, 770], [1920, 950], [1024, 680], [820, 1060], [412, 760], [390, 664], [375, 560], [360, 640]]) {
  test(`весь калькулятор виден сразу на ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('.consent')).toBeHidden();
    // На самых низких телефонах сноска и пример уходят под край, цена и кнопка остаются
    const note = height < 600 ? [] : ['.note', '.example'];
    for (const part of ['h1', '.rack', '.controls', '.sum', '.demo .button', ...note]) {
      const box = (await page.locator(part).first().boundingBox())!;
      expect(box.y, part).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, part).toBeLessThanOrEqual(height);
    }
    for (const h of await page.locator('.field label').evaluateAll((l) => l.map((x) => x.getBoundingClientRect().height))) expect(h).toBeLessThan(30);
  });
}

test('подпись цены не переносится на узком экране даже при самой большой сумме', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  for (const slider of await page.getByRole('slider').all()) await slider.press('End');
  await page.locator('.sum').scrollIntoViewIfNeeded();
  const box = (await page.locator('.sum > span').boundingBox())!;
  expect(box.height).toBeLessThan(24);
});

test('карточки в «Других работах» стоят в столбик и одного размера', async ({ page }) => {
  await page.goto('/');
  const boxes = await page.locator('#works .cover').evaluateAll((all) =>
    all.map((e) => e.getBoundingClientRect()).map((r) => ({ x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height) })));
  expect(boxes).toHaveLength(3);
  for (const b of boxes) {
    expect(b.x).toBe(boxes[0]!.x);
    expect(b.w).toBe(boxes[0]!.w);
  }
  if (page.viewportSize()!.width > 544) for (const b of boxes) expect(Math.abs(b.h - boxes[0]!.h)).toBeLessThanOrEqual(1);
});
