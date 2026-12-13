import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const cases = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cases' }),
  schema: ({ image }) =>
    z.object({
      order: z.number(),
      /** true — собственный проект, false — работа для заказчика */
      own: z.boolean(),
      title: z.string(),
      kind: z.string(),
      /** Заголовок страницы кейса: что получил пользователь */
      headline: z.string(),
      summary: z.string(),
      /** Заголовок и описание для поиска и ссылок в мессенджерах */
      seoTitle: z.string().max(65),
      seoDescription: z.string().min(80).max(170),
      role: z.string(),
      term: z.string().optional(),
      stack: z.string(),
      url: z.url().optional(),
      /** Нет обложки — показывается пример переписки с ботом (BotChat) */
      cover: image().optional(),
      coverAlt: z.string().optional(),
      /** Услуга из data/site.ts, к которой относится кейс */
      service: z.enum(['calculator', 'site', 'bot', 'cabinet']),
      /** Услуга, у которой кейс стоит примером на /services/, если она другая */
      exampleOf: z.enum(['card', 'site', 'cabinet']).optional(),
    }),
});

export const collections = { cases };
