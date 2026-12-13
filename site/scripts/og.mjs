// Картинки для ссылок в мессенджерах: npm run build && node scripts/serve.mjs dist 4322, затем node scripts/og.mjs
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(process.argv[2] ?? 'http://localhost:4322/');
await page.addStyleTag({
  content: `.consent, .draft, header, .controls, .result, .offer { display: none !important }
    .hero { height: 630px } .wrap { padding-inline: 64px !important }
    .stage { height: 630px; padding: 48px 64px !important; align-items: center;
      grid-template: 'intro rack' 1fr / 1fr 1.15fr !important }
    h1 { font-size: 62px !important } .rack { height: 534px !important }
    .intro::after { content: 'Покупатель считает цену и присылает заявку. aodev.ru'; display: block; margin-top: 28px; font-size: 26px }`,
});
await page.waitForTimeout(500);
await page.screenshot({ path: 'public/og.png' });

// Кейс бота: обложки нет, снимаем саму переписку
await page.goto(new URL('/cases/crm-bot/', page.url()).href);
await page.addStyleTag({
  content: `.consent { display: none !important } .chat { position: fixed !important; inset: 0; z-index: 99; padding: 0 !important; font-size: 23px !important }
    .talk { max-width: 800px !important } .msg { width: 640px !important } .msg.own { width: auto !important }`,
});
await page.waitForTimeout(300);
await page.screenshot({ path: 'public/og-bot.png' });

// Услуги: четыре основные с ценами
await page.goto(new URL('/services/', page.url()).href);
const items = await page.locator('#card, #site, #calculator, #bot').evaluateAll((all) =>
  all.map((e) => [e.querySelector('h3').textContent, e.querySelector('.price').firstChild.textContent.trim()]));
await page.evaluate((items) => {
  document.body.innerHTML = `<div style="position:fixed;inset:0;padding:64px 72px;background:#142c80;color:#fff;display:flex;flex-direction:column;justify-content:space-between">
    <h1 style="font-size:72px">Услуги и цены</h1>
    <div>${items.map(([a, b]) => `<p style="display:flex;justify-content:space-between;padding:15px 0;border-top:1px solid #ffffff3d;font-size:33px"><span>${a}</span><b style="font-weight:650;color:#ffd9bf">${b}</b></p>`).join('')}</div>
    <p style="font-size:26px;color:#c9d3f4">aodev.ru</p></div>`;
}, items);
await page.waitForTimeout(300);
await page.screenshot({ path: 'public/og-services.png' });
await browser.close();
