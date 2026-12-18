// Hand-drawn geometry for the codex drawings: seeded wobble (±0.8 units) on cubic paths, construction
// lines that overshoot corners by 4–6 units, and crow's feet / arrowheads. No filters: text is never
// distorted. The same seed always gives the same drawing, so server and client markup match.

export type Rand = () => number;

/** Deterministic random numbers from a string (FNV-1a hash into mulberry32). */
export function seeded(seed: string): Rand {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;
const j = (rand: Rand, amp = 0.8) => (rand() * 2 - 1) * amp;

/** One wobbly stroke from (x1, y1) to (x2, y2): a cubic whose control points sit off the straight line. */
function seg(x1: number, y1: number, x2: number, y2: number, rand: Rand, amp = 0.8) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const a = j(rand, amp);
  const b = j(rand, amp);
  return `C${f(x1 + dx / 3 + nx * a)} ${f(y1 + dy / 3 + ny * a)} ${f(x1 + (2 * dx) / 3 + nx * b)} ${f(y1 + (2 * dy) / 3 + ny * b)} ${f(x2)} ${f(y2)}`;
}

export function line(x1: number, y1: number, x2: number, y2: number, rand: Rand, amp = 0.8) {
  return `M${f(x1 + j(rand, amp / 2))} ${f(y1 + j(rand, amp / 2))}${seg(x1, y1, x2, y2, rand, amp)}`;
}

export function polyline(points: [number, number][], rand: Rand, amp = 0.8) {
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 1; i < points.length; i++) d += seg(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1], rand, amp);
  return d;
}

/** A box drawn as one stroke around its four sides, each side slightly bowed. */
export function rect(x: number, y: number, w: number, h: number, rand: Rand, amp = 0.8) {
  return polyline([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + j(rand, 0.6)]], rand, amp);
}

/** Construction lines for a box: its top and left edges, run 4–6 units past the corners. */
export function construction(x: number, y: number, w: number, h: number, rand: Rand) {
  const o = () => 4 + rand() * 2;
  return `${line(x - o(), y, x + w + o(), y, rand, 0.3)}${line(x, y - o(), x, y + h + o(), rand, 0.3)}`;
}

/** Circle as four wobbly quarter arcs. */
export function circle(cx: number, cy: number, r: number, rand: Rand, amp = 0.8) {
  const k = 0.5523 * r;
  const p = () => r + j(rand, amp);
  const r1 = p();
  const r2 = p();
  const r3 = p();
  const r4 = p();
  return `M${f(cx + r1)} ${f(cy)}C${f(cx + r1)} ${f(cy + k)} ${f(cx + k)} ${f(cy + r2)} ${f(cx)} ${f(cy + r2)}C${f(cx - k)} ${f(cy + r2)} ${f(cx - r3)} ${f(cy + k)} ${f(cx - r3)} ${f(cy)}C${f(cx - r3)} ${f(cy - k)} ${f(cx - k)} ${f(cy - r4)} ${f(cx)} ${f(cy - r4)}C${f(cx + k)} ${f(cy - r4)} ${f(cx + r1 + j(rand, 0.4))} ${f(cy - k)} ${f(cx + r1)} ${f(cy + j(rand, 0.4))}`;
}

/** Point where the line from a box's centre towards (tx, ty) leaves the box. */
export function anchor(x: number, y: number, w: number, h: number, tx: number, ty: number): [number, number] {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (!dx && !dy) return [cx, cy];
  const sx = dx ? w / 2 / Math.abs(dx) : Infinity;
  const sy = dy ? h / 2 / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return [cx + dx * s, cy + dy * s];
}

/**
 * Crow's foot at (x, y) for a line arriving from the direction (ux, uy) (unit vector pointing away from
 * the box): three tines that meet 11 units out on the line, plus a cross bar.
 */
export function crowsFoot(x: number, y: number, ux: number, uy: number, rand: Rand) {
  const nx = -uy;
  const ny = ux;
  const px = x + ux * 11;
  const py = y + uy * 11;
  return `${line(px, py, x + nx * 6, y + ny * 6, rand, 0.3)}${line(px, py, x, y, rand, 0.3)}${line(px, py, x - nx * 6, y - ny * 6, rand, 0.3)}${line(px + ux * 4 + nx * 5, py + uy * 4 + ny * 5, px + ux * 4 - nx * 5, py + uy * 4 - ny * 5, rand, 0.3)}`;
}

/** One-side mark: a short bar across the line, 6 units out. */
export function oneMark(x: number, y: number, ux: number, uy: number, rand: Rand) {
  const nx = -uy;
  const ny = ux;
  const px = x + ux * 6;
  const py = y + uy * 6;
  return line(px + nx * 5, py + ny * 5, px - nx * 5, py - ny * 5, rand, 0.3);
}

/** One-to-one mark: two short bars across the line, 6 and 10 units out. */
export function oneOneMark(x: number, y: number, ux: number, uy: number, rand: Rand) {
  return oneMark(x, y, ux, uy, rand) + oneMark(x + ux * 4, y + uy * 4, ux, uy, rand);
}

/** Open arrowhead at (x, y) for a line travelling in the direction (ux, uy). */
export function arrowhead(x: number, y: number, ux: number, uy: number, rand: Rand) {
  const nx = -uy;
  const ny = ux;
  const bx = x - ux * 9;
  const by = y - uy * 9;
  return `${line(bx + nx * 4.5, by + ny * 4.5, x, y, rand, 0.3)}${line(x, y, bx - nx * 4.5, by - ny * 4.5, rand, 0.3)}`;
}
