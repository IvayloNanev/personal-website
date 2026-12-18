"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { workItems, type Slug } from "../content";
import CodexDrawing, { DrawingText, captionFor } from "../diagrams/CodexDrawing";
import { drawings } from "../schemas";
import { VIEW_H, VIEW_W } from "../schemas/types";
import { revealDeepLink } from "../motion/deepLink";
import { ExternalLink, type ChapterProps } from "./shared";

/** Below this rendered size (px) the drawing's text is too small to read: the drawing opens at 1:1. */
const MIN_TEXT_PX = 10;
/** Smallest text in any drawing, in drawing units (.cd-plate and .cd-inset-row in globals.css, `size` in app/schemas). At 1:1 (720px) it renders at 10.35px. */
const MIN_TEXT_UNITS = 11.5;
/** The drawing has to be this much in view before it starts to ink itself. */
const IN_VIEW = 0.4;

/** Phones and narrow windows: the page scrolls, and the project is one column. */
const narrow = () => window.matchMedia("(max-width: 900px)").matches;

/**
 * One project's page: the top strip (back, kicker, previous / next), the facts on the left and the
 * drawing on the right. Opening from a Work plate zooms the page out of the plate's box; closing
 * shrinks it back. Escape closes "Read as text" first, then clears a selected table, then closes the project.
 */
