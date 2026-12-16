import type { Step } from "../content";

/** Wheel geometry: large and small wheels alternate high and low so neighbours mesh. */
const BIG = 34;
const SMALL = 26;
const X0 = 82;
const DX = 55.4;
const Y_HIGH = 60;
const Y_LOW = 93;

type Wheel = { x: number; y: number; r: number };

function wheels(count: number): Wheel[] {
  return Array.from({ length: count }, (_, i) => ({ x: X0 + i * DX, y: i % 2 ? Y_LOW : Y_HIGH, r: i % 2 ? SMALL : BIG }));
}

const f = (n: number) => Number(n.toFixed(2));

/** Radial teeth around the rim, as one path so it inks in one stroke. */
function teethPath({ x, y, r }: Wheel) {
  const n = Math.round((2 * Math.PI * r) / 9);
  let d = "";
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    d += `M${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)}L${f(x + Math.cos(a) * (r + 4))} ${f(y + Math.sin(a) * (r + 4))}`;
  }
  return d;
}

/** Hub and six spokes. */
function spokesPath({ x, y, r }: Wheel) {
  let d = "";
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    d += `M${f(x + Math.cos(a) * 6)} ${f(y + Math.sin(a) * 6)}L${f(x + Math.cos(a) * (r - 3))} ${f(y + Math.sin(a) * (r - 3))}`;
  }
  return d;
}

/** A small tooth drawn where this wheel meets the previous one. */
function toothPath(prev: Wheel, w: Wheel) {
  const dx = w.x - prev.x;
  const dy = w.y - prev.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const px = prev.x + ux * (prev.r + 2);
  const py = prev.y + uy * (prev.r + 2);
  const nx = -uy * 5;
  const ny = ux * 5;
  return `M${f(px - ux * 5)} ${f(py - uy * 5)}L${f(px + nx)} ${f(py + ny)}L${f(px + ux * 5)} ${f(py + uy * 5)}L${f(px - nx)} ${f(py - ny)}Z`;
}

/**
 * SyncFlow as a Leonardo-style gear train: one numbered wheel per step. Wheels up to the current step
 * are inked ([data-lit]); the current one turns 30° once and takes a brass wash ([data-now]).
 * Decorative detail lives in globals.css. The SVG is aria-hidden; its text equivalent is the step list beside it.
 */
export default function GearTrain({ id, steps, current, started }: { id: string; steps: Step[]; current: number; started: boolean }) {
  const list = wheels(steps.length);
  return (
    <>
    {/* The drawing is decorative for assistive technology: the step list and step controls carry its content. */}
    <p className="visually-hidden" id={`${id}-caption`}>SyncFlow pipeline drawn as a gear train, one wheel per step; the steps are listed below.</p>
    <svg className="diagram gear-train" viewBox="0 0 440 152" aria-hidden="true">
      <path className="construction-line" d="M20 147H420M20 143v8M420 143v8M220 143v8" />
      {list.map((w, i) => {
        const lit = started && i <= current;
        const now = started && i === current;
        return (
          <g className="gear" key={i} data-lit={lit || undefined} data-now={now || undefined}>
            <circle className="gear-sketch" cx={w.x} cy={w.y} r={w.r} />
            <circle className="gear-wash" cx={w.x} cy={w.y} r={w.r - 1} />
            <circle className="ink gear-rim" cx={w.x} cy={w.y} r={w.r} pathLength={1} />
            <g className="gear-turn">
              <path className="ink gear-teeth" d={teethPath(w)} pathLength={1} />
              <path className="ink gear-spokes" d={spokesPath(w)} pathLength={1} />
              <circle className="ink gear-hub" cx={w.x} cy={w.y} r={6} pathLength={1} />
            </g>
            {i > 0 && <path className="ink gear-tooth" d={toothPath(list[i - 1], w)} pathLength={1} />}
            <text className="gear-number" x={w.x} y={i % 2 ? w.y + w.r + 18 : w.y - w.r - 10} textAnchor="middle">{i + 1}</text>
          </g>
        );
      })}
    </svg>
    </>
  );
}
