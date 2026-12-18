import { about, toolkit } from "../content";
import { ChapterLabel, step, type ChapterProps } from "./shared";

const principles = [
  "Rules live in the database: row-level security on every table.",
  "AI runs on a budget, and a person approves what it writes.",
  "Claims are checked: tests, pgTAP, independent data verifiers.",
];

export default function About({ index, goTo, focus }: ChapterProps) {
  return (
    <>
      <ChapterLabel index={index} />
      <div className="about-grid">
        <div className="about-main">
          <h2 className="chapter-title" style={step(1)}>AI Product Designer &amp; Software Engineer.</h2>
          <p className="about-lead" style={step(2)}>{about.builder}</p>
          <h3 className="about-heading" style={step(3)}>How I build</h3>
          <ol className="principles" style={step(3)}>
            {principles.map((text, i) => <li key={text}><span aria-hidden="true">{["I", "II", "III"][i]}</span>{text}</li>)}
          </ol>
          <p className="about-fixes" style={step(4)}>
            <a href="#work-fixes" onClick={(event) => { event.preventDefault(); goTo("work"); focus.reset("fixes"); }}>Open-source fixes <span aria-hidden="true">→</span> Work</a>
          </p>
        </div>
        <section className="toolkit" style={step(4)} aria-labelledby="toolkit-title">
          <h3 className="about-heading" id="toolkit-title">Toolkit</h3>
          <div className="codex-columns">
            {toolkit.map((column, i) => (
              <section className="codex-column" key={column.title} aria-labelledby={`toolkit-${i}`}>
                <h4 id={`toolkit-${i}`}><span aria-hidden="true">{["I", "II", "III", "IV"][i]}</span> {column.title}</h4>
                <ul>
                  {column.tools.map((tool) => (
                    <li key={tool.name}><span className="tool-name">{tool.name}</span>{tool.used && <span className="tool-used">{tool.used}</span>}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
