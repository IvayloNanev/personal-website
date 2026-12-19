# Atelier Codex

From this directory run `npm ci`, `npm run build` and `npm test`, then serve `dist/` (for example `python3 -m http.server` inside it). The root `vercel.json` publishes only this static build.

## Where things live

- `index.html`, `studio.js`, `projector.css`, `studio.css`: the frame, the seven reels (About, My Process, What I Bring, The Builder, Capabilities, Selected Work, Contact) and their motion.
- `src/content.ts`: every word and number the reels and project pages show. Each number carries a `// source:` comment naming the repository and the command or file it came from (December 2026 snapshot).
- `src/schemas/`: the codex drawings for each project; `diagrams.css`: their layout.
- `src/chapters/ProjectView.tsx`: a project page (facts, drawing or screenshot, Escape handling).

## Build output

`npm run build` writes `dist/` with three scripts:

- `studio.js` (minified) and `work-index.js` (the reel copy and a light index of the work, no React): the first load.
- `diagrams.js` (React and the drawings): injected by `studio.js` only when a project page opens, or on idle / hover from the Selected Work reel.

## Navigation

- Routes: `#about`, `#process`, `#bring`, `#builder`, `#capabilities`, `#work`, `#contact`, and one per project: `#syncflow`, `#pulse-studio`, `#six-days`, `#sales-report`, `#vintage`, `#fixes` (`#work-<slug>` also works). Unknown or retired hashes land on `#work`.
- The frame's arrows are the one previous / next control: on reels they move between the seven reels; on a project page they cycle through the six projects. The ← and → keys follow them (except while panning a drawing or on the process steps, where they move between steps).
- On a project page Escape closes "Read as text", then clears a selected table, then returns to Selected Work.
- At 900px and below the page scrolls like a document; previous / next sit in a bar at the foot of the screen.
