import { toolkit } from "../content";
import { ChapterLabel, step } from "./shared";

export default function Toolkit({ index }: { index: number }) {
  return (
    <>
      <ChapterLabel index={index} />
      <h2 className="chapter-title" style={step(1)}>The tools, and where I used them.</h2>
      <div className="codex-columns">
        {toolkit.map((column, i) => (
          <section className="codex-column" key={column.title} style={step(2 + i)} aria-labelledby={`toolkit-${i}`}>
            <h3 id={`toolkit-${i}`}><span aria-hidden="true">{["I", "II", "III", "IV"][i]}</span> {column.title}</h3>
            <ul>
              {column.tools.map((tool) => (
                <li key={tool.name}><span className="tool-name">{tool.name}</span>{tool.used && <span className="tool-used">{tool.used}</span>}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
