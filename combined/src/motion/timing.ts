// Timing for chapter settling, the plate zoom and the codex drawings (all in ms).

/** Matches --beat in globals.css: the chapter's enter animation is done by then. */
export const CHAPTER_SETTLED_MS = 520;
/** Plate → project zoom, and back. Keep in sync with --dur-zoom-in / --dur-zoom-out in globals.css. */
export const ZOOM_IN_MS = 420;
export const ZOOM_OUT_MS = 320;

/** Phases of a drawing: [window start, window end, duration of one stroke, preferred stagger]. */
export const PHASES = {
  construction: [0, 600, 300, 40],
  cartouche: [400, 1800, 500, 90],
  relation: [1600, 2800, 450, 70],
  numeral: [2400, 3400, 250, 100],
  note: [3200, 4200, 300, 150],
} as const;
export type Phase = keyof typeof PHASES;

/** Text inside a cartouche appears this long after its box has finished, and takes TEXT_MS. */
export const TEXT_GAP_MS = 150;
export const TEXT_MS = 250;
/** Crow's feet and arrowheads are drawn as their line ends. */
export const MARK_MS = 120;
/** Hatching fades in over this window. */
export const HATCH = [2600, 3200] as const;

/**
 * Delay of item `i` of `n` in a phase: the preferred stagger, compressed when needed so the last
 * item still ends inside the phase window. Cartouche text ends after its box: for cartouches the
 * window also keeps room for TEXT_GAP_MS + TEXT_MS.
 */
export function delay(phase: Phase, i: number, n: number) {
  const [start, end, dur, stagger] = PHASES[phase];
  const room = end - start - dur;
  const step = n > 1 ? Math.min(stagger, room / (n - 1)) : 0;
  return Math.round(start + i * step);
}

/** Every drawing is finished by then (the notes phase ends at 4200ms). Tests check it stays ≤ 4700. */
export const MAX_DRAW_MS = 4300;
