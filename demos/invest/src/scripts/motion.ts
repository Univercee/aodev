/** Motion shared by the pages: GSAP with ScrollTrigger and Flip, and smooth scrolling with Lenis. */
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, Flip);

export { Flip, gsap, ScrollTrigger };

/** Whoever asked their system for less motion gets the pages without their animations. */
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A mouse or a trackpad: what the cursor, the magnets and the tilt are for. */
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Smooth scrolling, driven by GSAP's clock so that scroll-linked animations stay in step. One
 * instance lives for the whole visit: the router swaps pages under it.
 */
export const lenis: Lenis | null = reduce ? null : new Lenis({ lerp: 0.09, smoothWheel: true });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** In-page links scroll smoothly; the offset leaves room for the menu. */
document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
  if (!link || link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) return;
  const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (!target) return;
  event.preventDefault();
  history.replaceState(null, '', link.hash);
  if (lenis) lenis.scrollTo(target, { offset: -80, duration: 1.4 });
  else target.scrollIntoView();
});

/** Scroll to the top (or to the hash) at once, after the router has swapped a page. */
export function resetScroll(): void {
  const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target ?? 0, { immediate: true, force: true, offset: target ? -80 : 0 });
  } else if (target) target.scrollIntoView();
}

/** An element the page must have: a missing one is a broken template. */
export function must<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`the page has no ${selector}`);
  return found;
}

export const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

/** Cleanups registered by the page's effects and widgets, run before the router swaps the page. */
const cleanups: (() => void)[] = [];
export const onLeave = (fn: () => void) => void cleanups.push(fn);
export function leave(): void {
  while (cleanups.length) {
    try {
      cleanups.pop()!();
    } catch (error) {
      console.error(error);
    }
  }
}

/** Listen on window or document until the page is left. */
export function listen<K extends keyof WindowEventMap>(target: Window, type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions): void;
export function listen<K extends keyof DocumentEventMap>(target: Document, type: K, fn: (e: DocumentEventMap[K]) => void, opts?: AddEventListenerOptions): void;
export function listen(target: EventTarget, type: string, fn: (e: any) => void, opts?: AddEventListenerOptions): void {
  target.addEventListener(type, fn, opts);
  onLeave(() => target.removeEventListener(type, fn, opts));
}
