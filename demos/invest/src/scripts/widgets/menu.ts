/**
 * The menu: panels for Services and Regions open on hover or click on wide screens; on narrow screens
 * the whole menu opens as a full screen, its links rising one after another. The header persists
 * across pages, so this runs once.
 */
import { gsap, lenis, reduce } from '../motion';

export function init(els: HTMLElement[]): void {
  const nav = els[0];
  if (!nav || nav.dataset.ready) return;
  nav.dataset.ready = '1';

  // Panels
  const items = [...nav.querySelectorAll<HTMLElement>('[data-panel-item]')];
  const closeAll = (except?: HTMLElement) => {
    for (const item of items) {
      if (item === except) continue;
      item.classList.remove('is-open');
      item.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
    }
  };
  for (const item of items) {
    const button = item.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
    const open = () => {
      closeAll(item);
      item.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      item.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
    };
    button.addEventListener('click', () => (item.classList.contains('is-open') ? close() : open()));
    item.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && open());
    item.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && close());
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        close();
        button.focus();
      }
    });
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget as Node)) close();
    });
  }

  // Full-screen menu on narrow screens
  const toggle = nav.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const sheet = document.querySelector<HTMLElement>('.menu');
  if (!toggle || !sheet) return;
  const setOpen = (open: boolean) => {
    nav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    sheet.toggleAttribute('inert', !open);
    if (open) {
      lenis?.stop();
      if (!reduce) gsap.fromTo(sheet.querySelectorAll('.menu__link, .menu__foot'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.035, delay: 0.15 });
    } else lenis?.start();
  };
  sheet.toggleAttribute('inert', true);
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  sheet.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setOpen(false);
  });
}
