// Снимки EasyMusic с временной локальной копии. В папке EasyMusic:
//   docker compose -p em-shots --env-file .env.example up -d --build
//   docker compose -p em-shots --env-file .env.example down -v --rmi local   (после съёмки)
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'src/assets/shots';
const BASE = 'http://localhost:8080';
const COURSE = 'easymusic/solfeggio-basics';
const options = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: 'ru-RU' };
const browser = await chromium.launch();
const snap = async (page, name) => {
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${out}/${name}-desktop.png` });
  console.log('готово:', name);
};

const guest = await (await browser.newContext(options)).newPage();
await guest.goto(`${BASE}/ru/`);
await snap(guest, 'easymusic-home');
await guest.goto(`${BASE}/${COURSE}/notes-on-the-staff`);
await guest.waitForTimeout(3000);
await guest.evaluate(() => window.scrollTo(0, 260));
await snap(guest, 'easymusic-lesson');

// Учётная запись автора из .env.example; при первом запуске адрес подтверждается письмом из Mailpit
const author = await (await browser.newContext(options)).newPage();
const { messages } = await (await fetch('http://localhost:8025/api/v1/messages')).json();
const link = messages.find((m) => m.To[0].Address === 'official@example.com')?.Snippet.match(/http\S+verify-email\?token=\S+/)?.[0];
if (link) {
  await author.goto(link);
  await author.waitForTimeout(1500);
}
await author.goto(`${BASE}/login`);
await author.locator('input[type=email]').fill('official@example.com');
await author.locator('input[type=password]').fill('change-me-official');
await author.keyboard.press('Enter');
await author.waitForTimeout(3000);
await author.evaluate(() => localStorage.setItem('easymusic:lang', 'ru'));
await author.goto(`${BASE}/studio/${COURSE}/lessons/notes-on-the-staff`);
await author.waitForTimeout(2500);
await author.getByRole('button', { name: 'Русский', exact: true }).click({ timeout: 5000 });
await snap(author, 'easymusic-editor');
await browser.close();
