import { useRef } from "react";
import { reels, type Step } from "../content";

/** Stagger step for the chapter reveal (see --stagger in globals.css). */
export const step = (n: number) => ({ "--i": Math.min(n, 5) }) as React.CSSProperties;

/** Chapter heading: the reel number, then the reel label or, for project chapters, the kicker. */
export function ChapterLabel({ index, text }: { index: number; text?: string }) {
  const reel = reels[index];
  return (
    <p className="chapter-label" style={step(0)}>
      <span>{reel.number}</span>
      {text ?? `${reel.label}${reel.subtitle ? ` · ${reel.subtitle}` : ""}`}
    </p>
  );
}

export function ExternalArrow() {
  return <span className="link-arrow" aria-hidden="true">↗</span>;
}

/** Appended to the accessible name after the visible text, so the name starts with what is on screen (WCAG 2.5.3). */
export function NewTab() {
  return <span className="visually-hidden"> (opens in new tab)</span>;
}

export function ExternalLink({ href, children, name }: { href: string; children: React.ReactNode; name: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children} <ExternalArrow /><span className="visually-hidden"> {name} (opens in new tab)</span>
    </a>
  );
}

/**
 * Step controls for a diagram: a roving-tabindex row of numbered steps (arrow keys, Home and End move
 * within it), previous/next buttons, a "Step n of m" status that becomes a live region only after the
 * visitor has used the controls, and every step's text as an ordered list. Only the current step's text
 * shows on desktop; on narrow screens and with reduced motion all of them do.
 */
export function StepControls({ name, steps, current, announce, go }: { name: string; steps: Step[]; current: number; announce: boolean; go: (index: number) => void }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const move = (index: number) => {
    const next = Math.max(0, Math.min(steps.length - 1, index));
    go(next);
    rowRef.current?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: current + 1, ArrowDown: current + 1, ArrowLeft: current - 1, ArrowUp: current - 1, Home: 0, End: steps.length - 1 };
    if (!(event.key in keys) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.stopPropagation();
    move(keys[event.key]);
  };
  const atStart = current === 0;
  const atEnd = current === steps.length - 1;
  return (
    <div className="step-controls">
      <div className="step-row" role="group" aria-label={`${name} steps`} ref={rowRef} onKeyDown={onKeyDown}>
        {steps.map((s, i) => (
          <button type="button" key={s.title} className="step-chip" tabIndex={i === current ? 0 : -1} aria-current={i === current ? "step" : undefined} onClick={() => go(i)}>
            <b>{i + 1}</b> {s.title}
          </button>
        ))}
      </div>
      <div className="step-nav">
        <button type="button" className="step-arrow" aria-label="Previous step" aria-disabled={atStart} onClick={() => { if (!atStart) go(current - 1); }}>‹</button>
        <p className="step-status">Step {current + 1} of {steps.length}</p>
        {/* Present from the start but empty until the visitor uses the controls, so auto-play stays silent. */}
        <span className="visually-hidden" aria-live="polite">{announce ? `Step ${current + 1} of ${steps.length}: ${steps[current].title}` : ""}</span>
        <button type="button" className="step-arrow" aria-label="Next step" aria-disabled={atEnd} onClick={() => { if (!atEnd) go(current + 1); }}>›</button>
      </div>
      <ol className="step-list">
        {steps.map((s, i) => (
          <li key={s.title} data-current={i === current || undefined} aria-current={i === current ? "step" : undefined}>
            <span className="step-list-title"><b>{i + 1}</b> {s.title}</span>
            <span className="step-list-detail">{s.detail}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