export default function ProjectView({ slug, focus, reduced }: ChapterProps & { slug: Slug }) {
  const at = workItems.findIndex((item) => item.slug === slug);
  const project = workItems[at];
  const art = drawings[slug];
  const prev = workItems[(at - 1 + workItems.length) % workItems.length];
  const next = workItems[(at + 1) % workItems.length];
  const [view, setView] = useState<"schema" | "flow">(art.schema ? "schema" : "flow");
  const [selected, setSelected] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  // Fit (the whole drawing, scaled to its box) or 1:1 (720px wide, in a box that scrolls). Set before the first
  // paint from the box's size: 1:1 wherever Fit would set the column text below MIN_COL_PX, and always on phones.
  const [fit, setFit] = useState(true);
  const [cramped, setCramped] = useState(false);
  const chosen = useRef(false);
  const [inView, setInView] = useState(() => !narrow());
  const [factsScroll, setFactsScroll] = useState(false);
  // Very short screens fold the facts into a "Facts" disclosure, so the drawing gets the height (globals.css).
  const [factsOpen, setFactsOpen] = useState(false);
  const [captionScrolls, setCaptionScrolls] = useState(false);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const factsRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDetailsElement>(null);
  /** Set when the page is closed with Back or Escape: only then does focus go back to its plate. */
  const closing = useRef(false);
  const drawing = view === "schema" && art.schema ? art.schema : art.flow;
  const captionId = `caption-${project.slug}`;
  const isSchema = drawing.kind === "schema";

  const close = () => {
    closing.current = true;
    focus.close();
  };

  // On a phone the page is scrolled to the project's top (after a plate, a cut, or a link that left the page
  // scrolled past it), before the zoom is measured, so the zoom starts from where the plate now is. Then the page grows out of the plate's box.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let dy = 0;
    if (narrow() && (focus.via === "plate" || focus.via === "cycle" || root.getBoundingClientRect().top < 0)) {
      const before = window.scrollY;
      root.scrollIntoView({ block: "start", behavior: "instant" });
      dy = window.scrollY - before;
    }
    if (!focus.rect || reduced) return;
    const box = root.getBoundingClientRect();
    root.style.setProperty("--zx", `${focus.rect.left - box.left}px`);
    root.style.setProperty("--zy", `${focus.rect.top - dy - box.top}px`);
    root.style.setProperty("--zsx", `${focus.rect.width / box.width}`);
    root.style.setProperty("--zsy", `${focus.rect.height / box.height}`);
    // Mount only: the zoom is measured once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When the zoom ends the Work label above the page goes away; on a phone the page is kept at the top.
  const phase = focus.phase;
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !narrow()) return;
    if (phase === "open" && focus.via === "plate" && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start", behavior: "instant" });
    // Closing on a phone: the plate is brought into view, so the page visibly shrinks back into it.
    if (phase === "closing") document.getElementById(`plate-${slug}`)?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [phase, focus.via, slug]);

  // Focus: the title after opening from a plate, a link or the arrow keys; the same Prev / Next button after a cut
  // from the strip. After the frame's "Next project" button, focus stays on it (desktop) or goes to the title (phones,
  // where the button is below the page).
  useEffect(() => {
    if (focus.via === "cycle" && focus.from === "strip") {
      rootRef.current?.querySelector<HTMLButtonElement>(`.project-cycle[data-dir="${focus.dir}"]`)?.focus({ preventScroll: true });
    } else if (focus.via === "cycle" && focus.from === "frame") {
      if (narrow()) titleRef.current?.focus({ preventScroll: true });
    } else {
      titleRef.current?.focus({ preventScroll: true });
    }
    // Mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When the page is closed with Back or Escape, focus returns to its plate (scrolled into view on phones).
  useEffect(() => () => {
    if (!closing.current) return;
    window.requestAnimationFrame(() => {
      const plate = document.getElementById(`plate-${slug}`);
      if (!plate) return;
      if (narrow()) plate.scrollIntoView({ block: "center", behavior: "instant" });
      plate.focus({ preventScroll: true });
    });
  }, [slug]);

  // Fit or 1:1, from the drawing box's size; the Fit | 1:1 toggle shows wherever 1:1 is the default.
  useLayoutEffect(() => {
    const plate = plateRef.current;
    if (!plate) return;
    const measure = () => {
      const small = narrow() || (() => {
        // Layout size, not the on-screen box: during the zoom the page is scaled down.
        const fitted = Math.min(plate.clientWidth - 12, ((plate.clientHeight - 12) * VIEW_W) / VIEW_H);
        return (fitted / VIEW_W) * MIN_TEXT_UNITS < MIN_TEXT_PX;
      })();
      setCramped(small);
      if (!chosen.current) setFit(!small);
    };
    measure();
    // A link that opened this project hid the chapter until now; it is shown in its final layout.
    revealDeepLink();
    const observer = new ResizeObserver(measure);
    observer.observe(plate);
    return () => observer.disconnect();
  }, []);

  // On wide screens the drawing is in view and starts at once. On phones it opens below the fold: it starts once the
  // zoom has ended and it is at least 40% in view (during the zoom the page is drawn inside the plate's box).
  useEffect(() => {
    const plate = plateRef.current;
    if (inView) return;
    if (!plate || !narrow() || !("IntersectionObserver" in window)) { setInView(true); return; }
    if (phase !== "open") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= IN_VIEW) { setInView(true); observer.disconnect(); }
    }, { threshold: [0, IN_VIEW, 1] });
    observer.observe(plate);
    return () => observer.disconnect();
  }, [phase, inView]);

  // A facts column that has to scroll fades at its foot, so the cut is not read as the end of the text.
  useLayoutEffect(() => {
    const facts = factsRef.current;
    if (!facts) return;
    const measure = () => setFactsScroll(facts.scrollHeight > facts.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(facts);
    return () => observer.disconnect();
  }, []);

  // Escape, one layer at a time: "Read as text", then the selected table, then the project.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      const text = textRef.current;
      if (factsOpen) {
        setFactsOpen(false);
        rootRef.current?.querySelector<HTMLButtonElement>(".facts-toggle")?.focus();
      } else if (text?.open) {
        text.open = false;
        if (text.contains(document.activeElement)) text.querySelector("summary")?.focus();
      } else if (selected) setSelected(null);
      else close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const switchView = (next: "schema" | "flow") => {
    if (next === view) return;
    setView(next);
    setSelected(null);
    setRun((n) => n + 1);
  };

  const choose = (value: boolean) => {
    chosen.current = true;
    setFit(value);
  };

  const caption = selected ? captionFor(drawing, selected)
    : isSchema ? "Select a table to see what it holds and what it links to."
      : drawing.kind === "sketch" ? "Select a part of the sketch to see what changed."
        : "Select a stage to see what happens there and what comes next.";

  // A caption longer than its strip scrolls; it then takes focus, so it can be scrolled from the keyboard.
  useLayoutEffect(() => {
    const strip = captionRef.current;
    if (!strip) return;
    const measure = () => setCaptionScrolls(strip.scrollHeight > strip.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [caption]);

  return (
    <div className="project" ref={rootRef} data-phase={phase} data-zoom={focus.rect && !reduced ? "" : undefined}>
      {focus.via === "cycle" && !reduced && <div className="project-cut" aria-hidden="true" />}
      <nav className="project-strip" aria-label="Project">
        <button type="button" className="project-back" onClick={close}><span aria-hidden="true">←</span> Back to Work</button>
        <p className="project-kicker">{project.kicker}</p>
        <span className="project-cycles">
          <button type="button" className="project-cycle" data-dir="prev" onClick={() => focus.cycle(prev.slug, "prev", "strip")}><span aria-hidden="true">‹</span> {prev.title}</button>
          <span aria-hidden="true" className="project-cycle-bar">|</span>
          <button type="button" className="project-cycle" data-dir="next" onClick={() => focus.cycle(next.slug, "next", "strip")}>{next.title} <span aria-hidden="true">›</span></button>
        </span>
      </nav>
      <div className="project-grid">
        <div className="project-facts" ref={factsRef} data-scrolls={factsScroll || undefined}>
          <div className="facts-head">
            <h2 className="project-title" ref={titleRef} tabIndex={-1}>{project.title}</h2>
            <button type="button" className="facts-toggle" aria-expanded={factsOpen} aria-controls={`facts-${project.slug}`} onClick={() => setFactsOpen((open) => !open)}>Facts <span aria-hidden="true">{factsOpen ? "▴" : "▾"}</span></button>
          </div>
          <div className="facts-more" id={`facts-${project.slug}`} data-open={factsOpen || undefined}>
          <p className="facts-kicker">{project.kicker}</p>
          <p className="project-line">{project.line}</p>
          <ul className="fact-list">{project.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
          <p className="project-links">
            {project.liveUrl && <ExternalLink href={project.liveUrl} name={project.title}>Live</ExternalLink>}
            {project.codeUrl && <ExternalLink href={project.codeUrl} name={`${project.title} source code`}>Code</ExternalLink>}
            {project.links?.map((link) => <ExternalLink key={link.url} href={link.url} name={`${link.label} fork branches`}>{link.label}</ExternalLink>)}
          </p>
          {project.credit && <p className="credit">{project.credit}</p>}
          </div>
        </div>
        <div className="project-drawing" data-cramped={cramped || undefined}>
          <div className="drawing-controls">
            {art.schema && (
              <span className="segmented" role="group" aria-label="Drawing">
                <button type="button" aria-pressed={view === "schema"} onClick={() => switchView("schema")}>Schema</button>
                <button type="button" aria-pressed={view === "flow"} onClick={() => switchView("flow")}>Flow</button>
              </span>
            )}
            <button type="button" className="draw-again" onClick={() => { setSelected(null); setRun((n) => n + 1); }}>Draw again <span aria-hidden="true">↻</span></button>
            <span className="segmented fit-toggle" role="group" aria-label="Drawing size">
              <button type="button" aria-pressed={fit} onClick={() => choose(true)}>Fit</button>
              <button type="button" aria-pressed={!fit} onClick={() => choose(false)}>1:1</button>
            </span>
            <details className="read-as-text" ref={textRef}>
              <summary>Read as text</summary>
              <div className="read-as-text-body" tabIndex={0} role="region" aria-label="Drawing as text"><DrawingText drawing={drawing} /></div>
            </details>
          </div>
          <div className="drawing-plate" ref={plateRef} data-fit={fit || undefined}>
            <div className="drawing-scroll">
              <CodexDrawing drawing={drawing} run={run} start={inView} reduced={reduced} selected={selected} onSelect={setSelected} captionId={captionId} />
            </div>
          </div>
          <p className="drawing-caption" id={captionId} ref={captionRef} aria-live="polite" tabIndex={captionScrolls ? 0 : undefined} data-selected={selected ? "" : undefined}>{caption}</p>
        </div>
      </div>
    </div>
  );
}
