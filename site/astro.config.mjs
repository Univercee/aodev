import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/** astro dev не открывает index.html из папок public, а nginx открывает: для страниц /demo/…/ делаем так же */
const demoPages = {
  name: 'demo-pages',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      req.url = req.url?.replace(/^(\/demo\/[a-z]+\/)(?=$|\?)/, '$1index.html');
      next();
    });
  },
};

export default defineConfig({
  site: 'https://aodev.ru',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  vite: { plugins: [demoPages] },
});
