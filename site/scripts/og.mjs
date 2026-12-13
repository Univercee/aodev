// Картинка для ссылок в мессенджерах: npm run build && npm run preview -- --port 4322, затем node scripts/og.mjs
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(process.argv[2] ?? 'http://localhost:4322/');
await page.addStyleTag({
  content: `.draft, header, .controls, .result, .intro p { display: none !important }
    .hero { height: 630px } .wrap { padding-inline: 64px !important }
    .stage { height: 630px; padding: 48px 64px !important; align-items: center;
      grid-template: 'intro rack' 1fr / 1fr 1.15fr !important }
    h1 { font-size: 64px !important }
    .intro::after { content: 'Калькуляторы и каталоги для производителей. aodev.ru'; display: block; margin-top: 28px; font-size: 26px }`,
});
await page.waitForTimeout(500);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
