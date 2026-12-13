// Не пропускает в публикацию черновик: npm run build && npm run check:ready
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const FORBIDDEN = ['class="draft"', 'content="noindex"', 'example.ru', 't.me/username', 'localhost', 'Фамилия'];
const problems = [];
for (const file of readdirSync('dist', { recursive: true })) {
  if (!/\.(html|xml|txt)$/.test(file)) continue;
  const text = readFileSync(join('dist', file), 'utf8');
  for (const word of FORBIDDEN) if (text.includes(word)) problems.push(`${file}: ${word}`);
}
if (problems.length) {
  console.error(`К публикации не готово:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('Готово к публикации');
