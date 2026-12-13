/**
 * The motion every page shares, after easymusic.online: letters that rise, words that come up
 * from their masks, images that open, counters, parallax, timelines that draw, the marquee, magnetic buttons, tilting cards and the spotlight. Each part looks for its
 * elements and skips itself when the page has none. Called inside the page's gsap.context, so
 * everything it makes is reverted when the page is left.
 */
import { $$, fine, gsap, listen, reduce, ScrollTrigger } from './motion';

/** Every letter in a span of its own, words kept whole so lines break between them. */
export function splitChars(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === 'done') return $$('.ch', el);
  const text = el.textContent?.trim() ?? '';
  el.setAttribute('aria-label', text);
  el.dataset.split = 'done';
  el.replaceChildren(
    ...text.split(/\s+/).flatMap((word, index) => {
      const w = document.createElement('span');
      w.className = 'cw';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const c = document.createElement('span');
        c.className = 'ch';
        c.textContent = ch;
        w.append(c);
      }
      return index === 0 ? [w] : [document.createTextNode(' '), w];
    }),
  );
  return $$('.ch', el);
}

/** Every word in a mask of its own, to rise into view. Keeps <br> and <em> boundaries. */
function splitWords(el: HTMLElement): HTMLElement[] {
  const walk = (node: Node): Node[] => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = (node.textContent ?? '').split(/(\s+)/);
      return parts.filter(Boolean).map((part) => {
        if (/^\s+$/.test(part)) return document.createTextNode(' ');
        const mask = document.createElement('span');
        mask.className = 'w';
        const inner = document.createElement('span');
        inner.className = 'wi';
        inner.textContent = part;
        mask.append(inner);
        return mask;
      });
    }
    if (node instanceof HTMLElement && node.tagName !== 'BR') {
      const copy = node.cloneNode(false) as HTMLElement;
      copy.append(...[...node.childNodes].flatMap(walk));
      return [copy];
    }
    return [node.cloneNode(true)];
  };
  el.replaceChildren(...[...el.childNodes].flatMap(walk));
  return $$('.wi', el);
}

/** The cover's headline letter by letter, then the rest of the cover. Played when the page is shown. */
export function intro(): gsap.core.Timeline {
  const timeline = gsap.timeline({ paused: true });
  const title = document.querySelector<HTMLElement>('[data-intro-title]');
  if (title) {
    timeline.from(splitChars(title), { yPercent: 115, rotateX: -85, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.022 });
  }
  const rest = $$('[data-intro]');
  if (rest.length) timeline.from(rest, { y: 30, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0.35);
  const bg = document.querySelector('.cover__bg img, .cover__media');
  if (bg) timeline.fromTo(bg, { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, 0);
  if (reduce) timeline.progress(1);
  return timeline;
}

function reveals(): void {
  for (const el of $$('[data-split]')) {
    const words = splitWords(el);
    if (!reduce) gsap.from(words, { yPercent: 115, rotate: 3, duration: 1.1, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: el, start: 'top 88%' } });
  }
  if (reduce) return;
  for (const el of $$('[data-reveal]')) {
    gsap.from(el, { y: 48, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  }
  for (const group of $$('[data-stagger]')) {
    gsap.from(group.children, { y: 56, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: group, start: 'top 85%' } });
  }
  // Images open from the bottom edge and settle from a slight zoom.
  for (const el of $$('[data-clip]')) {
    const img = el.querySelector('img');
    const t = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } });
    t.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
    if (img) t.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.1);
  }
  for (const el of $$('[data-parallax]')) {
    const amount = Number(el.dataset.parallax || 10);
    gsap.fromTo(el, { yPercent: -amount }, { yPercent: amount, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  // Big words that slide sideways with the scroll.
  for (const el of $$('[data-drift]')) {
    const amount = Number(el.dataset.drift || 20);
    gsap.fromTo(el, { xPercent: amount / 2 }, { xPercent: -amount / 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
}

/** Numbers count up when they come into view. data-count="600" data-decimals="1" data-prefix="" data-suffix="". */
function counters(): void {
  for (const el of $$('[data-count]')) {
    const value = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const format = (v: number) =>
      `${el.dataset.prefix ?? ''}${v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${el.dataset.suffix ?? ''}`;
    if (reduce) {
      el.textContent = format(value);
      continue;
    }
    const state = { v: 0 };
    el.textContent = format(0);
    gsap.to(state, {
      v: value,
      duration: 2,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%' },
      onUpdate: () => void (el.textContent = format(state.v)),
    });
  }
}

/** Timelines draw their line and light their milestones as they come into view. */
function timelines(): void {
  for (const tl of $$('[data-timeline]')) {
    if (reduce) {
      tl.classList.add('is-drawn');
      continue;
    }
    const t = gsap.timeline({ scrollTrigger: { trigger: tl, start: 'top 82%' }, onComplete: () => tl.classList.add('is-drawn') });
    const line = tl.querySelector('.tl__done');
    if (line) t.from(line, { scaleX: 0, scaleY: 0, duration: 1.4, ease: 'expo.out' }, 0);
    t.from($$('.tl__stop', tl), { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12 }, 0.1);
  }
}

/** The tilted marquee runs faster while the page is scrolled. */
function marquee(): void {
  const rows = $$('.marquee__inner').map((inner, i) =>
    gsap.fromTo(inner, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: i % 2 ? 46 : 38, ease: 'none', repeat: -1 }),
  );
  if (!rows.length) return;
  if (reduce) {
    for (const row of rows) row.pause();
    return;
  }
  ScrollTrigger.create({
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 8);
      for (const row of rows) gsap.to(row, { timeScale: boost, duration: 0.15, overwrite: true, onComplete: () => void gsap.to(row, { timeScale: 1, duration: 1.2 }) });
    },
  });
  for (const m of $$('.marquee')) gsap.fromTo(m, { rotate: 2 }, { rotate: -3, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
}

/** The progress bar, and the menu that hides on the way down and comes back on the way up. */
function nav(): void {
  const bar = document.querySelector<HTMLElement>('.nav');
  const progress = document.querySelector<HTMLElement>('.progress');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      if (progress) progress.style.transform = `scaleX(${self.progress})`;
      if (!bar || bar.classList.contains('is-open')) return;
      bar.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 240);
      bar.classList.toggle('is-solid', self.scroll() > 40);
    },
  });
  bar?.classList.remove('is-hidden');
  bar?.classList.toggle('is-solid', scrollY > 40);
}

