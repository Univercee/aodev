/**
 * Text that resolves out of noise, as on igloo.inc: each letter flickers through glyphs, then settles,
 * left to right. Letter boxes keep the final letter's width, so the line never jitters in a
 * proportional font. [data-scramble] scrambles when it comes into view; scramble(el) does it on demand.
 */
import { reduce } from '../motion';

const GLYPHS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789/<>[]#%+=';
const running = new WeakMap<HTMLElement, number>();

/** Wrap the text in fixed-width letter boxes once; returns them. */
function letters(el: HTMLElement): HTMLElement[] {
  if (el.dataset.scrambleReady) return [...el.querySelectorAll<HTMLElement>('.sc-l')];
  const text = el.textContent ?? '';
  el.dataset.scrambleReady = '1';
  if (!el.hasAttribute('aria-label') && !el.closest('[aria-hidden="true"]')) el.setAttribute('aria-label', text.trim());
  const frag = document.createDocumentFragment();
  for (const word of text.split(/(\s+)/)) {
    if (!word) continue;
    if (/^\s+$/.test(word)) {
      frag.append(document.createTextNode(' '));
      continue;
    }
    const w = document.createElement('span');
    w.className = 'sc-w';
    w.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const l = document.createElement('span');
      l.className = 'sc-l';
      l.dataset.ch = ch;
      l.textContent = ch;
      w.append(l);
    }
    frag.append(w);
  }
  el.replaceChildren(frag);
  return [...el.querySelectorAll<HTMLElement>('.sc-l')];
}

/** Scramble el into its text (or a new text). Duration in ms. */
export function scramble(el: HTMLElement, text?: string, duration = 900): void {
  if (text !== undefined && text !== el.dataset.scrambleText) {
    delete el.dataset.scrambleReady;
    el.textContent = text;
    el.removeAttribute('aria-label');
    el.dataset.scrambleText = text;
  }
  const ls = letters(el);
  if (reduce || !ls.length) return;
  // Fix each box to its final letter's width.
  for (const l of ls) {
    l.textContent = l.dataset.ch!;
    l.style.width = '';
  }
  for (const l of ls) l.style.width = `${l.getBoundingClientRect().width}px`;
  cancelAnimationFrame(running.get(el) ?? 0);
  const t0 = performance.now();
  const n = ls.length;
  const step = (t: number) => {
    const f = (t - t0) / duration;
    let done = true;
    ls.forEach((l, i) => {
      const settle = 0.25 + (i / Math.max(1, n - 1)) * 0.75;
      if (f >= settle) {
        if (l.textContent !== l.dataset.ch) l.textContent = l.dataset.ch!;
      } else {
        done = false;
        l.textContent = f < (i / n) * 0.4 ? '' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
    });
    if (!done) running.set(el, requestAnimationFrame(step));
    else for (const l of ls) l.style.width = '';
  };
  running.set(el, requestAnimationFrame(step));
}

/** Scrambles each element the first time it is on screen (however the page got there: scroll, jump, link). */
export function init(els: HTMLElement[]): () => void {
  if (reduce) {
    for (const el of els) letters(el);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        scramble(e.target as HTMLElement);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  for (const el of els) {
    letters(el);
    for (const l of el.querySelectorAll<HTMLElement>('.sc-l')) l.textContent = '';
    io.observe(el);
  }
  return () => io.disconnect();
}
