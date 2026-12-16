import type { CSSProperties } from "react";
import { openSource } from "../content";

export default function OpenSource() {
  return (
    <section id="oss" className="section" aria-labelledby="oss-title">
      <div className="wrap">
        <p className="eyebrow" data-reveal="">Open source</p>
        <h2 id="oss-title" className="h2" data-reveal="line">
          {openSource.lead}
        </h2>
        <p className="lead muted" data-reveal="">
          {openSource.intro}
        </p>
        <div className="fixes">
          {openSource.fixes.map((fix, i) => (
            <article key={fix.project} className="fix" data-glow="" data-reveal="" style={{ "--d": i } as CSSProperties}>
              <p className="fix-summary">{fix.summary}</p>
              <h3 className="fix-project">{fix.project}</h3>
              <ul>
                {fix.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {"url" in fix && fix.url ? (
                <a className="text-link" href={fix.url}>
                  See the fork<span className="sr-only"> ({fix.project})</span>
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
