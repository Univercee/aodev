import { expect, test } from '@playwright/test';
import sharp from 'sharp';

test('у каждой страницы из карты сайта верные метатеги, картинка и разметка', async ({ page, request }) => {
  const map = await (await request.get('/sitemap-0.xml')).text();
  const paths = [...map.matchAll(/<loc>https:\/\/aodev\.ru([^<]*)/g)].map((m) => m[1] || '/');
  expect(paths).toHaveLength(12);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    const meta = (key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`).getAttribute('content');
    const title = await page.title();
    const description = (await meta('description'))!;
    expect(title.length, `${path}: ${title}`).toBeLessThanOrEqual(65);
    expect(description.length, `${path}: ${description}`).toBeGreaterThan(80);
    expect(description.length, `${path}: ${description}`).toBeLessThanOrEqual(170);
    titles.add(title);
    descriptions.add(description);
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(`https://aodev.ru${path}`);
    expect(await meta('og:url')).toBe(`https://aodev.ru${path}`);
    expect(await meta('og:title')).toBe(title);
    await expect(page.locator('meta[name=robots]')).toHaveCount(0);

    // Astro убирает пробел, если текст и ссылка на разных строках
    expect((await page.locator('body').innerHTML()).match(/[а-яё.,:]<a[^>]*>[^<]*/gi), path).toBeNull();

    const image = new URL((await meta('og:image'))!);
    expect(image.origin).toBe('https://aodev.ru');
    const size = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }, image.pathname);
    expect(size, `${path}: ${image.pathname}`).toEqual([1200, 630]);

    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    const ids = ld['@graph'].map((n: { '@id'?: string }) => n['@id']);
    const refs = [...JSON.stringify(ld).matchAll(/\{"@id":"([^"]+)"\}/g)].map((m) => m[1]);
    for (const ref of refs) expect(ids, path).toContain(ref);
  }
  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
});

for (const name of ['invest', 'easymusic']) {
  test(`ссылка на демо ${name} показывает свою картинку и описание`, async ({ request }) => {
    const html = await (await request.get(`/demo/${name}/`)).text();
    const meta = (key: string) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
    expect(meta('og:title')).toContain('3D');
    expect(html).toContain(`<title>${meta('og:title')}</title>`);
    expect(meta('og:description')).toBe(meta('description'));
    expect(meta('og:url')).toBe(`https://aodev.ru/demo/${name}/`);
    expect(meta('og:image')).toBe(`https://aodev.ru/og-${name}.jpg`);
    const { width, height } = await sharp(await (await request.get(`/og-${name}.jpg`)).body()).metadata();
    expect([width, height]).toEqual([1200, 630]);
  });
}

test('страница 404 закрыта от поисковиков, иконки на месте', async ({ page, request }) => {
  const res = await page.goto('/net-takoy/');
  expect(res!.status()).toBe(404);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  for (const href of await page.locator('link[rel*=icon]').evaluateAll((l) => l.map((x) => x.getAttribute('href')!))) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
});

test('у всех картинок есть alt и title', async ({ page }) => {
  for (const path of ['/', '/services/calculator/', '/services/3d/', '/services/telegram-bot/', '/cases/faers/', '/cases/colibri/', '/cases/checkblade/', '/cases/easymusic/', '/cases/crm-bot/']) {
    await page.goto(path);
    const images = await page.locator('img').evaluateAll((all) =>
      all.map((i) => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt'), title: i.getAttribute('title') })));
    for (const i of images) {
      expect(i.alt, `${path} ${i.src}`).toBeTruthy();
      expect(i.title, `${path} ${i.src}`).toBeTruthy();
    }
  }
});
