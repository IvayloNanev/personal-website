import type { CSSProperties } from "react";
import { hero } from "../content";

const d = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <p className="eyebrow hero-fade" style={d(0)}>
          {hero.eyebrow}
        </p>
        <p className="hero-role hero-fade" style={d(1)}>
          {hero.role}
        </p>
        <h1 id="hero-title" className="display">
          {hero.headline.map((line, i) => (
            <span key={line} className="hero-line" style={d(i + 2)}>
              {i === hero.headline.length - 1 ? <span className="gradient-text">{line}</span> : line}
            </span>
          ))}
        </h1>
        <p className="lead hero-sub hero-fade" style={d(hero.headline.length + 2)}>
          {hero.subline}
        </p>
      </div>
      <a className="scroll-cue hero-fade" style={d(hero.headline.length + 3)} href="#numbers">
        <span>Scroll</span>
        <span className="scroll-line" aria-hidden="true" />
      </a>
    </section>
  );
}
