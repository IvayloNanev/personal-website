"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import About from "./chapters/About";
import Contact from "./chapters/Contact";
import MoreWork from "./chapters/MoreWork";
import Proof from "./chapters/Proof";
import Pulse from "./chapters/Pulse";
import SyncFlow from "./chapters/SyncFlow";
import Toolkit from "./chapters/Toolkit";
import { reels, type ReelKey } from "./content";
import { useDocumentPause, useReelTransition } from "./useReelTransition";

function Reel({ active, moving, index }: { active: boolean; moving: boolean; index: number }) {
  return (
    <span className={`reel-object ${active ? "is-loaded" : ""} ${moving ? "is-moving" : ""}`} aria-hidden="true">
      <svg className="machine-sketch" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="44" className="construction" />
        <circle cx="50" cy="50" r="5" />
        {index === 0 && <><circle cx="50" cy="50" r="25" /><path d="M50 25v50M25 50h50M32 32l36 36M68 32 32 68" /></>}
        {/* 02 Proof: an open ledger and quill */}
        {index === 1 && <><path d="M20 32c10-4 20-4 30 2 10-6 20-6 30-2v38c-10-4-20-4-30 2-10-6-20-6-30-2Z" /><path d="M50 34v38M26 42h17M26 50h17M26 58h13M57 42h17M57 50h12M57 58h15M74 16 60 40" /></>}
        {/* 03 SyncFlow: a gear train */}
        {index === 2 && <><circle cx="34" cy="56" r="16" /><circle cx="61" cy="43" r="11" /><circle cx="78" cy="60" r="7" /><path d="M34 37v-4m0 42v4M15 56h-4m42 0h4M61 29v-3m0 31v3M47 43h-3m31 0h3M34 50v12M28 56h12M61 39v8M57 43h8" /></>}
        {/* 04 Pulse Studio: a section through four strata */}
        {index === 3 && <><path d="M18 44c21-4 43 4 64-1M18 57c21-4 43 4 64-1M18 70c21-4 43 4 64-1M18 44v26M82 43v26" /><path d="M23 44V33h10v11M37 44V29h10v15M52 44V35h10v9M66 43V31h10v12M24 50l8 5m6-5 8 5m6-5 8 5m6-5 8 5" /></>}
        {/* 05 More Work: three plates */}
        {index === 4 && <><path d="M17 38h28v36H17ZM36 31h28v36H36M55 24h28v36H55" /><path d="M21 46h20M21 52h14M59 32h20M59 38h12" /></>}
        {/* 06 Toolkit: dividers and a square */}
        {index === 5 && <><circle cx="56" cy="22" r="4" /><path d="M54 26 40 78M58 26l14 52M45 60c7 4 15 4 22 0M20 28v46h18M20 40h5M20 52h5M20 64h5" /></>}
        {index === 6 && <><path d="M50 18c21 0 32 15 32 32S68 82 50 82 18 68 18 50c0-13 10-23 23-23 14 0 24 10 24 23 0 10-7 17-16 17-8 0-14-6-14-14 0-6 5-11 11-11 5 0 9 4 9 9" /></>}
      </svg>
    </span>
  );
}

/** Arrow keys switch reels only when focus is on the page itself, a reel button or the Next button, so links and scrollable areas keep their native arrow-key behaviour. */
function arrowKeysSwitchReels(element: Element | null) {
  return !element || element === document.body || element.classList.contains("reel-control") || element.classList.contains("next-reel");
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

const chapters: Record<ReelKey, { component: (props: { index: number }) => React.ReactNode; className: string }> = {
  opening: { component: About, className: "opening-chapter" },
  proof: { component: Proof, className: "proof-chapter" },
  syncflow: { component: SyncFlow, className: "project-chapter syncflow-chapter" },
  pulse: { component: Pulse, className: "project-chapter pulse-chapter" },
  more: { component: MoreWork, className: "more-chapter" },
  toolkit: { component: Toolkit, className: "toolkit-chapter" },
  contact: { component: Contact, className: "contact-chapter" },
};

function ProjectedChapter({ index, state }: { index: number; state: "idle" | "enter" | "leave" }) {
  const { component: Body, className } = chapters[reels[index].key];
  const leaving = state === "leave";
  return (
    <div className={`chapter ${className}`} data-state={state} aria-hidden={leaving || undefined} inert={leaving || undefined}>
      <Body index={index} />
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

  // Cursor light, beam and plate parallax: fine pointers only. The variables are
  // written on the elements that read them (the light, the beam and the screen,
  // whose only reader is .plate), not on the page root. A frame is requested only from pointermove, so nothing runs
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
      // Plates on the screen (the SyncFlow screenshot) drift up to 6px with the same values.
      screen.style.setProperty("--px", px);
      screen.style.setProperty("--py", py);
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
            {leaving && <ProjectedChapter key={`chapter-${leaving.key}`} index={leaving.index} state="leave" />}
            <ProjectedChapter key={`chapter-${activeKey}`} index={active} state={activeKey === 0 ? "idle" : "enter"} />
            {activeKey > 0 && !reduced && (
              <div className="change-burst" key={`burst-${activeKey}`} aria-hidden="true"><i className="burst-flare" /><i className="burst-grain" /><i className="burst-scratch" /></div>
            )}
            <div className="intro" aria-hidden="true">
              <div className="intro-leader"><i className="intro-hand" /><span>3</span><span>2</span><span>1</span></div>
            </div>
            <div className="frame-foot">
              <button type="button" className="next-reel" onClick={() => loadReel(next)}>
                {last ? <>Back to start <span aria-hidden="true">↺</span></> : <>Next: {reels[next].label} <span aria-hidden="true">→</span></>}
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
        <p><span className="bar-folio" aria-hidden="true">Folio 0<RollingDigit value={active + 1} /> / 07 · {reel.label}</span><span className="visually-hidden">Folio {reel.number} / 07 · {reel.label}</span></p>
      </footer>
    </main>
  );
}
