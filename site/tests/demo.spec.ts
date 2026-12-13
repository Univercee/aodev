import { expect, test } from '@playwright/test';

for (const name of ['invest', 'easymusic']) {
  for (const width of [390, 1440]) {
    test(`демо ${name} на ${width} px: сцена есть, чужих запросов, ошибок и мёртвых ссылок нет`, async ({ page, baseURL }) => {
      test.setTimeout(90_000);
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
      page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
      page.on('request', (r) => /^https?:/.test(r.url()) && !r.url().startsWith(baseURL!) && problems.push(r.url()));
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/demo/${name}/`);
      await expect(page.locator('.loader')).toHaveCount(0, { timeout: 40_000 });
      if (name === 'invest') await expect(page.locator('.journey.has-webgl')).toHaveCount(1);
      else await expect(page.locator('canvas#scene')).toHaveCount(1);
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

      const hrefs = await page.locator('a').evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
      for (const href of new Set(hrefs)) {
        if (href === '#demo') continue;
        if (href.startsWith('#')) await expect(page.locator(href), href).toHaveCount(1);
        else expect(href).toBe('/#sites-3d');
      }
      await page.locator('a[href="#demo"]').first().dispatchEvent('click');
      await expect(page.locator('.demo-toast')).toHaveText('В демо только главная страница');
      expect(page.url()).toBe(`${baseURL}/demo/${name}/`);
      expect(problems).toEqual([]);
    });
  }

  test(`демо ${name} читается без WebGL`, async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = (() => null) as never;
    });
    await page.goto(`/demo/${name}/`);
    await expect(page.locator('.loader')).toHaveCount(0, { timeout: 40_000 });
    await expect(page.locator('h1')).toBeVisible();
  });
}

test('ролики грузятся только у раздела, останавливаются кнопкой', async ({ page }) => {
  const videos: string[] = [];
  page.on('request', (r) => r.url().endsWith('.mp4') && videos.push(r.url()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(videos).toEqual([]);
  await page.locator('#sites-3d').scrollIntoViewIfNeeded();
  const card = page.locator('.demo3d').first();
  await card.scrollIntoViewIfNeeded();
  const button = card.getByRole('button');
  await expect(button).toBeVisible();
  await button.click();
  await expect(button).toHaveAccessibleName(/^Запустить/);
  expect(await card.locator('video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test('при отключённых анимациях остаётся обложка', async ({ page }) => {
  const videos: string[] = [];
  page.on('request', (r) => r.url().endsWith('.mp4') && videos.push(r.url()));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.demo3d').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  expect(videos).toEqual([]);
  await expect(page.locator('.demo3d img').first()).toBeVisible();
});
