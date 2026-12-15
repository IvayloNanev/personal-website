"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { bring, builder, capabilities, contact, processSteps, projects, reels, type ReelKey } from "./content";
import { useDocumentPause, useReelTransition } from "./useReelTransition";

/** Stagger step for the chapter reveal (see --stagger in globals.css). */
const step = (n: number) => ({ "--i": Math.min(n, 5) }) as React.CSSProperties;

function Reel({ active, moving, index }: { active: boolean; moving: boolean; index: number }) {
  return (
    <span className={`reel-object ${active ? "is-loaded" : ""} ${moving ? "is-moving" : ""}`} aria-hidden="true">
      <svg className="machine-sketch" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="44" className="construction" />
        <circle cx="50" cy="50" r="5" />
        {index === 0 && <><circle cx="50" cy="50" r="25" /><path d="M50 25v50M25 50h50M32 32l36 36M68 32 32 68" /></>}
        {index === 1 && <><path d="M13 58c17-26 57-33 75-5-27-10-48-6-75 5Z" /><path d="M20 56 9 72m25-20-4 25m20-29v31m16-29 6 26m7-21 12 17" /></>}
        {index === 2 && <><circle cx="38" cy="53" r="20" /><circle cx="68" cy="42" r="14" /><path d="M38 27v8m0 36v8M12 53h8m36 0h8m4-29v6m0 24v6M50 42h4m28 0h5" /></>}
        {index === 3 && <><path d="M15 61h70L73 39H29L15 61Z" /><circle cx="30" cy="64" r="12" /><circle cx="70" cy="64" r="12" /><path d="M38 39 50 19l12 20M50 19v42" /></>}
        {index === 4 && <><path d="M13 68h74M20 68c12-38 48-38 60 0M26 58h48M34 45l-8 23m40-23 8 23M50 34v34" /></>}
        {index === 5 && <><path d="M20 76V27h39M33 27v49M20 42h13m-13 17h13M59 27l22 12-31 11M81 39 68 75" /><circle cx="68" cy="78" r="6" /></>}
        {index === 6 && <><path d="M50 18c21 0 32 15 32 32S68 82 50 82 18 68 18 50c0-13 10-23 23-23 14 0 24 10 24 23 0 10-7 17-16 17-8 0-14-6-14-14 0-6 5-11 11-11 5 0 9 4 9 9" /></>}
      </svg>
    </span>
  );
}

/** Arrow keys switch reels only when focus is on the page itself or on a reel button, so links and scrollable areas keep their native arrow-key behaviour. */
function arrowKeysSwitchReels(element: Element | null) {
  return !element || element === document.body || element.classList.contains("reel-control");
}

/** Units digit of the folio number, drawn as a 1–7 strip that rolls to the current value. Decorative: the text sits beside it in a visually hidden span. */
function RollingDigit({ value }: { value: number }) {
  return (
    <span className="digit-roll" aria-hidden="true">
      <span className="digit-stack" style={{ transform: `translateY(${-(value - 1)}em)` }}>
        {reels.map((_, n) => <span key={n}>{n + 1}</span>)}
      </span>
    </span>
  );
}

function ChapterLabel({ index }: { index: number }) {
  const reel = reels[index];
  return (
    <p className="chapter-label" style={step(0)}>
      <span>{reel.number}</span>
      {reel.label}{reel.subtitle && ` · ${reel.subtitle}`}
    </p>
  );
}

function ExternalArrow() {
  return <span className="link-arrow" aria-hidden="true">↗</span>;
}

/** Appended to the accessible name after the visible text, so the name starts with what is on screen (WCAG 2.5.3). */
function NewTab() {
  return <span className="visually-hidden"> (opens in new tab)</span>;
}

