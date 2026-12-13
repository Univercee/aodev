/**
 * The journey's timeline over its scroll progress p (0…1). Shared by the page (texts, HUD) and the
 * 3D scene, without three.js, so the page can follow the scroll before the scene has loaded.
 *
 * The stretches are set in units of scroll, so each keeps its pace whatever the number of blocks;
 * the section's height follows LENGTH (Journey.astro):
 *
 *   0.00–0.20  Land: the desert at night and the glass monument; the camera flies into the glass
 *   0.20–0.48  Manifesto: inside the glass, among shards and light
 *   0.48–…     The services: one glass block after another (0.115 each); the end fades to black
 */
export const BLOCKS = 3;
const UNIT_LAND_END = 0.2;
const UNIT_GALLERY_START = 0.48;
/** Where the first block settles, the scroll each block takes, the stretch after the last one. */
const UNIT_FIRST_BLOCK = 0.5;
const UNIT_BLOCK = 0.115;
const UNIT_TAIL = 0.04;
/** The whole journey in units: 1 with four blocks. */
export const LENGTH = UNIT_FIRST_BLOCK + BLOCKS * UNIT_BLOCK + UNIT_TAIL;
/** Where the land ends and the gallery starts, as scroll progress (0…1). */
export const LAND_END = UNIT_LAND_END / LENGTH;
export const GALLERY_START = UNIT_GALLERY_START / LENGTH;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
/** Rises from a to the peak b, falls back by c. */
const bump = (p: number, a: number, b: number, c: number) => (p < b ? smooth((p - a) / (b - a)) : 1 - smooth((p - b) / (c - b)));

export type SceneName = 'land' | 'manifesto' | 'companies';

export interface Moment {
  scene: SceneName;
  /** 0…1 within the scene. */
  local: number;
  /** The block in view, as a float: 1.5 is halfway from the second to the third. */
  block: number;
  /** The block whose text is shown. */
  blockIndex: number;
  /** 0…1 within the block's own stretch. */
  blockLocal: number;
  /** Strength of the transition effect (0…1). */
  transition: number;
  /** Fade to black at the very end. */
  fade: number;
}

export function momentAt(p: number): Moment {
  p = clamp(p);
  const u = p * LENGTH;
  const g = clamp((u - UNIT_FIRST_BLOCK) / (BLOCKS * UNIT_BLOCK)) * BLOCKS;
  const idx = Math.min(BLOCKS - 1, Math.floor(g));
  const f = g - idx;
  const move = idx < BLOCKS - 1 ? smooth((f - 0.72) / 0.28) : 0;
  const block = idx + move;
  let transition = Math.max(bump(u, 0.165, UNIT_LAND_END, 0.245), bump(u, 0.445, UNIT_GALLERY_START, 0.52));
  if (u > UNIT_FIRST_BLOCK && idx < BLOCKS - 1) transition = Math.max(transition, Math.sin(Math.PI * move) * 0.7);
  return {
    scene: u < UNIT_LAND_END ? 'land' : u < UNIT_GALLERY_START ? 'manifesto' : 'companies',
    local:
      u < UNIT_LAND_END
        ? u / UNIT_LAND_END
        : u < UNIT_GALLERY_START
          ? (u - UNIT_LAND_END) / (UNIT_GALLERY_START - UNIT_LAND_END)
          : (u - UNIT_GALLERY_START) / (LENGTH - UNIT_GALLERY_START),
    block,
    blockIndex: Math.round(block),
    blockLocal: idx === BLOCKS - 1 ? clamp(f) : clamp(f / 0.72),
    transition,
    fade: smooth((u - (LENGTH - 0.035)) / 0.035),
  };
}
