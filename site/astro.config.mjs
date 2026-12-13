import { copyFile } from 'node:fs/promises';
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

/** Карту сайта часто ищут по адресу /sitemap.xml, а @astrojs/sitemap создаёт только sitemap-index.xml */
const sitemapAlias = {
  name: 'sitemap-alias',
  hooks: {
    'astro:build:done': ({ dir }) => copyFile(new URL('sitemap-index.xml', dir), new URL('sitemap.xml', dir)),
  },
};

export default defineConfig({
  site: 'https://aodev.ru',
  integrations: [sitemap(), sitemapAlias],
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  vite: { plugins: [demoPages] },
});
