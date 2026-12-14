"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { bring, builder, capabilities, contact, processSteps, projects, reels, type ReelKey } from "./content";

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

/** True when focus sits inside a horizontally scrolling grid on the projection screen (e.g. the project grid). */
function isInHorizontalScroller(element: Element | null) {
  const screen = document.getElementById("projection-screen");
  if (!element || !screen?.contains(element)) return false;
  for (let node: Element | null = element; node && node !== screen; node = node.parentElement) {
    const overflowX = window.getComputedStyle(node).overflowX;
    if ((overflowX === "auto" || overflowX === "scroll") && node.scrollWidth > node.clientWidth + 1) return true;
  }
  return false;
}

function ChapterLabel({ number, children }: { number: string; children: React.ReactNode }) {
  return <p className="chapter-label"><span>{number}</span>{children}</p>;
}

function ProjectScene() {
  return (
    <div className="project-grid" role="region" aria-label="Projects" tabIndex={0}>
      {projects.map((project, index) => (
        <article className="project-card" key={project.title}>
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
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} live site (opens in new tab)`}>Live ↗</a>}
                {project.codeUrl && <a href={project.codeUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} source code on GitHub (opens in new tab)`}>Code ↗</a>}
              </p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function ProjectedChapter({ chapter }: { chapter: ReelKey }) {
  if (chapter === "opening") return (
    <div className="chapter opening-chapter">
      <ChapterLabel number="01">About · 2026</ChapterLabel>
      <p className="opening-name">Ivaylo Nanev</p>
      <h1><span>Every great product</span><span>starts with an idea.</span><em>I build the rest.</em></h1>
      <p className="opening-role">AI Product Designer<br />& Software Engineer</p>
    </div>
  );

  if (chapter === "builder") return (
    <div className="chapter text-chapter">
      <ChapterLabel number="04">Featured</ChapterLabel>
      <header className="chapter-intro"><h2>The Builder</h2><p>I work across product, design and code, so the person who scopes a feature is also the one who builds and tests it. The projects in Selected Work show how that plays out.</p></header>
      <div className="three-grid">{builder.map(([title, copy], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </div>
  );

  if (chapter === "bring") return (
    <div className="chapter text-chapter">
      <ChapterLabel number="03">Capability</ChapterLabel>
      <header className="chapter-intro compact"><h2>What I Bring</h2><p>What I bring to a team, drawn from the projects I have built.</p></header>
      <div className="six-grid">{bring.map(([title, copy], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </div>
  );

  if (chapter === "work") return (
    <div className="chapter work-chapter">
      <ChapterLabel number="06">Selected Work · Five Studies</ChapterLabel>
      <ProjectScene />
    </div>
  );

  if (chapter === "process") return (
    <div className="chapter text-chapter process-chapter">
      <ChapterLabel number="02">Process</ChapterLabel>
      <header className="chapter-intro compact"><h2>My Process</h2><p>How a project moves from a real problem to working software.</p></header>
      <ol className="process-strip">{processSteps.map(([title, copy], i) => <li key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </div>
  );

  if (chapter === "capabilities") return (
    <div className="chapter text-chapter">
      <ChapterLabel number="05">Capabilities</ChapterLabel>
      <header className="chapter-intro compact"><h2>Capabilities</h2><p>Tools and skills I use across my projects.</p></header>
      <div className="capability-grid">{capabilities.map(([title, items], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{items}</p></article>)}</div>
    </div>
  );

  return (
    <div className="chapter contact-chapter">
      <ChapterLabel number="07">Contact · Final Frame</ChapterLabel>
      <div className="contact-main"><p className="eyebrow">Currently open to new opportunities</p><h2>Let&apos;s Build<br /><em>Together.</em></h2><p>Building a product or hiring for a role? Send me an email and tell me what you are working on.</p><a href={`mailto:${contact.email}?subject=Let's%20build%20together`}>Start the conversation <span>↗</span></a></div>
      <nav className="contact-list" aria-label="Contact links">
        <a href={`mailto:${contact.email}`}><span>Email</span><strong>{contact.email}</strong></a>
        <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile (opens in new tab)"><span>LinkedIn</span><strong>Connect professionally ↗</strong></a>
        <a href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub profile (opens in new tab)"><span>GitHub</span><strong>Explore my code ↗</strong></a>
        <a href={contact.siteSource} target="_blank" rel="noreferrer" aria-label="Source code for this site on GitHub (opens in new tab)"><span>This site</span><strong>Site source ↗</strong></a>
      </nav>
      <div className="availability"><span className="status-dot" />Open to AI Product Development, Front-End Engineering, UX / Product Design, and Creative Technology.</div>
    </div>
  );
}

export default function Home() {
  const [active, setActive] = useState(0);
  const [movingReel, setMovingReel] = useState<number | null>(null);
  const [changing, setChanging] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  const loadReel = useCallback((index: number) => {
    if (index === active || changing) return;
    setChanging(true);
    setMovingReel(index);
    window.setTimeout(() => setActive(index), 230);
    window.setTimeout(() => {
      setChanging(false);
      setMovingReel(null);
    }, 780);
  }, [active, changing]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (isInHorizontalScroller(document.activeElement)) return;
      if (["ArrowDown", "ArrowRight"].includes(event.key)) loadReel((active + 1) % reels.length);
      if (["ArrowUp", "ArrowLeft"].includes(event.key)) loadReel((active - 1 + reels.length) % reels.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, loadReel]);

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

  return (
    <main className="picture-house">
      <div className="projector-beam" aria-hidden="true" />
      <p className="visually-hidden" aria-live="polite">Now showing: {reels[active].label}</p>
      <header className="topbar">
        <a href="#top" className="identity"><strong>IN</strong><span>Ivaylo Nanev</span></a>
        <p>Atelier Codex <span>•</span> Studies in Motion</p>
        <button className="sound-control" onClick={toggleSound} aria-pressed={soundOn}><i className={soundOn ? "is-on" : ""} />{soundOn ? "Workshop On" : "Workshop Hum"}</button>
      </header>

      <section className="projector-stage" id="top">
        <aside className="reel-shelf left-shelf" aria-label="Portfolio reels">
          {reels.map((reel, index) => <button className={`reel-control ${active === index ? "is-active" : ""}`} key={reel.key} id={`reel-${reel.key}`} onClick={() => loadReel(index)} aria-label={`${reel.number} ${reel.label}`} aria-current={active === index ? "true" : undefined} aria-controls="projection-screen"><span className="reel-meta"><b>{reel.number}</b>{reel.label}</span><Reel active={active === index} moving={movingReel === index} index={index} /></button>)}
        </aside>

        <div className="projection-unit">
          <div className="film-edge top-edge" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <i key={i} />)}</div>
          <article className={`projection-screen ${changing ? "is-changing" : ""}`} id="projection-screen" aria-labelledby={`reel-${reels[active].key}`}>
            <div className="film-grain" aria-hidden="true" />
            <div className="scratches" aria-hidden="true" />
            <div className="codex-overlay" aria-hidden="true">
              <span className="measure measure-top">⅓ · ⅔ · proporzione</span>
              <span className="measure measure-side">motus perpetuus · fol. {reels[active].number}</span>
              <span className="codex-note note-a">la luce rivela<br />la forma</span>
              <span className="codex-note note-b">studio del moto</span>
              <i className="compass-arc" />
              <i className="construction-axis axis-x" />
              <i className="construction-axis axis-y" />
            </div>
            <ProjectedChapter chapter={reels[active].key} />
            <span className="frame-counter">FOLIO {reels[active].number} · STUDY {String(active + 1).padStart(2, "0")}</span>
          </article>
          <div className="film-edge bottom-edge" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <i key={i} />)}</div>
        </div>

      </section>

      <footer className="bottombar"><p>Designed & built by Ivaylo Nanev</p><p><span>←</span> Select a mechanism or use arrow keys <span>→</span></p><p>Folio {reels[active].number} / 07 · {reels[active].label}</p></footer>
    </main>
  );
}
