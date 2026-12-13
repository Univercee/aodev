// Astro оставляет в готовой папке служебные файлы, на сайте они не нужны
import { readdirSync, rmSync } from 'node:fs';

const out = new URL('../../site/public/demo/invest/', import.meta.url);
for (const name of readdirSync(out)) if (/^content-.*\.mjs$/.test(name)) rmSync(new URL(name, out));
