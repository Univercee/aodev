// Собирает главную страницу EasyMusic для сайта портфолио: node demos/easymusic.mjs
// Берёт последний коммит ../EasyMusic, рабочую папку проекта не меняет. Нужны его node_modules.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const source = resolve(here, '../../EasyMusic');
const out = resolve(here, '../site/public/demo/easymusic');
const tmp = mkdtempSync(join(tmpdir(), 'easymusic-demo-'));
const modules = join(tmp, 'frontend/node_modules');
const FONTS = [['inter', 400], ['inter', 500], ['inter', 600], ['unbounded', 400], ['unbounded', 600], ['unbounded', 800]];
const TITLE = 'EasyMusic, сайт с 3D: демо главной страницы';
const DESCRIPTION = 'Пример сайта с 3D: светящийся нотный стан проходит через всю страницу и отзывается на игру на клавишах.';
const HEAD = `<meta name="robots" content="noindex" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="aodev" />
    <meta property="og:locale" content="ru_RU" />
    <meta property="og:title" content="${TITLE}" />
    <meta property="og:description" content="${DESCRIPTION}" />
    <meta property="og:url" content="https://aodev.ru/demo/easymusic/" />
    <meta property="og:image" content="https://aodev.ru/og-easymusic.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Нотный стан и ноты в 3D, заголовок «Научитесь слышать музыку»" />
    <meta name="twitter:card" content="summary_large_image" />`;

try {
  const tar = join(tmp, 'site.tar');
  execFileSync('git', ['-C', source, 'archive', '-o', tar, 'HEAD', 'frontend/site', 'frontend/src/shared/lib/locales.ts', 'frontend/public/favicon.svg']);
  execFileSync('tar', ['-xf', 'site.tar'], { cwd: tmp });
  symlinkSync(join(source, 'frontend/node_modules'), modules, 'junction');
  const front = join(tmp, 'frontend');
  const site = join(front, 'site');

  const { render } = await import(pathToFileURL(join(site, 'plugin.ts')).href);
  const drop = (html, from, to) => {
    const a = html.indexOf(from);
    const b = html.indexOf(to, a);
    if (a < 0 || b < 0) throw new Error(`в странице нет ${from}`);
    return html.slice(0, a) + html.slice(b + to.length);
  };
  let html = render(readFileSync(join(site, 'index.html'), 'utf8'), 'ru', { dir: site, appName: 'EasyMusic' });
  html = drop(html, '<nav class="lang-switch"', '</nav>');
  html = drop(html, '<section class="consent"', '</section>');
  html = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<link rel="(canonical|alternate)"[^>]*>/g, '')
    .replace(/<meta property="og:[^>]*>/g, '')
    .replace(/href="\/(?!favicon|site\/)[^"]*"/g, 'href="#demo"')
    .replace('href="/site/site.css"', 'href="./site/site.css"')
    .replace('src="/site/main.ts"', 'src="./site/main.ts"')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${TITLE}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${DESCRIPTION}" />`)
    .replace('</head>', `${HEAD}\n</head>`)
    .replace('</body>', `${readFileSync(join(here, 'demo-note.html'), 'utf8')}</body>`);
  writeFileSync(join(front, 'index.html'), html);

  // Без входа, выбора языка и согласия на cookie: в демо нет ни сервера, ни счётчиков
  let main = readFileSync(join(site, 'main.ts'), 'utf8')
    .replace(/import '@fontsource[^\n]*\n/g, '')
    .replace(/import \{[^}]*\} from '\.\/(consent|session)';\n/g, '')
    .replace(/^(greet|rememberLanguageChoices|askConsent)\(\);\n/gm, '');
  for (const [name, weight] of FONTS) main = `import '@fontsource/${name}/latin-${weight}.css';\nimport '@fontsource/${name}/cyrillic-${weight}.css';\n${main}`;
  for (const file of ['demo-note.css', 'demo-note.ts']) cpSync(join(here, file), join(site, file));
  writeFileSync(join(site, 'main.ts'), `import './demo-note.css';\nimport './demo-note';\n${main}`);
  // Плашка не должна закрывать подсказку «Листайте»
  writeFileSync(join(site, 'demo-note.css'), `${readFileSync(join(site, 'demo-note.css'), 'utf8')}.scroll-cue { margin-bottom: 30px; }\nfooter { padding-bottom: 72px !important; }\n`);

  const { build } = await import(pathToFileURL(createRequire(join(source, 'frontend/package.json')).resolve('vite')).href);
  mkdirSync(out, { recursive: true });
  await build({
    configFile: false, root: front, base: '/demo/easymusic/', cacheDir: join(tmp, 'cache'), logLevel: 'warn',
    build: { target: 'es2022', outDir: out, emptyOutDir: true, sourcemap: false, chunkSizeWarningLimit: 900 },
  });
  console.log('Готово:', out);
} finally {
  // Сначала ссылка, чтобы удаление не дошло до настоящих node_modules
  try { unlinkSync(modules); } catch {}
  rmSync(tmp, { recursive: true, force: true });
}
