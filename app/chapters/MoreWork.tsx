import { moreWork } from "../content";
import { ChapterLabel, ExternalLink, step } from "./shared";

export default function MoreWork({ index }: { index: number }) {
  return (
    <>
      <ChapterLabel index={index} />
      <h2 className="chapter-title" style={step(1)}>Three more studies.</h2>
      <div className="plates">
        {moreWork.map((plate, i) => (
          <article className="work-plate" key={plate.name} style={step(2 + i)}>
            <span className="plate-number" aria-hidden="true">{["I", "II", "III"][i]}</span>
            <h3>{plate.name}</h3>
            <p className="work-plate-line">{plate.line}</p>
            <ul>{plate.points.map((point) => <li key={point}>{point}</li>)}</ul>
            <p className="project-links">
              {plate.links.map((link) => <ExternalLink key={link.url} href={link.url} name={`${plate.name} on GitHub`}>{link.label}</ExternalLink>)}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
