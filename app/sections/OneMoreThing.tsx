import { oneMoreThing } from "../content";

export default function OneMoreThing() {
  return (
    <section id="onemore" className="section onemore" aria-labelledby="onemore-title">
      <div className="wrap center" data-beat="">
        <h2 id="onemore-title" className="h2 beat-title">
          {oneMoreThing.beat}
          <span className="beat-dots" aria-hidden="true">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
          <span className="sr-only">…</span>
        </h2>
        <p className="beat-line">{oneMoreThing.line}</p>
        <p className="beat-availability">
          <span className="status-dot" aria-hidden="true" />
          {oneMoreThing.availability}
        </p>
      </div>
    </section>
  );
}
