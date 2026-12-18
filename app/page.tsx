"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import About from "./chapters/About";
import Contact from "./chapters/Contact";
import Home from "./chapters/Home";
import Work from "./chapters/Work";
import type { ChapterProps } from "./chapters/shared";
import { reels, workItems, type ReelKey, type Slug } from "./content";
import { useProjectFocus } from "./motion/useProjectFocus";
import { revealDeepLink } from "./motion/deepLink";
import { useDocumentPause, useReelTransition } from "./useReelTransition";

function Reel({ active, moving, reel }: { active: boolean; moving: boolean; reel: ReelKey }) {
  return (
    <span className={`reel-object ${active ? "is-loaded" : ""} ${moving ? "is-moving" : ""}`} aria-hidden="true">
      <svg className="machine-sketch" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="44" className="construction" />
        <circle cx="50" cy="50" r="5" />
        {/* 01 Home: a compass rose */}
        {reel === "home" && <><circle cx="50" cy="50" r="25" /><path d="M50 25v50M25 50h50M32 32l36 36M68 32 32 68" /></>}
        {/* 02 Work: a drafting square with three stacked plates */}
        {reel === "work" && <><path d="M20 20v60h34M26 20v54h28M20 20h6M54 74v6" /><path d="M50 24h30v20M80 24v0M44 32h30v20M74 32v20M38 40h30v22H38Z" /><path d="M42 47h18M42 53h12" /></>}
        {/* 03 About: dividers and a square */}
        {reel === "about" && <><circle cx="56" cy="22" r="4" /><path d="M54 26 40 78M58 26l14 52M45 60c7 4 15 4 22 0M20 28v46h18M20 40h5M20 52h5M20 64h5" /></>}
        {/* 04 Contact: a spiral */}
        {reel === "contact" && <><path d="M50 18c21 0 32 15 32 32S68 82 50 82 18 68 18 50c0-13 10-23 23-23 14 0 24 10 24 23 0 10-7 17-16 17-8 0-14-6-14-14 0-6 5-11 11-11 5 0 9 4 9 9" /></>}
      </svg>
    </span>
  );
}

/** Arrow keys switch reels only when focus is on the page itself, a reel button or the Next button, so links and scrollable areas keep their native arrow-key behaviour. */
function arrowKeysSwitchReels(element: Element | null) {
  return !element || element === document.body || element.classList.contains("reel-control") || element.classList.contains("next-reel");
}

/** While a project is open, ← / → turn to the previous / next project when focus is on the page, the project's title, the screen or the Next button (not inside a control). */
function arrowKeysTurnProjects(element: Element | null) {
  return !element || element === document.body || element.id === "projection-screen" || element.classList.contains("project-title") || element.classList.contains("next-reel");
}

/** Units digit of the folio number, drawn as a 1–N strip that rolls to the current value. Decorative: the text sits beside it in a visually hidden span. */
function RollingDigit({ value }: { value: number }) {
  return (
    <span className="digit-roll" aria-hidden="true">
      <span className="digit-stack" style={{ transform: `translateY(${-(value - 1)}em)` }}>
        {reels.map((_, n) => <span key={n}>{n + 1}</span>)}
      </span>
    </span>
  );
}

const chapters: Record<ReelKey, { component: (props: ChapterProps) => React.ReactNode; className: string }> = {
  home: { component: Home, className: "opening-chapter home-chapter" },
  work: { component: Work, className: "work-chapter" },
  about: { component: About, className: "about-chapter" },
  contact: { component: Contact, className: "contact-chapter" },
};

function ProjectedChapter({ state, ...props }: ChapterProps & { state: "idle" | "enter" | "leave" }) {
  const { component: Body, className } = chapters[reels[props.index].key];
  const leaving = state === "leave";
  return (
    <div className={`chapter ${className}`} data-state={state} aria-hidden={leaving || undefined} inert={leaving || undefined}>
      <Body {...props} />
    </div>
  );
}

