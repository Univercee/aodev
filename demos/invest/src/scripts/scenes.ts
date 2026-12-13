/**
 * The home page's 3D journey (src/scripts/journey): set up with the page, before the other effects,
 * so its sticky section is measured first. The intro waits for the loader or the curtain.
 */
import { journey } from './journey';

export function scenes(): void {
  // Resolves when the loader or the curtain has shown the page.
  const shown = new Promise<void>((resolve) => document.addEventListener('demo:shown', () => resolve(), { once: true }));
  const section = document.querySelector<HTMLElement>('[data-journey]');
  if (section) journey(section, shown);
}
