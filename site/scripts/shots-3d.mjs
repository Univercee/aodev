// Ролики и обложки для раздела «Сайты с 3D»: node scripts/shots-3d.mjs [invest|easymusic]
// Снимает готовые демо из public/demo по кадрам, время на странице идёт по командам скрипта,
// поэтому ролик плавный на любом компьютере. Нужны ffmpeg и видеокарта.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const FPS = 30;
const PORT = 4345;
const OUT = 'src/assets/demo';
/** Отрезки ролика: прокрутка в высотах окна и длительность в секундах */
const CLIPS = {
  invest: [{ from: 0, to: 1.15, hold: 0.8, time: 4.6 }, { from: 3.72, to: 4.75, hold: 0.3, time: 3.2 }],
  easymusic: [{ from: 0, to: 0.95, hold: 1.2, time: 4.4 }, { from: 8, to: 9.6, hold: 0, time: 3 }],
};

const only = process.argv[2];
const server = spawn(process.execPath, ['scripts/serve.mjs', 'public', String(PORT)], { stdio: 'inherit' });
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
mkdirSync(OUT, { recursive: true });
try {
  for (const [name, clips] of Object.entries(CLIPS)) {
    if (only && only !== name) continue;
    const frames = mkdtempSync(join(tmpdir(), 'shots-3d-'));
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.clock.install();
    await page.goto(`http://localhost:${PORT}/demo/${name}/`);
    await page.addStyleTag({ content: '.demo, .cursor-dot, .cursor-ring, .grain { display: none !important; }' });
    // Загрузка и появление первого экрана: модели грузятся в настоящем времени, анимации по часам страницы
    for (let i = 0; i < 80; i += 1) {
      await page.clock.runFor(100);
      await page.waitForTimeout(60);
    }
    // Переходы CSS идут в настоящем времени, а кадр снимается дольше, чем показывается
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.15 });

    let n = 0;
    for (const [k, c] of clips.entries()) {
      const scroll = (v) => page.evaluate((y) => window.scrollTo(0, y * innerHeight), v);
      if (k) {
        await scroll(c.from);
        await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
        for (let i = 0; i < 60; i += 1) await page.clock.runFor(50);
        await page.waitForTimeout(1200);
        await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.15 });
      }
      const count = Math.round((c.hold + c.time) * FPS);
      for (let i = 0; i < count; i += 1) {
        const t = Math.max(0, (i / FPS - c.hold) / c.time);
        await scroll(c.from + (c.to - c.from) * t * t * (3 - 2 * t));
        await page.clock.runFor(1000 / FPS);
        await page.screenshot({ path: join(frames, `${String(n).padStart(4, '0')}.png`) });
        n += 1;
      }
    }
    await page.close();
    await sharp(join(frames, '0000.png')).webp({ quality: 88 }).toFile(`${OUT}/${name}.webp`);
    // Картинка для ссылки на демо в мессенджерах
    await sharp(join(frames, '0000.png')).resize(1200, 630).jpeg({ quality: 86 }).toFile(`public/og-${name}.jpg`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(frames, '%04d.png'),
      '-vf', 'scale=960:600:flags=lanczos', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '29', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', `${OUT}/${name}.mp4`]);
    rmSync(frames, { recursive: true, force: true });
    console.log('готово:', name, n, 'кадров');
  }
} finally {
  await browser.close();
  server.kill();
}
