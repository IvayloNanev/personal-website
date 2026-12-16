import type { CSSProperties } from "react";
import { projectNames, stack, type ProjectKey } from "../content";

const short: Record<ProjectKey, string> = { syncflow: "SF", pulse: "PS", sixdays: "6D", sales: "SR" };
const keys = Object.keys(projectNames) as ProjectKey[];

export default function Stack() {
  return (
    <section id="stack" className="section light" aria-labelledby="stack-title">
      <div className="wrap">
        <p className="eyebrow" data-reveal="">Under the hood</p>
        <h2 id="stack-title" className="h2" data-reveal="line">
          The stack, layer by layer.
        </h2>
        <ul className="legend" role="list" data-reveal="">
          {keys.map((key) => (
            <li key={key}>
              <span className={`chip chip-${key}`} aria-hidden="true">
                {short[key]}
              </span>
              {projectNames[key]}
            </li>
          ))}
        </ul>
        <div className="layers">
          {stack.map((group, i) => (
            <div key={group.layer} className="layer" data-reveal="" style={{ "--d": i % 2 } as CSSProperties}>
              <h3 className="layer-title">{group.layer}</h3>
              <ul className="layer-items" role="list">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <span className="item-name">{item.name}</span>
                    <span className="chips">
                      {item.projects.map((key) => (
                        <span key={key} className={`chip chip-${key}`} title={projectNames[key]}>
                          <span aria-hidden="true">{short[key]}</span>
                          <span className="sr-only">{projectNames[key]}</span>
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
