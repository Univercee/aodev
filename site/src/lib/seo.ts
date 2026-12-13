import { serviceHref, type Service } from '../data/site';

const SITE = 'https://aodev.ru/';
/** Постоянные идентификаторы: по ним разметка разных страниц ссылается на одного человека и один сайт */
export const PERSON_ID = `${SITE}#person`;
export const SITE_ID = `${SITE}#website`;

/** Услуга с ценой «от» для schema.org */
export const serviceLd = (s: Service) => ({
  '@type': 'Service',
  '@id': `${SITE}services/#${s.id}`,
  name: s.title,
  description: s.text,
  url: new URL(serviceHref(s), SITE).href,
  provider: { '@id': PERSON_ID },
  areaServed: 'RU',
  offers: {
    '@type': 'Offer',
    url: new URL(serviceHref(s), SITE).href,
    priceSpecification: { '@type': 'PriceSpecification', minPrice: s.priceFrom, priceCurrency: 'RUB' },
  },
});

/** Путь от главной до страницы: [название, адрес] */
export const crumbsLd = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Главная', '/'], ...items].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: new URL(path!, SITE).href,
  })),
});
