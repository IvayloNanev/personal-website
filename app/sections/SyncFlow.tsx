import { syncflow } from "../content";
import SyncFlowDiagram from "../diagrams/SyncFlowDiagram";

export default function SyncFlow() {
  const { image } = syncflow;
  return (
    <section id="syncflow" className="section feature" aria-labelledby="syncflow-title">
      <div className="wrap center">
        <p className="eyebrow" data-reveal="">Featured</p>
        <h2 id="syncflow-title" className="h2 display-2" data-reveal="line">
          {syncflow.name}
        </h2>
        <p className="lead promise" data-reveal="">
          {syncflow.promise}
        </p>
        <p className="support" data-reveal="">
          {syncflow.support}
        </p>
      </div>
      <div className="wrap wide">
        <figure className="device" data-reveal="device">
          <div className="device-screen">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export; the image is pre-sized WebP */}
            <img
              src={image.src}
              srcSet={`${image.srcSmall} 800w, ${image.src} 1600w`}
              sizes="(min-width: 1260px) 1200px, 94vw"
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
        </figure>
      </div>
      <div className="wrap">
        <h3 className="h3 under-title" data-reveal="line">
          {syncflow.diagramTitle}
        </h3>
        <SyncFlowDiagram id="sf-diagram" steps={syncflow.steps} />
        <ul className="fact-row" role="list" data-reveal="">
          {syncflow.footer.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <div className="project-links" data-reveal="">
          <a className="button" href={syncflow.live}>
            Visit the live site<span className="sr-only"> (SyncFlow)</span>
          </a>
          <a className="text-link" href={syncflow.code}>
            Read the code<span className="sr-only"> (SyncFlow on GitHub)</span>
          </a>
          <p className="credit">{syncflow.credit}</p>
        </div>
      </div>
    </section>
  );
}
