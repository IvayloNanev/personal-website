import { projects, syncflowImage, syncflowProof, syncflowSteps } from "../content";
import GearTrain from "../diagrams/GearTrain";
import { useStepper } from "../motion/useStepper";
import { ChapterLabel, ExternalLink, StepControls, step } from "./shared";

const project = projects[0];

export default function SyncFlow({ index }: { index: number }) {
  const { rootRef, current, started, announce, reduced, go } = useStepper(syncflowSteps.length);
  return (
    <>
      <ChapterLabel index={index} text={project.kicker} />
      <header className="project-head">
        <h2 className="chapter-title" style={step(1)}>{project.title}</h2>
        <p className="project-line" style={step(2)}>{project.line}</p>
      </header>
      <div className="project-body">
        <div className="project-side" style={step(3)}>
          <figure className="plate">
            <span className="plate-frame">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export; the image is a pre-sized WebP */}
              <img src={syncflowImage.src} srcSet={`${syncflowImage.srcSmall} 800w, ${syncflowImage.src} 1600w`} sizes="(max-width: 900px) 92vw, 34vw" width={syncflowImage.width} height={syncflowImage.height} alt={syncflowImage.alt} decoding="async" />
            </span>
            <figcaption>{syncflowImage.caption}</figcaption>
          </figure>
          <p className="project-links">
            {project.liveUrl && <ExternalLink href={project.liveUrl} name={project.title}>Live</ExternalLink>}
            {project.codeUrl && <ExternalLink href={project.codeUrl} name={`${project.title} source code`}>Code</ExternalLink>}
          </p>
        </div>
        <div className="diagram-panel" ref={rootRef} data-all={reduced || undefined} style={step(4)}>
          <GearTrain id="syncflow-gears" steps={syncflowSteps} current={current} started={started} />
          <StepControls name="SyncFlow" steps={syncflowSteps} current={current} announce={announce} go={go} />
          <details className="proof-line">
            <summary>Details</summary>
            <p>{syncflowProof}</p>
          </details>
          <p className="proof-line proof-line-open">{syncflowProof}</p>
        </div>
      </div>
    </>
  );
}
