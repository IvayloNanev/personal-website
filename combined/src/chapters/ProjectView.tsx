"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { workItems, type Slug } from "../content";
import CodexDrawing, { DrawingText, captionFor } from "../diagrams/CodexDrawing";
import { drawings } from "../schemas";
import { VIEW_H, VIEW_W } from "../schemas/types";

import { ExternalLink } from "./shared";

/** Below this rendered size (px) the drawing's text is too small to read: the drawing opens at 1:1. */
const MIN_TEXT_PX = 10;
/** Smallest text in any drawing, in drawing units (.cd-plate and .cd-inset-row in globals.css, `size` in app/schemas). At 1:1 (720px) it renders at 10.35px. */
const MIN_TEXT_UNITS = 11.5;
/** The drawing has to be this much in view before it starts to ink itself. */
const IN_VIEW = 0.4;

/** Phones and narrow windows: the page scrolls, and the project is one column. */
const narrow = () => window.matchMedia("(max-width: 900px)").matches;

export default function ProjectView({ slug, reduced }: { slug: Slug; reduced: boolean }) {
  const at = workItems.findIndex((item) => item.slug === slug);
  const project = workItems[at];
  const art = drawings[slug];
  const prev = workItems[(at - 1 + workItems.length) % workItems.length];
  const next = workItems[(at + 1) % workItems.length];
  const [view, setView] = useState<"schema" | "flow">(art.schema ? "schema" : "flow");
  const [selected, setSelected] = useState<string | null>(null);
  const [run, setRun] = useState(0);

  const manualSize = useRef(false);
  const [fit, setFit] = useState(true);
  const [cramped, setCramped] = useState(false);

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
  const drawing = view === "schema" && art.schema ? art.schema : art.flow;
  const captionId = `caption-${project.slug}`;
  const isSchema = drawing.kind === "schema";

  const close = () => { location.hash = "work"; };
  useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, []);

  // Preserve readable labels until a visitor chooses their own scale.
  useLayoutEffect(() => {
    const plate = plateRef.current;
    if (!plate) return;
    const measure = () => {
      const width = Math.min(plate.clientWidth - 12, (plate.clientHeight - 12) * VIEW_W / VIEW_H);
      const small = narrow() || width * MIN_TEXT_UNITS / VIEW_W < MIN_TEXT_PX;
      setCramped(small);
      if (!small || !manualSize.current) setFit(!small);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(plate);
    return () => observer.disconnect();
  }, []);

  // Delay mobile drawing until the plate scrolls into view.
  useEffect(() => {
    const plate = plateRef.current;
    if (inView) return;
    if (!plate || !narrow() || !("IntersectionObserver" in window)) { setInView(true); return; }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= IN_VIEW) { setInView(true); observer.disconnect(); }
    }, { threshold: [0, IN_VIEW, 1] });
    observer.observe(plate);
    return () => observer.disconnect();
  }, [inView]);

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
    plateRef.current?.querySelector(".drawing-scroll")?.scrollTo(0, 0);
    setRun((n) => n + 1);
  };

  const choose = (value: boolean) => {
    manualSize.current = true;
    setFit(value);
  };

  useEffect(() => {
    if (selected && narrow()) captionRef.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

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
    <div className="project" ref={rootRef}>
      <nav className="project-strip" aria-label="Project">
        <button type="button" className="project-back" onClick={close}><span aria-hidden="true">←</span> Back to Work</button>
        <p className="project-kicker">{project.kicker}</p>
        <span className="project-cycles">
          <button type="button" className="project-cycle" data-dir="prev" onClick={() => { location.hash = prev.slug; }}><span aria-hidden="true">‹</span> {prev.title}</button>
          <span aria-hidden="true" className="project-cycle-bar">|</span>
          <button type="button" className="project-cycle" data-dir="next" onClick={() => { location.hash = next.slug; }}>{next.title} <span aria-hidden="true">›</span></button>
        </span>
      </nav>
      <div className="project-grid">
        <div className="project-facts" ref={factsRef} data-scrolls={factsScroll || undefined}>
          <div className="facts-head">
            <h1 className="project-title" ref={titleRef} tabIndex={-1}>{project.title}</h1>
            <button className="jump" type="button" onClick={() => {
              const controls = rootRef.current?.querySelector<HTMLElement>(".drawing-controls");
              controls?.scrollIntoView({block:"start"});
              controls?.querySelector("button")?.focus({preventScroll:true});
            }}>Explore drawing ↓</button>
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
          {!fit && <span className="pan-hint">Scroll across the drawing or choose Fit to see it all.</span>}
          <div className="drawing-plate" ref={plateRef} data-fit={fit || undefined}>
            <div className="drawing-scroll" tabIndex={fit ? undefined : 0} aria-label="Project drawing" role="region">
              <CodexDrawing drawing={drawing} run={run} start={inView} reduced={reduced} selected={selected} onSelect={setSelected} captionId={captionId} />
            </div>
          </div>
          <p className="drawing-caption" id={captionId} ref={captionRef} aria-live="polite" tabIndex={captionScrolls ? 0 : undefined} data-selected={selected ? "" : undefined}>{caption}</p>
        </div>
      </div>
    </div>
  );
}
