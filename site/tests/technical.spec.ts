import { expect, test } from '@playwright/test';
import { priceText, services } from '../src/data/site';

test('robots.txt и карта сайта ссылаются на существующие страницы', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  const map = robots.match(/^Sitemap: https:\/\/aodev\.ru(.+)$/m)![1]!;
  expect(robots).not.toContain('Disallow: /');
  const index = await (await request.get(map)).text();
  expect(await (await request.get('/sitemap.xml')).text()).toBe(index);
  for (const [, child] of index.matchAll(/<loc>https:\/\/aodev\.ru([^<]+)/g)) {
    const urls = [...(await (await request.get(child!)).text()).matchAll(/<loc>https:\/\/aodev\.ru([^<]*)/g)];
    expect(urls.length).toBeGreaterThan(0);
    for (const [, path] of urls) expect((await request.get(path || '/')).status(), path).toBe(200);
    expect(urls.some(([, path]) => path!.includes('/demo/') || path!.includes('404'))).toBe(false);
  }
});

test('в llms.txt все услуги с ценами, а ссылки открываются', async ({ request }) => {
  const text = await (await request.get('/llms.txt')).text();
  expect(text).toMatch(/^\uFEFF# aodev\n\n> /);
  for (const s of services) expect(text).toContain(`${priceText(s).replaceAll('\u00a0', ' ')}, ${s.term}`);
  const links = [...text.matchAll(/\]\(https:\/\/aodev\.ru([^)]+)\)/g)].map((m) => m[1]!);
  expect(links.length).toBeGreaterThan(15);
  for (const link of links) {
    const [path, id] = link.split('#');
    const res = await request.get(path!);
    expect(res.status(), link).toBe(200);
    if (id) expect(await res.text(), link).toContain(`id="${id}"`);
  }
});
