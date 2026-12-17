import { about } from "../content";
import { ChapterLabel, step } from "./shared";

export default function About({ index }: { index: number }) {
  return (
    <>
      <ChapterLabel index={index} />
      <p className="opening-name" style={step(1)}>{about.name}</p>
      <h2 className="hero-title" style={step(1)}><span>Every great product</span> <span>starts with an idea.</span> <em>I build the rest.</em></h2>
      <p className="opening-lead" style={step(2)}>{about.builder}</p>
      <p className="opening-role" style={step(3)}>AI Product Designer<br />& Software Engineer</p>
    </>
  );
}
