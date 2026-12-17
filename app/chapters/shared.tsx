import { reels, type ReelKey } from "../content";
import type { ProjectFocus } from "../motion/useProjectFocus";

/** What every chapter receives from the page. */
export type ChapterProps = { index: number; focus: ProjectFocus; goTo: (key: ReelKey) => void; reduced: boolean };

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
