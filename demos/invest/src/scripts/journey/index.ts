/**
 * The journey on the page: a tall section with a sticky stage. Its scroll progress drives the 3D
 * scene (loaded on demand), switches the texts, scrambles the HUD — place, coordinates, scene —
 * fills the ruler, lights the manifesto word by word, and lets the visitor drag the glass blocks.
 */
import { assets } from '../assets';
import { $$, listen, onLeave, reduce, ScrollTrigger } from '../motion';
import { scramble } from '../widgets/scramble';
import type { Journey } from './scene';
import { GALLERY_START, LAND_END, momentAt } from './timeline';

/** The HUD's corner: neutral places, so the demo points to no real address. */
const ORIGIN = '00.0000° N  00.0000° E';
const PLACES: Record<string, [string, string]> = {
  land: ['Локация 1', ORIGIN],
  glass: ['Локация 2', ORIGIN],
  manifesto: ['Локация 3', ORIGIN],
  'company-0': ['Локация 4', ORIGIN],
  'company-1': ['Локация 5', ORIGIN],
  'company-2': ['Локация 6', ORIGIN],
};

export function journey(section: HTMLElement, shown: Promise<void>): void {
  const canvas = section.querySelector<HTMLCanvasElement>('canvas.journey__gl');
  const stage = section.querySelector<HTMLElement>('.journey__stage')!;
  const scenes = $$('[data-scene]', section);
  const ticks = $$('.hud--ruler i', section);
  const pct = section.querySelector<HTMLElement>('[data-hud-pct]');
  const place = section.querySelector<HTMLElement>('[data-hud-place]');
  const coords = section.querySelector<HTMLElement>('[data-hud-coords]');
  const hint = section.querySelector<HTMLElement>('[data-hud-hint]');
  const navs = $$<HTMLButtonElement>('[data-jump]', section);
  const manifesto = section.querySelector<HTMLElement>('[data-manifesto]');

  // The manifesto, word by word.
  const words: HTMLElement[] = [];
  if (manifesto) {
    const text = manifesto.textContent?.trim() ?? '';
    manifesto.setAttribute('aria-label', text);
    manifesto.replaceChildren(
      ...text.split(/\s+/).flatMap((w, i) => {
        const s = document.createElement('span');
        s.className = 'mw';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = w;
        words.push(s);
        return i ? [document.createTextNode(' '), s] : [s];
      }),
    );
  }

  let scene: Journey | null = null;
  let progress = 0;
  let active = '';
  let inView = true;
  let litWords = -1;
  let litTicks = -1;

  const update = () => {
    const m = momentAt(progress);
    const name = m.scene === 'companies' ? `company-${m.blockIndex}` : m.scene === 'land' && m.local > 0.4 ? 'glass' : m.scene;
    if (name !== active) {
      active = name;
      for (const s of scenes) {
        const on = s.dataset.scene === name;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        if (on) for (const el of $$('[data-scramble-on]', s)) scramble(el, undefined, 1000);
      }
      const [where, at] = PLACES[name] ?? PLACES.land;
      if (place) scramble(place, where, 700);
      if (coords) scramble(coords, at, 900);
      section.dataset.scene = m.scene;
      for (const n of navs) n.setAttribute('aria-current', n.dataset.jump === m.scene ? 'step' : 'false');
      if (hint) hint.textContent = m.scene === 'companies' ? 'Поверните мышью' : 'Листайте';
    }
    if (words.length) {
      const lit = m.scene === 'manifesto' ? Math.floor(Math.min(1, m.local * 1.35) * words.length) : m.scene === 'land' ? 0 : words.length;
      if (lit !== litWords) {
        litWords = lit;
        words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
      }
    }
    const t = Math.round(progress * (ticks.length - 1));
    if (t !== litTicks) {
      litTicks = t;
      ticks.forEach((tick, i) => tick.classList.toggle('is-on', i <= t));
      if (pct) pct.textContent = String(Math.round(progress * 100)).padStart(3, '0');
    }
    scene?.setProgress(progress);
  };

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      progress = self.progress;
      update();
    },
  });
  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      inView = self.isActive;
      if (inView) scene?.start();
      else scene?.stop();
    },
  });
  update();

  // Jump to a scene.
  for (const n of navs) {
    n.addEventListener('click', () => {
      const at = { land: 0.02, manifesto: LAND_END + 0.06, companies: GALLERY_START + 0.04 }[n.dataset.jump as 'land'];
      const top = section.getBoundingClientRect().top + scrollY + at * (section.offsetHeight - innerHeight);
      window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  // Pointer and drag.
  listen(window, 'pointermove', (e) => scene?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));
  let dragging: { x: number; y: number } | null = null;
  stage.addEventListener('pointerdown', (e) => {
    if (section.dataset.scene !== 'companies' || (e.target as Element).closest('a, button')) return;
    dragging = { x: e.clientX, y: e.clientY };
    stage.classList.add('is-dragging');
  });
  listen(window, 'pointermove', (e) => {
    if (!dragging) return;
    scene?.drag(e.clientX - dragging.x, e.clientY - dragging.y);
    dragging = { x: e.clientX, y: e.clientY };
  });
  listen(window, 'pointerup', () => {
    dragging = null;
    stage.classList.remove('is-dragging');
  });

  // The 3D scene, loaded on demand; the loader counts its models.
  if (canvas) {
    assets.begin();
    void import('./scene')
      .then(({ createJourney }) => createJourney(canvas, { reducedMotion: reduce, onProgress: (p) => assets.set(p * 0.97), shown }))
      .then((s) => {
        assets.done();
        if (!s) return;
        if (!section.isConnected) {
          s.dispose();
          return;
        }
        scene = s;
        section.classList.add('has-webgl');
        scene.setProgress(progress);
        if (inView) scene.start();
      })
      .catch((error) => {
        console.error(error);
        assets.done();
      });
  }
  listen(window, 'resize', () => scene?.resize());
  onLeave(() => {
    scene?.dispose();
    scene = null;
  });
}
