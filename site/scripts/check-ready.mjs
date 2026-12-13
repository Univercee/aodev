// Не пропускает в публикацию черновик: npm run build && npm run check:ready
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const FORBIDDEN = ['class="draft"', 'example.ru', 't.me/username', 'localhost', 'Фамилия'];
// В демо инвестиционного сайта не должно остаться следов заказчика
const CLIENT = /zakh|faers|kilifi|silicon oasis|al ghail|khaimah|585\s?3307|PP ?Mori/i;
const problems = [];
for (const file of readdirSync('dist', { recursive: true })) {
  const demo = /^demo[\\/]/.test(file);
  if (demo && /\.(html|js|css|json|svg|glb|jpg|webp|avif)$/.test(file)) {
    const found = readFileSync(join('dist', file), 'latin1').match(CLIENT);
    if (found) problems.push(`${file}: ${found[0]}`);
  }
  if (!/\.(html|xml|txt)$/.test(file)) continue;
  const text = readFileSync(join('dist', file), 'utf8');
  if (demo && file.endsWith('.html') && !text.includes('content="noindex"')) problems.push(`${file}: демо открыто для поисковиков`);
  if (!demo && file !== '404.html' && text.includes('content="noindex"')) problems.push(`${file}: закрыт от поисковиков`);
  for (const word of FORBIDDEN) if (text.includes(word)) problems.push(`${file}: ${word}`);
}
if (problems.length) {
  console.error(`К публикации не готово:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('Готово к публикации');