function ProjectScene({ reduced }: { reduced: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<number[]>([0]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !("IntersectionObserver" in window)) return;
    const seen = new Set<number>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        if (entry.intersectionRatio >= 0.6) seen.add(index);
        else seen.delete(index);
      }
      setVisible([...seen].sort((a, b) => a - b));
    }, { root: row, threshold: [0, 0.6, 1] });
    for (const card of row.querySelectorAll(".project-card")) observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const first = visible[0] ?? 0;
  const last = visible[visible.length - 1] ?? first;

  const atStart = first === 0;
  const atEnd = last === projects.length - 1;

  const show = (index: number) => {
    const row = rowRef.current;
    const cards = row?.querySelectorAll<HTMLElement>(".project-card");
    if (!row || !cards?.length) return;
    const target = cards[Math.max(0, Math.min(index, cards.length - 1))];
    row.scrollTo({ left: target.offsetLeft - cards[0].offsetLeft, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="carousel" data-at-start={atStart || undefined} data-at-end={atEnd || undefined}>
      <div className="project-grid" id="project-carousel" ref={rowRef} role="region" aria-label="Projects" tabIndex={0}>
        {projects.map((project, index) => (
          <article className="project-card" key={project.title} data-index={index} style={step(2 + index)}>
            <div className="project-image-wrap">
              {project.image ? (
                <Image src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} />
              ) : (
                <span className="project-title-card" aria-hidden="true">{project.title}</span>
              )}
              <span className="image-burn" aria-hidden="true" />
              <span className="project-number">0{index + 1}</span>
            </div>
            <div className="project-copy">
              <p className="eyebrow">{project.category}</p>
              <h2>{project.title}</h2>
              {project.collaborators && <p className="project-credit">{project.collaborators}</p>}
              <p className="project-description">{project.description}</p>
              {project.contribution && <p className="project-contribution"><span>My part</span> {project.contribution}</p>}
              <p className="project-tools">{project.technologies}</p>
              {(project.liveUrl || project.codeUrl) && (
                <p className="project-links">
                  {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} live site (opens in new tab)`}>Live <ExternalArrow /></a>}
                  {project.codeUrl && <a href={project.codeUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} source code on GitHub (opens in new tab)`}>Code <ExternalArrow /></a>}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="carousel-controls" style={step(5)}>
        <button type="button" className="carousel-button" aria-controls="project-carousel" aria-label="Previous project" aria-disabled={atStart} onClick={() => { if (!atStart) show(first - 1); }}>←</button>
        <div className="carousel-dots">
          {projects.map((project, index) => (
            <button type="button" key={project.title} className={`carousel-dot ${visible.includes(index) ? "is-visible" : ""}`} aria-controls="project-carousel" aria-label={`Show project ${index + 1} of ${projects.length}: ${project.title}`} aria-current={first === index ? "true" : undefined} onClick={() => show(index)} />
          ))}
        </div>
        <p className="carousel-status">{last > first ? `${first + 1}–${last + 1}` : first + 1} of {projects.length}</p>
        <button type="button" className="carousel-button" aria-controls="project-carousel" aria-label="Next project" aria-disabled={atEnd} onClick={() => { if (!atEnd) show(first + 1); }}>→</button>
      </div>
    </div>
  );
}

function ChapterBody({ chapter, index, reduced }: { chapter: ReelKey; index: number; reduced: boolean }) {
  if (chapter === "opening") return (
    <>
      <ChapterLabel index={index} />
      <p className="opening-name" style={step(1)}>Ivaylo Nanev</p>
      <h2 className="hero-title" style={step(1)}><span>Every great product</span> <span>starts with an idea.</span> <em>I build the rest.</em></h2>
      <p className="opening-role" style={step(3)}>AI Product Designer<br />& Software Engineer</p>
    </>
  );

  if (chapter === "builder") return (
    <>
      <ChapterLabel index={index} />
      <header className="chapter-intro"><h2 style={step(1)}>The Builder</h2><p style={step(2)}>I work across product, design and code, so the person who scopes a feature is also the one who builds and tests it. The projects in Selected Work show how that plays out.</p></header>
      <div className="three-grid" style={step(2)}>{builder.map(([title, copy], i) => <article key={title} style={step(2 + i)}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </>
  );

  if (chapter === "bring") return (
    <>
      <ChapterLabel index={index} />
      <header className="chapter-intro compact"><h2 style={step(1)}>What I Bring</h2><p style={step(2)}>What I bring to a team, drawn from the projects I have built.</p></header>
      <div className="six-grid" style={step(2)}>{bring.map(([title, copy], i) => <article key={title} style={step(2 + i)}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </>
  );

  if (chapter === "work") return (
    <>
      <ChapterLabel index={index} />
      <ProjectScene reduced={reduced} />
    </>
  );

  if (chapter === "process") return (
    <>
      <ChapterLabel index={index} />
      <header className="chapter-intro compact"><h2 style={step(1)}>My Process</h2><p style={step(2)}>How a project moves from a real problem to working software.</p></header>
      <ol className="process-strip" style={step(2)}>{processSteps.map(([title, copy], i) => <li key={title} style={step(2 + i)}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </>
  );

  if (chapter === "capabilities") return (
    <>
      <ChapterLabel index={index} />
      <header className="chapter-intro compact"><h2 style={step(1)}>Capabilities</h2><p style={step(2)}>Tools and skills I use across my projects.</p></header>
      <div className="capability-grid" style={step(2)}>{capabilities.map(([title, items], i) => <article key={title} style={step(2 + i)}><span>0{i + 1}</span><h3>{title}</h3><p>{items}</p></article>)}</div>
    </>
  );

  return (
    <>
      <ChapterLabel index={index} />
      <div className="contact-main">
        <p className="eyebrow" style={step(1)}>Currently open to new opportunities</p>
        <h2 style={step(1)}>Let&apos;s Build<br /><em>Together.</em></h2>
        <p style={step(2)}>Building a product or hiring for a role? Send me an email and tell me what you are working on.</p>
        <a className="draw-link" style={step(3)} href={`mailto:${contact.email}?subject=Let's%20build%20together`}>Start the conversation <ExternalArrow /></a>
      </div>
      <nav className="contact-list" aria-label="Contact links">
        <a href={`mailto:${contact.email}`} style={step(2)}><span>Email</span> <strong>{contact.email}</strong></a>
        <a href={contact.linkedin} style={step(3)} target="_blank" rel="noreferrer"><span>LinkedIn</span> <strong>Connect professionally <ExternalArrow /></strong><NewTab /></a>
        <a href={contact.github} style={step(4)} target="_blank" rel="noreferrer"><span>GitHub</span> <strong>Explore my code <ExternalArrow /></strong><NewTab /></a>
        <a href={contact.siteSource} style={step(5)} target="_blank" rel="noreferrer"><span>This site</span> <strong>Site source <ExternalArrow /></strong><NewTab /></a>
      </nav>
      <div className="availability" style={step(5)}><span className="status-dot" />Open to AI Product Development, Front-End Engineering, UX / Product Design, and Creative Technology.</div>
    </>
  );
}

const chapterClass: Record<ReelKey, string> = {
  opening: "opening-chapter",
  builder: "text-chapter",
  bring: "text-chapter",
  work: "work-chapter",
  process: "text-chapter process-chapter",
  capabilities: "text-chapter",
  contact: "contact-chapter",
};

function ProjectedChapter({ index, state, reduced }: { index: number; state: "idle" | "enter" | "leave"; reduced: boolean }) {
  const chapter = reels[index].key;
  const leaving = state === "leave";
  return (
    <div className={`chapter ${chapterClass[chapter]}`} data-state={state} aria-hidden={leaving || undefined} inert={leaving || undefined}>
      <ChapterBody chapter={chapter} index={index} reduced={reduced} />
    </div>
  );
}

export default function Home() {
  const { active, activeKey, leaving, go, reduced } = useReelTransition(220);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const houseRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  useDocumentPause(screenRef);

  const loadReel = useCallback((index: number) => {
    if (index === active) return false;
    go(index);
    return true;
  }, [active, go]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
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
  }, [active, loadReel]);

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
    return skip;
  }, []);

  // Cursor light and beam parallax: fine pointers only. The variables are written
  // on the two elements that read them (not on an ancestor), so a move restyles
  // only those two. A frame is requested only from pointermove, so nothing runs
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
      beam.style.setProperty("--px", ((x / window.innerWidth) * 2 - 1).toFixed(3));
      beam.style.setProperty("--py", ((y / window.innerHeight) * 2 - 1).toFixed(3));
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
              <button className={`reel-control ${active === index ? "is-active" : ""}`} id={`reel-${item.key}`} onClick={() => loadReel(index)} aria-label={`${item.number} ${item.label}`} aria-current={active === index ? "true" : undefined} aria-controls="projection-screen"><span className="reel-meta"><b>{item.number}</b> {item.label}</span><Reel active={active === index} moving={active === index && activeKey > 0} index={index} /></button>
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
            {leaving && <ProjectedChapter key={`chapter-${leaving.key}`} index={leaving.index} state="leave" reduced={reduced} />}
            <ProjectedChapter key={`chapter-${activeKey}`} index={active} state={activeKey === 0 ? "idle" : "enter"} reduced={reduced} />
            {activeKey > 0 && !reduced && (
              <div className="change-burst" key={`burst-${activeKey}`} aria-hidden="true"><i className="burst-flare" /><i className="burst-grain" /><i className="burst-scratch" /></div>
            )}
            <div className="intro" aria-hidden="true">
              <div className="intro-leader"><i className="intro-hand" /><span>3</span><span>2</span><span>1</span></div>
            </div>
            <p className="frame-counter">
              <span aria-hidden="true">FOLIO 0<RollingDigit value={active + 1} /> · STUDY 0<RollingDigit value={active + 1} /></span>
              <span className="visually-hidden">Folio {reel.number} · Study {study}</span>
            </p>
          </article>
          <div className="film-edge bottom-edge" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <i key={i} />)}</div>
        </div>

      </section>

      <footer className="bottombar">
        <p>Designed & built by Ivaylo Nanev</p>
        <p><span>←</span> Select a mechanism or use arrow keys <span>→</span></p>
        <p><span className="bar-folio" aria-hidden="true">Folio 0<RollingDigit value={active + 1} /> / 07 · {reel.label}</span><span className="visually-hidden">Folio {reel.number} / 07 · {reel.label}</span></p>
      </footer>
    </main>
  );
}
