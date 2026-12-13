import { defineConfig } from 'astro/config';

// Готовая страница попадает в сайт портфолио и открывается по адресу /demo/invest/
export default defineConfig({
  base: '/demo/invest',
  outDir: '../../site/public/demo/invest',
  devToolbar: { enabled: false },
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
