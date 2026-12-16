import type { Step } from "../content";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI"];

/** Outline of each stratum, top to bottom. The first is the four products standing on the rest. */
const STRATA = [
  "M28 70V34h44v36M84 70V26h44v44M140 70V38h44v32M196 70V30h44v40",
  "M20 76C90 70 170 82 250 75V122C170 128 90 116 20 122Z",
  "M20 128C95 122 170 134 250 127V180C170 186 95 174 20 180Z",
  "M20 186C90 180 175 192 250 185V236C175 242 90 230 20 236Z",
];

/** Hatch fill for each stratum (clipped to its outline). */
const FILLS = [
  "M28 70V34h44v36ZM84 70V26h44v44ZM140 70V38h44v32ZM196 70V30h44v40Z",
  STRATA[1],
  STRATA[2],
  STRATA[3],
];

const LABEL_Y = [50, 100, 155, 211];

/**
 * Pulse Studio as an architectural cross-section: four strata, products on top, proof at the bottom.
 * Strata up to the current step are drawn ([data-lit]): outline, then hatch fill, then label.
 */
export default function Section({ id, steps, current, started }: { id: string; steps: Step[]; current: number; started: boolean }) {
  return (
    <>
    {/* The drawing is decorative for assistive technology: the step list and step controls carry its content. */}
    <p className="visually-hidden" id={`${id}-caption`}>Pulse Studio drawn as a cross-section, one stratum per step from top to bottom; the steps are listed beside it.</p>
    <svg className="diagram section" viewBox="0 0 360 250" aria-hidden="true">
      <defs>
        <pattern id={`${id}-h0`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" /></pattern>
        <pattern id={`${id}-h1`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 0V7" /></pattern>
        <pattern id={`${id}-h2`} width="8" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5H8" /></pattern>
        <pattern id={`${id}-h3`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6M0 3H6" /></pattern>
      </defs>
      <path className="construction-line" d="M12 246H252M12 20V246M8 20h8M8 246h8" />
      {steps.map((step, i) => {
        const lit = started && i <= current;
        const now = started && i === current;
        return (
          <g className="stratum" key={step.title} data-lit={lit || undefined} data-now={now || undefined}>
            <path className="stratum-sketch" d={STRATA[i]} />
            <path className="stratum-fill" d={FILLS[i]} fill={`url(#${id}-h${i})`} />
            <path className="ink stratum-outline" d={STRATA[i]} pathLength={1} />
            <path className="ink stratum-leader" d={`M252 ${LABEL_Y[i] - 4}H266`} pathLength={1} />
            <text className="stratum-label" x={272} y={LABEL_Y[i]}>
              <tspan className="stratum-numeral">{NUMERALS[i]}</tspan> {step.title}
            </text>
          </g>
        );
      })}
    </svg>
    </>
  );
}
