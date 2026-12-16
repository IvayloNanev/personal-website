import { projects, pulseCredit, pulseLayers } from "../content";
import Section from "../diagrams/Section";
import { useStepper } from "../motion/useStepper";
import { ChapterLabel, ExternalLink, StepControls, step } from "./shared";

const project = projects[1];

export default function Pulse({ index }: { index: number }) {
  const { rootRef, viewRef, current, started, announce, reduced, go } = useStepper(pulseLayers.length);
  return (
    <>
      <ChapterLabel index={index} text={project.kicker} />
      <header className="project-head">
        <h2 className="chapter-title" style={step(1)}>{project.title}</h2>
        <p className="project-line" style={step(2)}>{project.line}</p>
      </header>
      {/* Clicks and focus in the step panel pause auto-play (rootRef); the whole body coming into view starts it (viewRef). */}
      <div className="project-body" ref={viewRef} data-all={reduced || undefined}>
        <div className="section-panel" style={step(3)}>
          <Section id="pulse-section" steps={pulseLayers} current={current} started={started} />
        </div>
        <div className="diagram-panel" ref={rootRef} style={step(4)}>
          <StepControls name="Pulse Studio" steps={pulseLayers} current={current} announce={announce} go={go} />
          <p className="credit">{pulseCredit}</p>
          <p className="project-links">
            {project.liveUrl && <ExternalLink href={project.liveUrl} name={project.title}>Live</ExternalLink>}
            {project.codeUrl && <ExternalLink href={project.codeUrl} name={`${project.title} source code`}>Code</ExternalLink>}
          </p>
        </div>
      </div>
    </>
  );
}
