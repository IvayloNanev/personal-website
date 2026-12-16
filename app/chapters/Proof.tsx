import { stats, statsNote } from "../content";
import InkCounter from "../motion/InkCounter";
import { ChapterLabel, step } from "./shared";

export default function Proof({ index }: { index: number }) {
  return (
    <>
      <ChapterLabel index={index} />
      <h2 className="chapter-title" style={step(1)}>Counted from the repositories.</h2>
      <dl className="ledger" style={step(2)}>
        {stats.map((stat, i) => (
          <div className="ledger-entry" key={stat.label} style={step(2 + i)}>
            <dt>{stat.label}</dt>
            <dd><InkCounter value={stat.value} suffix={stat.suffix} /></dd>
          </div>
        ))}
      </dl>
      <p className="footnote" style={step(5)}>{statsNote}</p>
    </>
  );
}
