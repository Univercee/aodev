import { expect, test, type Page } from '@playwright/test';

/** Вместо настоящего tag.js — пустой ответ; запоминаем обращения к Яндексу */
async function watch(page: Page) {
  const calls: string[] = [];
  await page.route(/yandex/, (route) => {
    calls.push(route.request().url());
    return route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  return calls;
}
/** На главной плашка ждёт первой прокрутки */
const scroll = (page: Page) => page.evaluate(() => scrollTo({ top: 60, behavior: 'instant' }));
const queue = (page: Page) =>
  page.evaluate(() => ((window as unknown as { ym?: { a: unknown[][] } }).ym?.a ?? []).map((c) => c.slice(1, 3)));
const box = (page: Page) => page.getByRole('region', { name: 'Согласие на аналитику' });

test('до выбора и после отказа запросов к Яндексу нет', async ({ page }) => {
  const calls = await watch(page);
  await page.goto('/');
  await expect(box(page)).toBeHidden();
  await scroll(page);
  await expect(box(page)).toBeVisible();
  await page.getByRole('slider', { name: /^Секций/ }).press('ArrowRight');
  await page.getByRole('button', { name: 'Отказаться' }).click();
  await expect(box(page)).toBeHidden();
  await page.goto('/cases/faers/');
  await expect(box(page)).toBeHidden();
  expect(calls).toEqual([]);
});

test('после согласия счётчик загружается и получает цели, отзыв его выключает', async ({ page }) => {
  const calls = await watch(page);
  await page.goto('/');
  await scroll(page);
  await page.getByRole('button', { name: 'Разрешить' }).click();
  await expect.poll(() => calls.length).toBe(1);
  expect(calls[0]).toBe('https://mc.yandex.ru/metrika/tag.js');

  await page.getByRole('slider', { name: /^Секций/ }).press('ArrowRight');
  await page.evaluate(() => {
    document.addEventListener('click', (e) => e.preventDefault(), true);
    document.querySelector<HTMLElement>('a[href^="https://t.me/"]')!.click();
    document.querySelector<HTMLElement>('a[href^="mailto:"]')!.click();
  });
  const sent = await queue(page);
  expect(sent[0]).toEqual(['init', expect.objectContaining({ webvisor: false })]);
  for (const goal of ['calculator', 'telegram', 'email']) expect(sent).toContainEqual(['reachGoal', goal]);

  await page.goto('/privacy/');
  await expect(box(page)).toBeHidden();
  expect(calls).toHaveLength(2);

  await page.evaluate(() => {
    document.cookie = '_ym_uid=1; path=/';
    localStorage.setItem('_ym_uid', '1');
  });
  await page.goto('/cookies/');
  await expect(box(page)).toBeHidden();
  await page.getByRole('button', { name: 'Дать или отозвать согласие' }).click();
  await expect(page.getByRole('button', { name: 'Разрешить' })).toBeFocused();
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Отказаться' }).click()]);
  expect(await page.evaluate(() => [document.cookie, localStorage.getItem('_ym_uid')])).toEqual(['', null]);
  expect(calls).toHaveLength(3);
});

for (const width of [320, 1440]) {
  test(`плашка помещается и не закрывает заголовок на ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    for (const path of ['/cases/faers/', '/cookies/', '/privacy/']) {
      await page.goto(path);
      const b = (await box(page).boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(width);
      const h1 = (await page.locator('h1').boundingBox())!;
      expect(h1.y + h1.height, path).toBeLessThan(b.y);
      const glued = (await page.locator('body').innerHTML()).match(/[а-яё.,:]<a[^>]*>[^<]*/gi);
      expect(glued, path).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    }
  });
}
