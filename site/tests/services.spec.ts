import { expect, test } from '@playwright/test';
import { priceText, serviceHref, services } from '../src/data/site';

const menu = '.menu';

test('меню услуг открывается мышью, закрывается кликом мимо и по Esc', async ({ page }) => {
  await page.goto('/');
  const panel = page.locator('.panel');
  await expect(panel).toBeHidden();
  await page.locator(`${menu} summary`).click();
  await expect(panel).toBeVisible();
  await page.mouse.click(5, 700);
  await expect(panel).toBeHidden();

  await page.locator(`${menu} summary`).focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('.panel a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.locator(`${menu} summary`)).toBeFocused();
});

test('выбор услуги на той же странице закрывает меню и показывает её', async ({ page }) => {
  await page.goto('/services/');
  await page.locator(`${menu} summary`).click();
  await page.locator('.panel a[href="/services/#support"]').click();
  await expect(page.locator('.panel')).toBeHidden();
  await expect(page.locator('#support h3')).toBeInViewport();
});

for (const [width, height] of [[320, 568], [390, 664], [768, 1024], [896, 700], [1024, 680], [1440, 800]] as const) {
  test(`открытое меню помещается на ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.locator(`${menu} summary`).click();
    const box = (await page.locator('.panel').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.locator('.panel').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
    const last = page.locator('.more a:visible').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
  });
}

test('меню открывается без JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('http://localhost:4322/');
  await page.locator(`${menu} summary`).click();
  await expect(page.locator('.panel')).toBeVisible();
});

test('цены в меню, на главной и на странице услуг совпадают', async ({ page }) => {
  await page.goto('/');
  for (const s of services) {
    await expect(page.locator(`.panel a[href="${serviceHref(s)}"] small`)).toHaveText(priceText(s));
    if (s.home) await expect(page.locator('#prices li', { hasText: s.title }).first()).toContainText(priceText(s));
  }
  await page.goto('/services/');
  for (const s of services) await expect(page.locator(`#${s.id} .price`)).toContainText(priceText(s));
});

test('кнопка услуги открывает Telegram с готовым сообщением', async ({ page }) => {
  await page.goto('/services/');
  const href = await page.locator('#card .button').getAttribute('href');
  expect(new URL(href!).searchParams.get('text')).toBe('Здравствуйте! Интересует сайт-визитка');
});

test('меню открывается при наведении и закрывается с задержкой', async ({ page }) => {
  await page.goto('/');
  const panel = page.locator('.panel');
  await page.locator(`${menu} summary`).hover();
  await expect(panel).toBeVisible();
  // Щелчок по пункту под курсором меню не закрывает
  await page.locator(`${menu} summary`).click();
  await expect(panel).toBeVisible();
  // Курсор ненадолго вышел и вернулся на панель
  await page.mouse.move(640, 780);
  await page.waitForTimeout(150);
  await expect(panel).toBeVisible();
  await page.locator('.panel a').first().hover();
  await page.waitForTimeout(600);
  await expect(panel).toBeVisible();
  await page.mouse.move(640, 780);
  await expect(panel).toBeHidden({ timeout: 1500 });
});

test('на телефоне меню открывается и закрывается касанием', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto('http://localhost:4322/');
  await page.locator(`${menu} summary`).tap();
  await expect(page.locator('.panel')).toBeVisible();
  await page.waitForTimeout(600);
  await expect(page.locator('.panel')).toBeVisible();
  await page.locator(`${menu} summary`).tap();
  await expect(page.locator('.panel')).toBeHidden();
});

test('Checkblade стоит примером у визитки, а не у личного кабинета', async ({ page }) => {
  await page.goto('/services/');
  await expect(page.locator('#card .actions')).toContainText('Пример: Checkblade');
  await expect(page.locator('#cabinet .actions')).not.toContainText('Checkblade');
  await expect(page.locator('#cabinet .actions')).toContainText('Пример: EasyMusic');
});