/** URL hash for a reel, or for a project on the Work reel: #home, #work, #work-syncflow, … */
const hashFor = (reel: ReelKey, project: Slug | null) => (project ? `work-${project}` : reel);

function parseHash(hash: string): { reel: number; project: Slug | null } | null {
  const name = hash.replace(/^#/, "");
  const reel = reels.findIndex((item) => item.key === name);
  if (reel >= 0) return { reel, project: null };
  const project = workItems.find((item) => `work-${item.slug}` === name);
  if (project) return { reel: reels.findIndex((item) => item.key === "work"), project: project.slug };
  return null;
}

export default function Page() {
  const { active, activeKey, leaving, go, reduced } = useReelTransition(220);
  const focus = useProjectFocus(reduced);
  const { reset } = focus;
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const houseRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  useDocumentPause(screenRef);

  // The project page loads on its own chunk; fetch it once the first screen has settled, so a plate opens at once.
  useEffect(() => {
    const timer = window.setTimeout(() => { import("./chapters/ProjectView"); }, 2500);
    return () => window.clearTimeout(timer);
  }, []);

  const loadReel = useCallback((index: number) => {
    if (index === active) return false;
    reset(null);
    go(index);
    return true;
  }, [active, go, reset]);

  const goTo = useCallback((key: ReelKey) => { loadReel(reels.findIndex((item) => item.key === key)); }, [loadReel]);

  // Hash: read once on load and on every hashchange; written with replaceState, so Back leaves the site as before.
  // The handlers read go/reset through a ref, so a change of the reduced-motion preference does not re-read the hash.
  const navigate = useRef({ go, reset });
  useEffect(() => { navigate.current = { go, reset }; }, [go, reset]);
  // Set while a navigation from the hash is pending, so the stale state of that render is not written back.
  const fromHash = useRef(true);
  // A reel opened by the page's link is shown once it is in place (a project's page shows itself when it mounts).
  const deepReel = useRef<number | null>(null);
  useEffect(() => {
    const apply = (initial: boolean) => {
      const target = parseHash(window.location.hash);
      if (initial) {
        fromHash.current = Boolean(target);
        if (!target || target.reel === 0) revealDeepLink();
        else if (!target.project) deepReel.current = target.reel;
      }
      if (!target) return;
      navigate.current.go(target.reel, initial);
      navigate.current.reset(target.project);
    };
    apply(true);
    const onHashChange = () => apply(false);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useLayoutEffect(() => {
    if (deepReel.current !== null && deepReel.current === active) { deepReel.current = null; revealDeepLink(); }
  }, [active]);

  useEffect(() => {
    if (fromHash.current) { fromHash.current = false; return; }
    const hash = `#${hashFor(reels[active].key, focus.project)}`;
    if (window.location.hash === hash || (!window.location.hash && hash === "#home")) return;
    window.history.replaceState(null, "", hash);
  }, [active, focus.project]);

  // Cycle through the Work pages in the strip's order (after Fixes in the open comes SyncFlow again).
  const { cycle } = focus;
  const turnProject = useCallback((dir: "prev" | "next", from: "frame" | "keys") => {
    if (!focus.project) return;
    const at = workItems.findIndex((item) => item.slug === focus.project);
    const to = workItems[(at + (dir === "next" ? 1 : -1) + workItems.length) % workItems.length];
    cycle(to.slug, dir, from);
  }, [focus.project, cycle]);
  const projectOpen = reels[active].key === "work" && focus.project !== null;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      if (projectOpen && ["ArrowLeft", "ArrowRight"].includes(event.key) && arrowKeysTurnProjects(document.activeElement)) {
        event.preventDefault();
        turnProject(event.key === "ArrowRight" ? "next" : "prev", "keys");
        return;
      }
      if (!arrowKeysSwitchReels(document.activeElement)) return;
      let next: number;
      if (["ArrowDown", "ArrowRight"].includes(event.key)) next = (active + 1) % reels.length;
      else if (["ArrowUp", "ArrowLeft"].includes(event.key)) next = (active - 1 + reels.length) % reels.length;
      else return;
      event.preventDefault();
      if (loadReel(next)) document.getElementById(`reel-${reels[next].key}`)?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, loadReel, projectOpen, turnProject]);

  // The opening countdown runs on CSS alone (it hides itself when its 1.4s
  // animation ends); any input skips it. The overlay is also removed when that
  // animation ends, or 1.4s after navigation start, whichever comes first, so a
  // late hydration never keeps it up longer.
  useEffect(() => {
    const house = houseRef.current;
    const intro = house?.querySelector<HTMLElement>(".intro");
    if (!house || !intro) return;
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    const skip = () => {
      house.dataset.intro = "skip";
      window.clearTimeout(done);
      intro.removeEventListener("animationend", onEnd);
      for (const name of events) window.removeEventListener(name, skip, true);
    };
    const onEnd = (event: AnimationEvent) => { if (event.target === intro) skip(); };
    for (const name of events) window.addEventListener(name, skip, { capture: true, passive: true });
    intro.addEventListener("animationend", onEnd);
    const done = window.setTimeout(skip, Math.max(0, 1400 - performance.now()));
    // On phones a link to a reel or project waits for its chapter with everything hidden (globals.css): no countdown.
    if (document.documentElement.hasAttribute("data-deep") && window.matchMedia("(max-width: 900px)").matches) skip();
    return skip;
  }, []);

  // Cursor light and beam: fine pointers only. The variables are written on the
  // elements that read them (the light and the beam), not on the page root. A frame is requested only from pointermove, so nothing runs
  // while the pointer is still, and the screen's position is measured again only
  // after a resize or scroll.
  useEffect(() => {
    const screen = screenRef.current;
    const light = lightRef.current;
    const beam = beamRef.current;
    if (!screen || !light || !beam || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    let box: DOMRect | null = null;
    const invalidate = () => { box = null; };
    const paint = () => {
      frame = 0;
      box ??= screen.getBoundingClientRect();
      light.style.setProperty("--mx", `${x - box.left}px`);
      light.style.setProperty("--my", `${y - box.top}px`);
      const px = ((x / window.innerWidth) * 2 - 1).toFixed(3);
      const py = ((y / window.innerHeight) * 2 - 1).toFixed(3);
      beam.style.setProperty("--px", px);
      beam.style.setProperty("--py", py);
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("scroll", invalidate, { capture: true });
      window.cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const toggleSound = () => {
    if (soundOn) {
      audioRef.current?.close();
      audioRef.current = null;
      setSoundOn(false);
      return;
    }
    const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const context = new AudioCtor();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.value = 47;
    gain.gain.value = 0.018;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    audioRef.current = context;
    setSoundOn(true);
  };

  const reel = reels[active];
  const study = String(active + 1).padStart(2, "0");
  const last = active === reels.length - 1;
  const next = last ? 0 : active + 1;
  const nextProject = projectOpen ? workItems[(workItems.findIndex((item) => item.slug === focus.project) + 1) % workItems.length] : null;

  return (
    <main className="picture-house" ref={houseRef}>
      <a className="skip-link" href="#projection-screen">Skip to content</a>
      <h1 className="visually-hidden">Ivaylo Nanev — portfolio</h1>
      <div className="projector-beam" ref={beamRef} aria-hidden="true" />
      <p className="visually-hidden" aria-live="polite">Now showing: {reel.label}</p>
      <header className="topbar">
        <a href="#top" className="identity"><strong>IN</strong><span>Ivaylo Nanev</span></a>
        <p>Atelier Codex <span>•</span> Studies in Motion</p>
        <button className="sound-control" onClick={toggleSound} aria-pressed={soundOn}><i className={soundOn ? "is-on" : ""} />{soundOn ? "Workshop On" : "Workshop Hum"}</button>
      </header>

      <section className="projector-stage" id="top">
        <aside className="reel-shelf left-shelf" aria-label="Portfolio reels">
          {reels.map((item, index) => (
            // "Loaded" sits beside the button, not in it, so the button's name is exactly its visible label.
            <div className="reel-slot" key={item.key}>
              <button className={`reel-control ${active === index ? "is-active" : ""}`} id={`reel-${item.key}`} onClick={() => loadReel(index)} aria-label={`${item.number} ${item.label}`} aria-current={active === index ? "true" : undefined} aria-controls="projection-screen"><span className="reel-meta"><b>{item.number}</b> {item.label}</span><Reel active={active === index} moving={active === index && activeKey > 0} reel={item.key} /></button>
              {active === index && <span className="reel-loaded" aria-hidden="true">Loaded</span>}
            </div>
          ))}
        </aside>

        <div className="projection-unit">
          <div className="film-edge top-edge" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <i key={i} />)}</div>
          <article className="projection-screen" id="projection-screen" ref={screenRef} tabIndex={-1} aria-labelledby={`reel-${reel.key}`}>
            <div className="film-grain" aria-hidden="true" />
            <div className="scratches" aria-hidden="true" />
            <div className="cursor-light" ref={lightRef} aria-hidden="true" />
            <div className="codex-overlay" aria-hidden="true">
              <span className="measure measure-top">⅓ · ⅔ · proporzione</span>
              <span className="measure measure-side">motus perpetuus · fol. {reel.number}</span>
              <span className="codex-note note-a">la luce rivela la forma</span>
              <span className="codex-note note-b">studio del moto</span>
              <i className="compass-arc" />
              <i className="construction-axis axis-x" />
              <i className="construction-axis axis-y" />
            </div>
            {leaving && <ProjectedChapter key={`chapter-${leaving.key}`} index={leaving.index} state="leave" focus={focus} goTo={goTo} reduced={reduced} />}
            <ProjectedChapter key={`chapter-${activeKey}`} index={active} state={activeKey === 0 ? "idle" : "enter"} focus={focus} goTo={goTo} reduced={reduced} />
            {activeKey > 0 && !reduced && (
              <div className="change-burst" key={`burst-${activeKey}`} aria-hidden="true"><i className="burst-flare" /><i className="burst-grain" /><i className="burst-scratch" /></div>
            )}
            <div className="intro" aria-hidden="true">
              <div className="intro-leader"><i className="intro-hand" /><span>3</span><span>2</span><span>1</span></div>
            </div>
            <div className="frame-foot">
              {/* While a project is open, the frame's Next turns to the next project, in the same order as the strip's. */}
              <button type="button" className="next-reel" onClick={() => (nextProject ? turnProject("next", "frame") : loadReel(next))}>
                {nextProject ? <>Next project: {nextProject.title} <span aria-hidden="true">→</span></>
                  : last ? <>Back to start <span aria-hidden="true">↺</span></> : <>Next: {reels[next].label} <span aria-hidden="true">→</span></>}
              </button>
              <p className="frame-counter">
                <span aria-hidden="true">FOLIO 0<RollingDigit value={active + 1} /> · STUDY 0<RollingDigit value={active + 1} /></span>
                <span className="visually-hidden">Folio {reel.number} · Study {study}</span>
              </p>
            </div>
          </article>
          <div className="film-edge bottom-edge" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <i key={i} />)}</div>
        </div>

      </section>

      <footer className="bottombar">
        <p>Designed & built by Ivaylo Nanev</p>
        <p><span>←</span> Select a mechanism or use arrow keys <span>→</span></p>
        <p><span className="bar-folio" aria-hidden="true">Folio 0<RollingDigit value={active + 1} /> / 0{reels.length} · {reel.label}</span><span className="visually-hidden">Folio {reel.number} / 0{reels.length} · {reel.label}</span></p>
      </footer>
    </main>
  );
}
