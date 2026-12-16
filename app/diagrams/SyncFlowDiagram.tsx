import type { Step } from "../content";

const NODE = { x: 30, w: 340, h: 64, gap: 34, top: 16 };
const y = (i: number) => NODE.top + i * (NODE.h + NODE.gap);

/**
 * SyncFlow's pipeline as a pinned diagram. The picture is an inline SVG (role="img", with <title> and <desc>);
 * the list beside it carries the same steps as text, so screen readers and no-JS visitors get everything.
 * app/motion/Observer.tsx lights a node and draws the connector into it as each list item reaches mid-screen.
 */
export default function SyncFlowDiagram({ id, steps, heading: Heading = "h4" }: { id: string; steps: Step[]; heading?: "h3" | "h4" }) {
  const height = y(steps.length - 1) + NODE.h + NODE.top;
  return (
    <div className="diagram flow" data-steps="">
      <div className="diagram-visual">
        <svg viewBox={`0 0 400 ${height}`} role="img" aria-labelledby={`${id}-title ${id}-desc`} className="flow-svg">
          <title id={`${id}-title`}>SyncFlow pipeline</title>
          <desc id={`${id}-desc`}>{steps.map((step, i) => `${i + 1}. ${step.title}`).join(", ")}.</desc>
          {steps.slice(1).map((step, i) => (
            <path
              key={step.title}
              className="flow-link"
              data-n={i + 2}
              d={`M200 ${y(i) + NODE.h} V${y(i + 1)}`}
              pathLength={1}
            />
          ))}
          {steps.map((step, i) => (
            <g key={step.title} className="flow-node" data-n={i + 1}>
              <rect x={NODE.x} y={y(i)} width={NODE.w} height={NODE.h} rx={NODE.h / 2} />
              <circle cx={NODE.x + 34} cy={y(i) + NODE.h / 2} r={17} />
              <text className="flow-num" x={NODE.x + 34} y={y(i) + NODE.h / 2 + 5} textAnchor="middle">
                {i + 1}
              </text>
              <text className="flow-title" x={NODE.x + 66} y={y(i) + NODE.h / 2 + 6}>
                {step.title}
              </text>
              <text className="flow-tag" x={NODE.x + NODE.w - 26} y={y(i) + NODE.h / 2 + 5} textAnchor="end">
                {step.tag}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ol className="diagram-steps">
        {steps.map((step, i) => (
          <li key={step.title} data-step-trigger={i + 1} data-n={i + 1}>
            <span className="step-index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Heading>{step.title}</Heading>
            <p>{step.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
