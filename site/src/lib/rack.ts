/** Демо-калькулятор складского стеллажа: расчёт, текст заявки и чертёж. Цены условные. */
export interface Rack {
  /** Секций в ряду */
  sections: number;
  /** Длина секции, мм */
  width: number;
  /** Высота, мм */
  height: number;
  /** Глубина, мм */
  depth: number;
  /** Полок в секции */
  shelves: number;
  /** Нагрузка на полку, кг */
  load: number;
}

export const LIMITS = {
  sections: { min: 1, max: 4, step: 1 },
  width: { min: 1200, max: 2400, step: 100 },
  height: { min: 1600, max: 3000, step: 100 },
  depth: { min: 400, max: 1000, step: 100 },
  shelves: { min: 2, max: 6, step: 1 },
} as const;

export const LOADS = [200, 350, 500] as const;
const LOAD_FACTOR: Record<number, number> = { 200: 1, 350: 1.2, 500: 1.45 };

export const DEFAULT_RACK: Rack = { sections: 2, width: 1800, height: 2400, depth: 600, shelves: 4, load: 350 };

export function price(r: Rack): number {
  const m = (mm: number) => mm / 1000;
  const frames = (r.sections + 1) * (900 * m(r.height) + 700 * m(r.depth));
  const shelf = 480 * m(r.width) + 1150 * m(r.width) * m(r.depth);
  const total = frames + r.sections * r.shelves * shelf * (LOAD_FACTOR[r.load] ?? 1);
  return Math.round(total / 100) * 100;
}

const nf = new Intl.NumberFormat('ru-RU');
export const num = (n: number) => nf.format(n);
export const rub = (n: number) => `${nf.format(n)} ₽`;

export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return one;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}

export function requestText(r: Rack): string {
  return [
    `Стеллаж, ${r.sections} ${plural(r.sections, 'секция', 'секции', 'секций')}`,
    `Секция: ${num(r.width)} × ${num(r.depth)} × ${num(r.height)} мм`,
    `Полок: ${r.shelves}, до ${r.load} кг на каждую`,
    `Расчёт на сайте: ${rub(price(r))}`,
  ].join('\n');
}

// Чертёж: x — вдоль ряда, y — в глубину, z — вверх

type P = [number, number, number];
const project = ([x, y, z]: P): [number, number] => [x * 0.95 + y * 0.62, x * 0.17 - y * 0.4 - z];
const poly = (cls: string, pts: P[]) =>
  `<polygon class="${cls}" points="${pts.map((p) => project(p).map(Math.round).join()).join(' ')}"/>`;

/** Параллелепипед: видны верх, перед и правый бок */
function box(cls: string, x: number, y: number, z: number, w: number, d: number, h: number): string {
  return (
    poly(`${cls} t`, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]) +
    poly(`${cls} f`, [[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]]) +
    poly(`${cls} s`, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])
  );
}

function dimension(a: P, b: P, label: string, dx: number, dy: number, anchor: string, k: number): string {
  const [x1, y1] = project(a);
  const [x2, y2] = project(b);
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (-(y2 - y1) / len) * 45 * k;
  const ny = ((x2 - x1) / len) * 45 * k;
  const tick = (x: number, y: number) => `M${x - nx} ${y - ny}L${x + nx} ${y + ny}`;
  return (
    `<path class="dim" d="M${x1} ${y1}L${x2} ${y2}${tick(x1, y1)}${tick(x2, y2)}"/>` +
    `<text class="dim-text" x="${(x1 + x2) / 2 + dx * k}" y="${(y1 + y2) / 2 + dy * k}" text-anchor="${anchor}" style="font-size:calc(var(--dim) * ${k.toFixed(2)})">${label}</text>`
  );
}

/** Коробки: доли ширины секции и высоты пролёта. Набор постоянный, чтобы они не прыгали от ползунков */
const CARTONS = [
  [0.3, 0.62],
  [0.22, 0.45],
  [0.27, 0.7],
  [0.38, 0.5],
  [0.32, 0.6],
];
const POST = 70;
const BEAM = 90;

export function drawing(r: Rack): { viewBox: string; body: string } {
  const total = r.sections * r.width;
  const gap = (r.height - 250) / (r.shelves - 1);
  const parts: string[] = [];
  const posts = (y: number) => {
    for (let i = 0; i <= r.sections; i++) parts.push(box('post', i * r.width - POST / 2, y, 0, POST, POST, r.height));
  };

  // Порядок от дальнего к ближнему: ближние детали закрывают дальние
  posts(r.depth - POST);
  for (let level = 0; level < r.shelves; level++) {
    const z = 110 + level * gap;
    parts.push(box('shelf', 0, 0, z, total, r.depth, BEAM));
    if (level === r.shelves - 1) continue;
    for (let s = 0; s < r.sections; s++) {
      for (const [k, start] of [0.1, 0.56].entries()) {
        const [w, h] = CARTONS[(level * 2 + s * 3 + k) % CARTONS.length];
        const tall = Math.min((gap - BEAM) * h, 520);
        parts.push(box('carton', (s + start) * r.width, r.depth * 0.14, z + BEAM, r.width * w, r.depth * 0.66, tall));
      }
    }
  }
  const right = total + POST / 2;
  const cells = Math.max(2, Math.round(r.height / 700));
  const cell = (r.height - 200) / cells;
  for (let i = 0; i < cells; i++) {
    const [near, far] = i % 2 ? [r.depth, 0] : [0, r.depth];
    const a = project([right, near, 100 + i * cell]);
    const b = project([right, far, 100 + (i + 1) * cell]);
    parts.push(`<path class="brace" d="M${a}L${b}"/>`);
  }
  posts(0);

  // Подписи растут вместе с кадром, чтобы на длинном ряду оставаться читаемыми
  const k = Math.max(1, (project([total, r.depth, 0])[0] + 1600) / 4600);
  parts.push(dimension([-260, 0, 0], [-260, 0, r.height], num(r.height), -75, 45, 'end', k));
  parts.push(dimension([0, -380, 0], [r.width, -380, 0], num(r.width), -40, 190, 'middle', k));
  parts.push(dimension([total + 300, 0, 0], [total + 300, r.depth, 0], num(r.depth), 80, 110, 'start', k));

  // Кадр по содержимому, но не меньше базового: небольшой стеллаж и выглядит небольшим
  const x0 = project([-260, 0, 0])[0] - 740 * k;
  const x1 = project([total + 300, r.depth, 0])[0] + 560 * k;
  const y0 = Math.min(project([0, r.depth, r.height])[1], project([0, 0, r.height])[1]) - 80;
  const y1 = project([total, -380, 0])[1] + 260 * k;
  const w = Math.max(x1 - x0, 4300);
  const h = Math.max(y1 - y0, 3500);
  return {
    viewBox: [x0 - (w - (x1 - x0)) / 2, y1 - h, w, h].map(Math.round).join(' '),
    body: parts.join(''),
  };
}
