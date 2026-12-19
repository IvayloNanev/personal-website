// The first-load data for studio.js: the reel copy and a light index of the work, without React or the drawings.
// dist/diagrams.js (React + drawings) loads only when a project page opens, or on idle from the Work reel.
import { about, bring, builder, contact, pgtapNote, pipeline, processSteps, stats, aboutStats, statsNote, toolkit, workItems } from "./content";

Object.assign(window, {
  workIndex: {
    items: workItems.map(({ slug, title, tags, pitch }) => ({ slug, title, tags, pitch })),
    stats, aboutStats, pgtapNote, statsNote, about, processSteps, pipeline, bring, builder, toolkit, contact,
  },
});
