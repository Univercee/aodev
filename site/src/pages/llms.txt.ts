/** Краткое описание сайта для ИИ-ассистентов (llmstxt.org). Собирается из тех же данных, что и страницы */
import { getCollection } from 'astro:content';
import { demos, person, priceText, serviceGroups, serviceHref, services, steps, warranty } from '../data/site';

export async function GET({ site }: { site: URL }) {
  const abs = (path: string) => new URL(path, site).href;
  const cases = (await getCollection('cases')).sort((a, b) => a.data.order - b.data.order);
  const text = `# aodev

> ${person.name}, частный веб-разработчик. Делает калькуляторы для сайтов, сайты под ключ, сайты с 3D и Telegram-ботов. Цены указаны «от», точная сумма и срок фиксируются письменно до начала работы.

Связь: Telegram https://t.me/${person.telegram}, почта ${person.email}. ${warranty}

${serviceGroups.map((g) => `## ${g.title}

${services.filter((s) => s.group === g.id).map((s) => `- [${s.title}](${abs(serviceHref(s))}): ${priceText(s)}, ${s.term}. ${s.text} Входит: ${s.includes.join(', ')}. Считается отдельно: ${s.extra.join(', ')}.`).join('\n')}`).join('\n\n')}

## Работы

${cases.map(({ id, data: c }) => `- [${c.title}](${abs(`/cases/${id}/`)}): ${c.own ? 'собственный проект' : 'работа для заказчика'}. ${c.kind}. ${c.summary}`).join('\n')}

## Примеры сайтов с 3D

${demos.map((d) => `- [${d.title}](${abs(d.href)}): ${d.kind}. ${d.text}`).join('\n')}

## Как идёт работа

${steps.map((s, i) => `${i + 1}. ${s.title}. ${s.text}`).join('\n')}

## Optional

- [Все услуги и цены](${abs('/services/')})
- [Политика обработки персональных данных](${abs('/privacy/')})
- [Cookie](${abs('/cookies/')})
`;
  // \uFEFF — метка UTF-8: без неё браузер портит кириллицу, если сервер не указал кодировку
  return new Response('\uFEFF' + text.replaceAll('\u00a0', ' '), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
