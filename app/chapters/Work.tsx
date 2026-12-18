import dynamic from "next/dynamic";
import { useEffect } from "react";
import { fixes, projects, type Slug } from "../content";
import { ChapterLabel, step, type ChapterProps } from "./shared";

/** The project page and its drawings load on their own, after the first screen; the Work reel asks for them early. */
const loadProjectView = () => import("./ProjectView");
const ProjectView = dynamic(loadProjectView, { ssr: false });

/** Small machine drawings for the plates, in the rail's stroke style. */
const icons: Record<Slug, React.ReactNode> = {
  // a gear train
  syncflow: <><circle cx="34" cy="56" r="16" /><circle cx="61" cy="43" r="11" /><circle cx="78" cy="60" r="7" /><path d="M34 37v-4m0 42v4M15 56h-4m42 0h4M61 29v-3m0 31v3M47 43h-3m31 0h3" /></>,
  // a section through four strata
  "pulse-studio": <><path d="M18 44c21-4 43 4 64-1M18 57c21-4 43 4 64-1M18 70c21-4 43 4 64-1M18 44v26M82 43v26" /><path d="M23 44V33h10v11M37 44V29h10v15M52 44V35h10v9M66 43V31h10v12" /></>,
  // a dial with one hand
  "six-days": <><circle cx="50" cy="50" r="28" /><path d="M50 50V30M50 50l12 8M50 18v6M50 76v6M18 50h6M76 50h6" /></>,
  // a sieve over three bins
  "sales-report": <><path d="M20 26h60L68 48H32Z" /><path d="M38 42h2m8 0h2m8 0h2M22 62l3 14h12l3-14M44 62l3 14h12l3-14M66 62l2 14h8l2-14" /></>,
  // a pair of dividers
  fixes: <><circle cx="56" cy="22" r="4" /><path d="M54 26 40 78M58 26l14 52M45 60c7 4 15 4 22 0" /></>,
};

function PlateIcon({ slug }: { slug: Slug }) {
  return <svg className="plate-icon" viewBox="0 0 100 100" aria-hidden="true">{icons[slug]}</svg>;
}

/**
 * The index, with the reel's label at its head: the label goes with the index, so when the zoom ends and the index
 * is removed, the project page (already filling the stage) does not move.
 */
function WorkIndex({ index, focus, hidden }: { index: number; focus: ChapterProps["focus"]; hidden: boolean }) {
  return (
    <div className="work-index" aria-hidden={hidden || undefined} inert={hidden || undefined}>
      <ChapterLabel index={index} />
      <h2 className="chapter-title" style={step(1)}>Selected work</h2>
      <p className="work-sub" style={step(1)}>Open a project to watch its schema drawn.</p>
      <ul className="work-plates" style={step(2)}>
        {projects.map((project) => (
          <li key={project.slug}>
            <button type="button" className="plate work-plate" id={`plate-${project.slug}`} onClick={(event) => focus.open(project.slug, event.currentTarget)}>
              <PlateIcon slug={project.slug} />
              <span className="plate-title">{project.title}</span>
              <span className="plate-line">{project.line}</span>
              <span className="plate-foot"><span className="plate-tag">{project.tag}</span><span className="plate-open">Open <span aria-hidden="true">→</span></span></span>
            </button>
          </li>
        ))}
        <li className="fixes-slot">
          <button type="button" className="plate work-plate fixes-plate" id="plate-fixes" onClick={(event) => focus.open("fixes", event.currentTarget)}>
            <PlateIcon slug="fixes" />
            <span className="plate-title">{fixes.title}</span>
            <span className="plate-line"> — {fixes.line}</span>
            <span className="plate-open">Open <span aria-hidden="true">→</span></span>
          </button>
        </li>
      </ul>
    </div>
  );
}

export default function Work(props: ChapterProps) {
  const { index, focus } = props;
  useEffect(() => { loadProjectView(); }, []);
  const open = focus.project !== null;
  const zooming = focus.phase !== "open";
  return (
    <div className="work-stage">
      {(!open || zooming) && <WorkIndex index={index} focus={focus} hidden={open} />}
      {open && <ProjectView key={focus.project} {...props} slug={focus.project!} />}
    </div>
  );
}
