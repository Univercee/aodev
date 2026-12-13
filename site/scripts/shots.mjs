// Снимки работ для карточек и кейсов: node scripts/shots.mjs [папка] [начало имени]
// Checkblade снимается с локальной сборки: CHECKBLADE_URL (по умолчанию http://127.0.0.1:4801).
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const [out = 'src/assets/shots', only = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const CHECKBLADE = process.env.CHECKBLADE_URL ?? 'http://127.0.0.1:4801';

const acceptCookies = async (page) => {
  await page.getByText('OK', { exact: true }).first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(800);
};
const shots = [
  {
    name: 'faers-calculator',
    url: 'https://faers.tech/custom-code/calculator',
    async prepare(page) {
      const pick = async (label, option) => {
        await page.getByText(label, { exact: true }).first().click({ timeout: 5000 });
        await page.waitForTimeout(500);
        await page.getByText(option, { exact: true }).last().click({ timeout: 5000 });
        await page.waitForTimeout(700);
      };
      await pick('Country', 'United Arab Emirates').catch((e) => console.log('  страна:', e.message.split('\n')[0]));
      await page.getByText('Per Year', { exact: true }).first().click({ timeout: 5000 }).catch(() => {});
      await page.evaluate(() => window.scrollTo(0, 470));
      await page.waitForTimeout(2000);
    },
  },
  { name: 'faers-configurator', url: 'https://faers.tech/custom-code/configurator', wait: 9000 },
  { name: 'colibri-home', url: 'https://colibritiles.ru/', prepare: acceptCookies },
  { name: 'colibri-catalog', url: 'https://colibritiles.ru/catalog/category-keramogranit/', prepare: acceptCookies },
  { name: 'checkblade-home', url: `${CHECKBLADE}/index.ru.html?lang=ru` },
  {
    name: 'checkblade-analysis',
    url: `${CHECKBLADE}/index.ru.html?lang=ru`,
    async prepare(page) {
      await page.getByText('Разобрать партию').first().click();
      await page.waitForTimeout(5000);
    },
  },
];

const browser = await chromium.launch();
for (const s of shots.filter((x) => x.name.startsWith(only))) {
  for (const [kind, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.5, locale: 'ru-RU' });
    try {
      await page.goto(s.url, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(s.wait ?? 4000);
      await s.prepare?.(page);
      await page.screenshot({ path: `${out}/${s.name}-${kind}.png` });
      console.log('готово:', s.name, kind);
    } catch (e) {
      console.log('ошибка:', s.name, kind, e.message.split('\n')[0]);
      process.exitCode = 1;
    }
    await page.close();
  }
}
await browser.close();
