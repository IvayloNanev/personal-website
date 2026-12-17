import { about, stats, statsNote } from "../content";
import InkCounter from "../motion/InkCounter";
import { ChapterLabel, step, type ChapterProps } from "./shared";

export default function Home({ index, goTo }: ChapterProps) {
  return (
    <>
      <ChapterLabel index={index} />
      <div className="home-grid">
        <div className="home-main">
          <p className="opening-name" style={step(1)}>{about.name}</p>
          <h2 className="hero-title" style={step(1)}><span>Every great product</span> <span>starts with an idea.</span> <em>I build the rest.</em></h2>
          <p className="opening-role" style={step(2)}>AI Product Designer & Software Engineer</p>
          <p className="opening-lead" style={step(2)}>I design the interface, then build what runs behind it.</p>
          <button type="button" className="see-work" style={step(3)} onClick={() => goTo("work")}>See the work <span aria-hidden="true">→</span></button>
        </div>
        <div className="home-ledger" style={step(3)}>
          <dl className="ledger">
            {stats.map((stat) => (
              <div className="ledger-entry" key={stat.label}>
                <dt>{stat.label}</dt>
                <dd><InkCounter value={stat.value} suffix={stat.suffix} /></dd>
              </div>
            ))}
          </dl>
          <p className="footnote">{statsNote}</p>
        </div>
      </div>
    </>
  );
}
