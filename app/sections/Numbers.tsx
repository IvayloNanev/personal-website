import type { CSSProperties } from "react";
import { numbers } from "../content";
import Counter from "../motion/Counter";

export default function Numbers() {
  return (
    <section id="numbers" className="section" aria-labelledby="numbers-title">
      <div className="wrap">
        <p className="eyebrow" data-reveal="">The numbers</p>
        <h2 id="numbers-title" className="h2" data-reveal="line">
          {numbers.lead}
        </h2>
        <ul className="stats" role="list">
          {numbers.stats.map((stat, i) => (
            <li key={stat.label} className="stat" data-reveal="" style={{ "--d": i % 2 } as CSSProperties}>
              <p className="counter-big">
                <Counter value={stat.value} suffix={"suffix" in stat ? stat.suffix : undefined} />
              </p>
              <p className="stat-label">{stat.label}</p>
              <p className="stat-source">{stat.sources}</p>
            </li>
          ))}
        </ul>
        <p className="footnote" data-reveal="">
          {numbers.footnote}
        </p>
      </div>
    </section>
  );
}
