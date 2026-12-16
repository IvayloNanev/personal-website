import type { CSSProperties } from "react";
import type { Step } from "../content";

const CX = 240;
const HALF_W = 180;
const HALF_H = 46;
const DEPTH = 14;
const MID = 220;
const PITCH = 30;

/**
 * Pulse Studio as four stacked layers that pull apart as the list beside them scrolls past.
 * Inline SVG (role="img", with <title> and <desc>) plus a visible <ol> with the same content.
 */
export default function PulseStack({ id, layers, heading: Heading = "h4" }: { id: string; layers: Step[]; heading?: "h3" | "h4" }) {
  const order = layers.map((layer, i) => ({ layer, i })).reverse(); // draw the bottom slab first so upper slabs sit on top
  return (
    <div className="diagram stack" data-steps="">
      <div className="diagram-visual">
        <svg viewBox="0 0 480 440" role="img" aria-labelledby={`${id}-title ${id}-desc`} className="stack-svg">
          <title id={`${id}-title`}>Pulse Studio layers</title>
          <desc id={`${id}-desc`}>{layers.map((layer) => `${layer.title}: ${layer.tag}`).join("; ")}.</desc>
          {order.map(({ layer, i }) => {
            const cy = MID + (i - 1.5) * PITCH;
            const top = `${CX},${cy - HALF_H} ${CX + HALF_W},${cy} ${CX},${cy + HALF_H} ${CX - HALF_W},${cy}`;
            const left = `${CX - HALF_W},${cy} ${CX},${cy + HALF_H} ${CX},${cy + HALF_H + DEPTH} ${CX - HALF_W},${cy + DEPTH}`;
            const right = `${CX},${cy + HALF_H} ${CX + HALF_W},${cy} ${CX + HALF_W},${cy + DEPTH} ${CX},${cy + HALF_H + DEPTH}`;
            return (
              <g key={layer.title} className="slab" data-n={i + 1} style={{ "--i": i - 1.5 } as CSSProperties}>
                <polygon className="slab-side" points={left} />
                <polygon className="slab-side slab-side-r" points={right} />
                <polygon className="slab-top" points={top} />
                <text className="slab-title" x={CX} y={cy + 2} textAnchor="middle">
                  {layer.title}
                </text>
                <text className="slab-tag" x={CX} y={cy + 22} textAnchor="middle">
                  {layer.tag}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <ol className="diagram-steps">
        {layers.map((layer, i) => (
          <li key={layer.title} data-step-trigger={i + 1} data-n={i + 1}>
            <span className="step-index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Heading>{layer.title}</Heading>
            <p>{layer.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
