/** The page's start: the loader counts the 3D models, then the first screen and the scene open. */
import { assets } from './assets';
import { effects, intro } from './effects';
import { $$, gsap, onLeave, reduce, ScrollTrigger } from './motion';
import { scenes } from './scenes';

/** Widgets load on demand. */
const widgets: [string, () => Promise<{ init: (els: HTMLElement[]) => void | (() => void) }>][] = [
  ['[data-globe]', () => import('./widgets/globe')],
  ['[data-menu]', () => import('./widgets/menu')],
  ['[data-scramble]', () => import('./widgets/scramble')],
  ['[data-particles]', () => import('./journey/footer-particles')],
];

scenes();
effects();
const show = intro();
for (const [selector, load] of widgets) {
  void load().then((mod) => {
    const cleanup = mod.init($$(selector));
    if (cleanup) onLeave(cleanup);
    ScrollTrigger.refresh();
  });
}

const loader = document.querySelector<HTMLElement>('.loader');
if (loader && !reduce) runLoader(loader);
else {
  loader?.remove();
  gsap.delayedCall(0.1, () => {
    show.play();
    document.dispatchEvent(new CustomEvent('demo:shown'));
  });
}
requestAnimationFrame(() => ScrollTrigger.refresh());

/** The count follows the real loading of the models, never faster than 1.4 s, never waiting longer than 12 s. */
function runLoader(loader: HTMLElement): void {
  const counter = loader.querySelector('.loader__count span');
  const t0 = performance.now();
  let shown = 0;
  let finished = false;
  const tick = () => {
    if (finished) return;
    const byTime = Math.min(100, ((performance.now() - t0) / 1400) * 100);
    shown += (Math.min(byTime, assets.progress * 100) - shown) * 0.12;
    if (counter) counter.textContent = String(Math.round(shown));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const fonts = Promise.race([document.fonts.ready, wait(2500)]);
  const models = Promise.race([assets.ready, wait(12000)]);
  void Promise.all([fonts, wait(1400), models]).then(() => {
    finished = true;
    if (counter) counter.textContent = '100';
    gsap.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut', onComplete: () => loader.remove() });
    gsap.delayedCall(0.45, () => show.play());
    document.dispatchEvent(new CustomEvent('demo:shown'));
  });
}
