import { pulse } from "../content";
import PulseStack from "../diagrams/PulseStack";
import Counter from "../motion/Counter";

export default function PulseStudio() {
  return (
    <section id="pulse" className="section feature light" aria-labelledby="pulse-title">
      <div className="wrap center">
        <p className="eyebrow" data-reveal="">Featured</p>
        <h2 id="pulse-title" className="h2 display-2" data-reveal="line">
          {pulse.name}
        </h2>
        <p className="lead promise" data-reveal="">
          {pulse.promise}
        </p>
      </div>
      <div className="wrap">
        <div className="moment" data-reveal="">
          <p className="counter-big">
            <Counter value={pulse.moment.value} />
          </p>
          <p className="moment-label">{pulse.moment.label}</p>
        </div>
        <PulseStack id="ps-diagram" layers={pulse.layers} heading="h3" />
        <blockquote className="pull" data-reveal="line">
          <p>{pulse.line}</p>
        </blockquote>
        <div className="project-links" data-reveal="">
          <a className="button" href={pulse.live}>
            Visit the live site<span className="sr-only"> (Pulse Studio)</span>
          </a>
          <a className="text-link" href={pulse.code}>
            Read the code<span className="sr-only"> (Pulse Studio on GitHub)</span>
          </a>
          <p className="credit">{pulse.credit}</p>
        </div>
      </div>
    </section>
  );
}