/** Buttons lean towards the pointer. */
function magnets(): void {
  for (const el of $$('[data-magnetic]')) {
    if (el.dataset.magnetBound) continue;
    el.dataset.magnetBound = '1';
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, .4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, .4)' });
    el.addEventListener('pointermove', (event) => {
      const r = el.getBoundingClientRect();
      xTo((event.clientX - (r.left + r.width / 2)) * 0.3);
      yTo((event.clientY - (r.top + r.height / 2)) * 0.3);
    });
    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  }
}

/**
 * Cards lean towards the pointer, with a glare that follows it, and settle back when it leaves.
 * GSAP owns the card's transform (the reveal moves it too), so the two never overwrite each other.
 */
function tilt(): void {
  for (const card of $$('[data-tilt]')) {
    gsap.set(card, { transformPerspective: 1000 });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    card.addEventListener('pointermove', (event) => {
      const r = card.getBoundingClientRect();
      const px = (event.clientX - r.left) / r.width;
      const py = (event.clientY - r.top) / r.height;
      card.classList.add('is-tilting');
      rx((0.5 - py) * 7);
      ry((px - 0.5) * 9);
      card.style.setProperty('--gx', `${px * 100}%`);
      card.style.setProperty('--gy', `${py * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      rx(0);
      ry(0);
    });
  }
}

/** A spotlight follows the pointer. */
function glow(): void {
  for (const el of $$('[data-glow]')) {
    el.addEventListener('pointermove', (event) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - r.left}px`);
      el.style.setProperty('--my', `${event.clientY - r.top}px`);
    });
  }
}

/** A photo that follows the pointer over a list (the services, the companies in the footer). */
function hoverImages(): void {
  for (const list of $$('[data-hover-images]')) {
    const frame = list.querySelector<HTMLElement>('.hover-frame');
    if (!frame || !fine || reduce) continue;
    const xTo = gsap.quickTo(frame, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(frame, 'y', { duration: 0.6, ease: 'power3.out' });
    list.addEventListener('pointermove', (event) => {
      const r = list.getBoundingClientRect();
      xTo(event.clientX - r.left);
      yTo(event.clientY - r.top);
    });
    for (const item of $$<HTMLElement>('[data-hover-image]', list)) {
      item.addEventListener('pointerenter', () => {
        list.classList.add('is-hovering');
        frame.dataset.show = item.dataset.hoverImage;
      });
      item.addEventListener('pointerleave', () => list.classList.remove('is-hovering'));
    }
  }
}

/** Sections that change the page's surface as they come in (data-surface="light"). */
function surfaces(): void {
  for (const el of $$('[data-surface]')) {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      end: 'bottom 45%',
      onToggle: (self) => document.body.classList.toggle(`on-${el.dataset.surface}`, self.isActive),
    });
  }
}

let cursorReady = false;
/** The cursor: a dot and a ring that trails it, larger over links. Set up once for the visit. */
function cursor(): void {
  if (cursorReady || !fine || reduce) return;
  const dot = document.querySelector<HTMLElement>('.cursor-dot');
  const ring = document.querySelector<HTMLElement>('.cursor-ring');
  if (!dot || !ring) return;
  cursorReady = true;
  document.documentElement.classList.add('has-cursor');
  let mx = innerWidth / 2;
  let my = innerHeight / 2;
  let rx = mx;
  let ry = my;
  addEventListener('pointermove', (event) => {
    mx = event.clientX;
    my = event.clientY;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
  });
  gsap.ticker.add(() => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
  });
  document.addEventListener('pointerover', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const hot = target?.closest('a, button, label, input, select, textarea, [data-tilt], [data-cursor]');
    ring.classList.toggle('is-hover', !!hot);
    const text = hot?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
    ring.dataset.label = text;
    ring.classList.toggle('has-label', !!text);
  });
}

/** Everything above, for the page that has just been shown. */
export function effects(): void {
  nav();
  marquee();
  timelines();
  reveals();
  counters();
  surfaces();
  glow();
  if (fine && !reduce) {
    cursor();
    magnets();
    tilt();
    hoverImages();
  }
  listen(window, 'load', () => ScrollTrigger.refresh());
}
