// Иконки из public/favicon.svg: node scripts/icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const svg = readFileSync('public/favicon.svg', 'utf8');
const png = (source, size) => sharp(Buffer.from(source), { density: 72 * (size / 32) }).resize(size, size).png().toBuffer();

// iOS сам скругляет углы, поэтому фон без скругления
writeFileSync('public/apple-touch-icon.png', await png(svg.replace(' rx="7"', ''), 180));
// Такой размер просит Яндекс для поисковой выдачи
writeFileSync('public/favicon-120.png', await png(svg, 120));

const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(svg, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(images[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
writeFileSync('public/favicon.ico', Buffer.concat([head, ...images]));
