import { expect, test } from '@playwright/test';

test('все внутренние ссылки открываются, страницы без прокрутки вбок и ошибок', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const queue = ['/'];
  const seen = new Set<string>();
  while (queue.length) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    seen.add(path);
    expect((await request.get(path)).status(), path).toBe(200);
    for (const width of [320, 360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} на ${width} px`).toBe(0);
      await expect(page.locator('h1'), path).toHaveCount(1);
    }
    for (const href of await page.locator('a[href^="/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')!))) {
      // Демо с 3D проверяет demo.spec.ts
      if (!href.startsWith('/demo/')) queue.push(href.split('#')[0] || '/');
    }
  }
  expect([...seen].filter((p) => p.startsWith('/cases/'))).toHaveLength(5);
  expect(errors).toEqual([]);
});

test('все пункты меню ведут на существующие страницы и якоря', async ({ page }) => {
  await page.goto('/cases/faers/');
  const links = await page.locator('header nav a').evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
  expect(new Set(links).size).toBe(14);
  for (const href of new Set(links)) {
    expect((await page.goto(href.split('#')[0]!))!.status(), href).toBe(200);
    const id = href.split('#')[1];
    if (id) await expect(page.locator(`#${id}`), href).toHaveCount(1);
  }
});
