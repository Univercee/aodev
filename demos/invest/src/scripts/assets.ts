/**
 * How far the page's heavy assets have loaded (the journey's models), for the loader's count. Pages
 * without such assets are ready at once.
 */
type Listener = (p: number) => void;

let progress = 1;
let pending = false;
const listeners = new Set<Listener>();
let resolveReady: () => void = () => {};
let ready = Promise.resolve();

export const assets = {
  /** A page has assets to wait for: the count starts at 0. */
  begin(): void {
    pending = true;
    progress = 0;
    ready = new Promise((resolve) => (resolveReady = resolve));
  },
  set(p: number): void {
    progress = Math.max(progress, Math.min(1, p));
    for (const fn of listeners) fn(progress);
    if (progress >= 1 && pending) {
      pending = false;
      resolveReady();
    }
  },
  /** Done, or given up (no WebGL, an error): the loader stops waiting. */
  done(): void {
    this.set(1);
  },
  get progress(): number {
    return progress;
  },
  get ready(): Promise<void> {
    return ready;
  },
  on(fn: Listener): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
