# Atelier Codex

From this directory run `npm ci` and `npm run build`, then open `dist/index.html` in a browser. The branch-specific Vercel configuration publishes only this static build.

The projector, seven reels, process and original visual studies live in index.html, studio.js, projector.css and studio.css. The five interactive studies use the drawings, project data and motion timings from portfolio-cinematic at 2745e136, adapted for this gallery. The numbers reflect the December 2026 project snapshot.

Edit technical details in src/content.ts and diagrams in src/schemas. Run npm ci and npm run build after editing the TypeScript sources. The build generates dist/diagrams.js for offline use. Diagram layout rules are in diagrams.css.

Try #work, #syncflow or #work-pulse-studio. Escape closes text, clears a selection and returns to the gallery in turn. Arrow keys move between technical studies when the title has focus. The frame arrows always switch reels.
