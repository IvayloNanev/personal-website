"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { workItems, type Slug } from "../content";
import CodexDrawing, { DrawingText, captionFor } from "../diagrams/CodexDrawing";
import { ExternalLink, type ChapterProps } from "./shared";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * One project's page: the top strip (back, kicker, previous / next), the facts on the left and the
 * drawing on the right. Opening from a Work plate zooms the page out of the plate's box; closing
 * shrinks it back. Escape clears a selected table first, then closes the project.
 */
export default function ProjectView({ slug, focus, reduced }: ChapterProps & { slug: Slug }) {
  const at = workItems.findIndex((item) => item.slug === slug);
  const project = workItems[at];
  const prev = workItems[(at - 1 + workItems.length) % workItems.length];
  const next = workItems[(at + 1) % workItems.length];
  const [view, setView] = useState<"schema" | "flow">(project.schema ? "schema" : "flow");
  const [selected, setSelected] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  // Phones open the drawing at 1:1 in a sideways-scrolling box; short desktop screens open it fitted.
  const [fit, setFit] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 901px)").matches);
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const drawing = view === "schema" && project.schema ? project.schema : project.flow;
  const captionId = `caption-${project.slug}`;
  const isSchema = drawing.kind === "schema";

  // Zoom from the plate: the page starts at the plate's box (transform from its own box) and grows to fill.
  useBrowserLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !focus.rect || reduced) return;
    const box = root.getBoundingClientRect();
    root.style.setProperty("--zx", `${focus.rect.left - box.left}px`);
    root.style.setProperty("--zy", `${focus.rect.top - box.top}px`);
    root.style.setProperty("--zsx", `${focus.rect.width / box.width}`);
    root.style.setProperty("--zsy", `${focus.rect.height / box.height}`);
  }, [focus.rect, reduced]);

  // Focus: the title after opening from a plate or a link; the same Prev / Next button after a cut.
  useEffect(() => {
    if (focus.via === "cycle") {
      rootRef.current?.querySelector<HTMLButtonElement>(`.project-cycle[data-dir="${focus.dir}"]`)?.focus();
    } else if (focus.via === "plate" || focus.via === "link") {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [focus.via, focus.dir]);

  // When the page has shrunk back, focus returns to its plate.
  const phase = focus.phase;
  useEffect(() => () => {
    window.requestAnimationFrame(() => document.getElementById(`plate-${slug}`)?.focus());
  }, [slug]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      if (selected) setSelected(null);
      else focus.close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, focus]);

  const switchView = (next: "schema" | "flow") => {
    if (next === view) return;
    setView(next);
    setSelected(null);
    setRun((n) => n + 1);
  };


  const caption = selected ? captionFor(drawing, selected) : isSchema ? "Select a table to see what it holds and what it links to." : "Select a stage to see what happens there and what comes next.";

  return (
    <div className="project" ref={rootRef} data-phase={phase} data-zoom={focus.rect && !reduced ? "" : undefined}>
      {focus.via === "cycle" && !reduced && <div className="project-cut" aria-hidden="true" />}
      <nav className="project-strip" aria-label="Project">
        <button type="button" className="project-back" onClick={focus.close}><span aria-hidden="true">←</span> Back to Work</button>
        <p className="project-kicker">{project.kicker}</p>
        <span className="project-cycles">
          <button type="button" className="project-cycle" data-dir="prev" onClick={() => focus.cycle(prev.slug, "prev")}><span aria-hidden="true">‹</span> {prev.title}</button>
          <span aria-hidden="true" className="project-cycle-bar">|</span>
          <button type="button" className="project-cycle" data-dir="next" onClick={() => focus.cycle(next.slug, "next")}>{next.title} <span aria-hidden="true">›</span></button>
        </span>
      </nav>
      <div className="project-grid">
        <div className="project-facts">
          <h2 className="project-title" ref={titleRef} tabIndex={-1}>{project.title}</h2>
          <p className="project-line">{project.line}</p>
          <ul className="fact-list">{project.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
          <p className="project-links">
            {project.liveUrl && <ExternalLink href={project.liveUrl} name={project.title}>Live</ExternalLink>}
            {project.codeUrl && <ExternalLink href={project.codeUrl} name={`${project.title} source code`}>Code</ExternalLink>}
            {project.links?.map((link) => <ExternalLink key={link.url} href={link.url} name={`${link.label} fork branches`}>{link.label}</ExternalLink>)}
          </p>
          {project.credit && <p className="credit">{project.credit}</p>}
        </div>
        <div className="project-drawing">
          <div className="drawing-controls">
            {project.schema && (
              <span className="segmented" role="group" aria-label="Drawing">
                <button type="button" aria-pressed={view === "schema"} onClick={() => switchView("schema")}>Schema</button>
                <button type="button" aria-pressed={view === "flow"} onClick={() => switchView("flow")}>Flow</button>
              </span>
            )}
            <button type="button" className="draw-again" onClick={() => { setSelected(null); setRun((n) => n + 1); }}>Draw again <span aria-hidden="true">↻</span></button>
            <span className="segmented fit-toggle" role="group" aria-label="Drawing size">
              <button type="button" aria-pressed={fit} onClick={() => setFit(true)}>Fit</button>
              <button type="button" aria-pressed={!fit} onClick={() => setFit(false)}>1:1</button>
            </span>
            <details className="read-as-text">
              <summary>Read as text</summary>
              <div className="read-as-text-body"><DrawingText drawing={drawing} /></div>
            </details>
          </div>
          <div className="drawing-plate" data-fit={fit || undefined}>
            <div className="drawing-scroll">
              <CodexDrawing drawing={drawing} run={run} reduced={reduced} selected={selected} onSelect={setSelected} captionId={captionId} />
            </div>
          </div>
          <p className="drawing-caption" id={captionId} aria-live="polite" data-selected={selected ? "" : undefined}>{caption}</p>
        </div>
      </div>
    </div>
  );
}
