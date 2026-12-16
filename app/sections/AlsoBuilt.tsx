import type { CSSProperties } from "react";
import { alsoBuilt } from "../content";

export default function AlsoBuilt() {
  return (
    <section id="also" className="section" aria-labelledby="also-title">
      <div className="wrap">
        <p className="eyebrow" data-reveal="">Smaller projects</p>
        <h2 id="also-title" className="h2" data-reveal="line">
          Also built.
        </h2>
        <div className="tiles">
          {alsoBuilt.map((tile, i) => (
            <article key={tile.name} className="tile" data-glow="" data-reveal="" style={{ "--d": i } as CSSProperties}>
              <h3 className="h3">{tile.name}</h3>
              <p className="tile-promise">{tile.promise}</p>
              <ul className="tile-details">
                {tile.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <a className="text-link" href={tile.code}>
                Read the code<span className="sr-only"> ({tile.name.replace(/\.$/, "")} on GitHub)</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
