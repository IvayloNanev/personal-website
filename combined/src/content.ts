
// Site content. Edit this file to change what the reels display.
// Every number carries a `// source:` comment naming the repository and the
// command that produced it (run on each project's default branch, December 2026).

export type Slug = "syncflow" | "pulse-studio" | "six-days" | "sales-report" | "vintage" | "fixes";

export type Project = {
  slug: Slug;
  title: string;
  kicker: string;
  line: string;
  /** Tags on the Selected Work row. */
  tags: string;
  /** One line on the Selected Work row. */
  pitch: string;
  /** At most three verified facts, shown beside the drawing. */
  facts: string[];
  credit?: string;
  liveUrl?: string;
  codeUrl?: string;
  links?: { label: string; url: string }[];
  /** A screenshot shown in place of a codex drawing (projects without a schema or flow). */
  image?: { src: string; width: number; height: number; alt: string };
};

// source: Pulse-Studio `git log --no-merges --format=%an | sort | uniq -c` → 123 of 127 by Ivaylo's identities;
// supabase/tests/database: 6 of 9 files created by Ashley Merejildo (3) and Reymundo Bermejo (3); commits 15aa792, e4103c6
export const pulseCredit = "I wrote 123 of the 127 non-merge commits. Ashley Merejildo and Reymundo Bermejo wrote six of the nine pgTAP suites; Reymundo also built Product B session safeguards, shared-security hardening and their e2e tests.";

export const projects: Project[] = [
  {
    slug: "syncflow",
    title: "SyncFlow",
    // source: first and last commit dates on syncflow main (2026-11-03, 2026-11-23); co-author Mosiah James in git log
    kicker: "Nov 3–23, 2026 · Built with Mosiah James",
    line: "Turns music sync-licensing client emails into licensing briefs, follow-up drafts and internal escalations. A person approves every draft.",
    tags: "AI agents · Postgres · Pair project",
    pitch: "Licensing emails become reviewable briefs; a person approves every draft.",
    facts: [
      // source: syncflow db/*.sql: 14 CREATE TABLE, 14 ENABLE ROW LEVEL SECURITY
      "14 tables, every one with row-level security",
      // source: syncflow README.md:27 ("Drafts are never sent automatically")
      "Drafts are never sent without a person",
      // source: syncflow `node --test tests/*.test.js lib/*.test.js` → "# tests 367"; ls evaluation/held-out | wc -l → 20
      "367 tests · 20 held-out evaluation cases",
    ],
    liveUrl: "https://syncflow-one.vercel.app",
    codeUrl: "https://github.com/IvayloNanev/syncflow",
  },
  {
    slug: "pulse-studio",
    title: "Pulse Studio",
    // source: first and last commit dates on Pulse-Studio main (2026-08-22, 2026-08-27); 67 "Merge pull request" commits
    kicker: "Aug 22–27, 2026 · 67 merged PRs · team project",
    line: "Four connected products — member booking, staff scheduling, a member support assistant and re-engagement outreach — on one Supabase database.",
    tags: "Supabase · RLS · Team project",
    pitch: "Four connected studio products on one Supabase database.",
    facts: [
      // source: Pulse-Studio supabase/migrations: 28 tables, all with row-level security; 48 policies after drops
      "28 tables, all with row-level security · 48 policies",
      // source: manifests/generation_summary.json valid rows sum 43,371; generator/verify_reconciled_dataset.mjs
      "43,371 seeded rows checked by an independent verifier",
      // source: pgTAP plan() total 214; playwright --list 195 incl. 1 skipped
      "214 pgTAP assertions · 194 Playwright tests",
    ],
    credit: pulseCredit,
    liveUrl: "https://pulse-studio-nyc.vercel.app",
    codeUrl: "https://github.com/IvayloNanev/Pulse-Studio",
  },
  {
    slug: "six-days",
    title: "Six Days",
    // source: first and last commit dates on closure-to-reopening-navigator main (2026-08-06, 2026-08-12)
    kicker: "Aug 6–12, 2026",
    line: "How fast NYC restaurants reopen after a health closure, recalculated live from city records.",
    tags: "NYC Open Data · Next.js",
    pitch: "How fast NYC restaurants reopen after a health closure.",
    facts: [
      // source: closure-to-reopening-navigator lib/navigator-data.ts:3 (43nn-pn8j), :22 (21600000 ms); app/api/navigator-data/route.ts:5
      "Recalculated from NYC Open Data, cached 6 hours",
      // source: lib/closure-analysis.ts:47-50; test "a re-closure replaces the active interval start"
      "A re-closure resets the clock",
      // source: `node --experimental-strip-types --test tests/*.test.mjs` → "# tests 38"
      "38 tests",
    ],
    codeUrl: "https://github.com/IvayloNanev/closure-to-reopening-navigator",
  },
  {
    slug: "sales-report",
    title: "Sales Report Assistant",
    // source: first and last commit dates on sales-coordinator-project main (2026-07-21, 2026-08-03)
    kicker: "Jul 21 – Aug 3, 2026",
    line: "Weekly CSVs from many stores become one validated report; the data never leaves the browser.",
    tags: "Data validation · In-browser",
    pitch: "Weekly store CSVs become one validated report, in the browser.",
    facts: [
      // source: sales-coordinator-project README.md:5 ("processed only in browser memory")
      "The data never leaves the browser",
      // source: README.md ("excludes invalid records"), app/components/ValidationResults.jsx lists every invalid row
      "Invalid rows are reported, not silently fixed",
      // source: `node --test tests/*.test.mjs` → 31, `pytest tests/test_sales_data_manager.py` → 3;
      // `python scripts/validate_sales_data_manager.py` → "Validation passed" on data/sample-superstore.csv (9,994 rows)
      "34 tests · pandas port validated on 9,994 rows",
    ],
    codeUrl: "https://github.com/IvayloNanev/sales-coordinator-project",
  },
];

/** A small front-end study, shown with its screenshot instead of a drawing. */
export const vintage: Project = {
  slug: "vintage",
  title: "Vintage Unit Converter",
  // source: vintage-unit-converter `git log --format=%ad --date=short` → both commits 2026-07-14
  kicker: "Jul 14, 2026 · Front-end study",
  line: "Distance, temperature and weight conversions through the controls of a vintage dashboard.",
  tags: "Interaction design · Vanilla JS",
  pitch: "Unit conversions through the controls of a vintage dashboard.",
  facts: [
    // source: vintage-unit-converter index.html:38-40 (category buttons), index.js:2-21 (conversion tables)
    "Distance, temperature and weight",
    // source: index.html:53 (#swap-button), index.js:110 (swap handler)
    "A unit swap with conversion feedback",
    // source: repository files: index.html, index.css, index.js; no package.json
    "HTML, CSS and JavaScript",
  ],
  codeUrl: "https://github.com/IvayloNanev/vintage-unit-converter",
  image: {
    src: "public/projects/vintage-converter.webp",
    width: 1000,
    height: 625,
    alt: "Screenshot of the Vintage Unit Converter: a dashboard with two gauges, Distance, Temperature and Weight tabs, a unit swap button and 100 kilometers converted to 62.137119 miles",
  },
};

/** Open-source fixes: the thin plate under the four projects. */
export const fixes: Project = {
  slug: "fixes",
  title: "Fixes in the open",
  kicker: "Open source · on my forks, not merged upstream",
  line: "Excalidraw and diagram-js, on my forks.",
  tags: "Open source · Excalidraw, diagram-js",
  pitch: "Excalidraw and diagram-js fixes, on my forks.",
  facts: [
    // source: `git ls-remote https://github.com/IvayloNanev/excalidraw` → four codex/* branches, one commit each by Ivaylo Nanev
    "Excalidraw: shape-picker position on first render",
    "Excalidraw: formatting-panel flicker between clicks",
    "Excalidraw: localized toast dismiss label",
    "Excalidraw: numeric CSV chart headers, with tests",
    // source: IvayloNanev/diagram-js codex/fix-association-segment-drag, test/spec/features/bendpoints/BendpointsSpec.js
    "diagram-js: near-aligned bendpoint drag, with a test",
  ],
  links: [
    // Links open the forks' branch lists, where the codex/* fix branches are (git ls-remote --heads, December 2026).
    { label: "excalidraw", url: "https://github.com/IvayloNanev/excalidraw/branches/all" },
    { label: "diagram-js", url: "https://github.com/IvayloNanev/diagram-js/branches/all" },
  ],
};

/** Every page under Work, in the order Prev / Next cycles through them. */
export const workItems: Project[] = [...projects, vintage, fixes];

// ---------- The seven reels (studio.js reads these through dist/work-index.js) ----------

export type Stat = { value: number; suffix?: string; label: string };

/** The About proof strip and the Capabilities ledger. Counts cover SyncFlow, Pulse Studio, Six Days and Sales Report Assistant. */
export const stats: Stat[] = [
  // source: `git log --no-merges --format=%an` on each default branch, counting the author names
  // Ivaylo Nanev, Dr. Ivaylo Nanev and Ethan Nanev: SyncFlow 124 + Pulse Studio 123 + Six Days 44 + Sales Report Assistant 100 = 391
  { value: 391, label: "Commits" },
  // source: `git log --format=%s | grep -c '^Merge pull request'` on each default branch:
  // SyncFlow 61 + Pulse Studio 67 + Six Days 0 + Sales Report Assistant 8 (#2–#9) = 136
  { value: 136, label: "Merged PRs" },
  // source: unique CREATE TABLE names, minus drops: SyncFlow db/*.sql 14 + Pulse Studio supabase/migrations 28 = 42
  { value: 42, label: "Postgres tables" },
  // source: CREATE POLICY replayed in migration order, minus DROP POLICY: SyncFlow 13 + Pulse Studio 48 (75 created, 28 dropped, 1 re-created) = 61
  { value: 61, label: "RLS policies" },
  // source: unique CREATE (OR REPLACE) FUNCTION names, minus drops: SyncFlow 14 + Pulse Studio 60 = 74
  { value: 74, label: "SQL functions" },
  // source: test cases only: SyncFlow `node --test` 367 + Pulse Studio `playwright test --list` 195 minus 1 skipped = 194
  // + Six Days `node --test` 38 + Sales Report Assistant `node --test` 31 and pytest 3 = 34; total 633, shown rounded down.
  // Pulse Studio's 214 pgTAP assertions (plan() total) are not test cases; they are named separately (pgtapNote).
  { value: 600, suffix: "+", label: "Automated tests" },
];
/** About shows four of the six. */
export const aboutStats = ["Commits", "Merged PRs", "Automated tests", "RLS policies"];
// source: Pulse-Studio supabase/tests/database/*.sql plan() total
export const pgtapNote = "+214 pgTAP database assertions";
export const statsNote = "Across SyncFlow, Pulse Studio, Six Days and Sales Report Assistant. Team projects include teammates' work.";

export const about = {
  role: "AI Product Designer & Software Engineer",
  openTo: "Open to AI Engineer / AI Product Engineer · Product Designer / UX Engineer · Full-stack / Software Engineer roles — and to building with clients who have a product in mind.",
};

/** My Process, shown on SyncFlow. `evidence` is what the repository shows for that step. */
export const processSteps: { name: string; title: string; body: string; evidence: string }[] = [
  {
    name: "Discover", title: "Read the request",
    body: "Start with a licensing email. What does the coordinator have to find before they can reply?",
    // source: syncflow README.md:35 ("Resend Receiving API and webhooks"), :39 ("Resend webhooks deliver incoming emails → Supabase stores each case")
    evidence: "Resend webhooks deliver each email as a case.",
  },
  {
    name: "Define", title: "Choose one useful outcome",
    body: "Give the coordinator a brief they can check, with missing terms called out and a follow-up ready for review.",
    // source: syncflow README.md:27 ("Drafts are never sent automatically")
    evidence: "Drafts are never sent automatically.",
  },
  {
    name: "Design", title: "Keep the source close",
    body: "Put the draft next to the details it relies on. Make uncertainty visible before anyone approves a reply.",
    // source: syncflow README.md:25 (extracted details "retain their source evidence"), :39 ("the coordinator reviews in the Next.js app")
    evidence: "The coordinator reviews in the app, with source evidence beside each detail.",
  },
  {
    name: "Build", title: "Connect the pieces",
    body: "A structured Claude response, a Supabase case record and a workflow that stops for human review.",
    // source: syncflow README.md:33 ("Vercel Workflow SDK for durable AI runs and recovery");
    // db/ai-usage.sql:1 ("Shared, atomic budgets for every web model attempt"), :4 daily_calls 60, :5 member_daily_calls 30, :48 minute_calls >= 6
    evidence: "Claude runs through Vercel Workflow for durable AI runs and recovery; every web model call is charged against a Postgres budget first (60 a day · 30 per member · 6 a minute).",
  },
  {
    name: "Refine", title: "Test the awkward cases",
    body: "Try incomplete and contradictory requests. Check the draft against the original email and add regression tests.",
    // source: syncflow `node --test tests/*.test.js lib/*.test.js` → "# tests 367"; ls evaluation/held-out | wc -l → 20
    evidence: "367 tests · 20 held-out evaluation cases.",
  },
];
/** The five stations of the pipeline drawing above the steps. source: syncflow README.md:39 ("How it fits together"). */
export const pipeline = ["email", "case", "Claude", "review", "reply"];

/** What I Bring: six strengths, one proof each. */
export const bring: { title: string; proof: string; slug: Slug }[] = [
  // source: syncflow agents/intake/providers/tool-schema.js:1,53 (Ajv compiles the tool schema); README.md:27
  { title: "AI with a person in the loop", proof: "SyncFlow checks Claude's structured outputs against a JSON Schema, and nothing is sent without approval.", slug: "syncflow" },
  // source: syncflow db/*.sql: 14 CREATE TABLE, 14 ENABLE ROW LEVEL SECURITY; requests.version compare-and-swap in db/shared-schema.sql
  { title: "Data you can trust", proof: "SyncFlow's 14 tables each have row-level security, and updates compare-and-swap on a version number.", slug: "syncflow" },
  // source: sales-coordinator-project app/components/ValidationResults.jsx lists every invalid row
  { title: "Interfaces that explain errors", proof: "Sales Report Assistant reports every invalid row instead of silently fixing it.", slug: "sales-report" },
  // source: stats (600+ test cases) and Pulse-Studio pgTAP plan() total 214
  { title: "Tested by default", proof: "600+ automated tests across four projects, plus 214 pgTAP database assertions.", slug: "pulse-studio" },
  // source: Pulse-Studio 67 "Merge pull request" commits; syncflow git log co-author Mosiah James
  { title: "Works in teams", proof: "Pulse Studio: 67 merged PRs with teammates credited. SyncFlow was built with Mosiah James.", slug: "pulse-studio" },
  // source: `git ls-remote` on IvayloNanev/excalidraw and IvayloNanev/diagram-js → codex/* fix branches
  { title: "Open source", proof: "Fixes to Excalidraw and diagram-js, on my forks — not merged upstream.", slug: "fixes" },
];

/** The Builder: each project cut open from interface to data. */
export const builder: { slug: Slug; interface: string; logic: string; data: string }[] = [
  {
    slug: "pulse-studio",
    interface: "A class booking that makes sense for the member and the front desk.",
    // source: Pulse-Studio README (member booking, staff scheduling, member support assistant, re-engagement outreach)
    logic: "Four connected products on one database.",
    // source: Pulse-Studio supabase/migrations 28 tables, 48 policies; manifests/generation_summary.json 43,371 valid rows; generator/verify_reconciled_dataset.mjs
    data: "28 tables, 48 policies, 43,371 seeded rows checked by an independent verifier · team project.",
  },
  {
    slug: "six-days",
    interface: "“How long might a restaurant stay closed?”",
    // source: closure-to-reopening-navigator lib/closure-analysis.ts:47-50
    logic: "A re-closure resets the clock.",
    // source: lib/navigator-data.ts:3 (43nn-pn8j), :22 (21600000 ms); `node --experimental-strip-types --test tests/*.test.mjs` → 38
    data: "NYC Open Data, cached 6 hours · 38 tests.",
  },
  {
    slug: "vintage",
    interface: "Swapping units should feel as direct as turning a dial.",
    // source: vintage-unit-converter index.js:110 (swap handler)
    logic: "A unit swap with conversion feedback.",
    // source: vintage-unit-converter index.js:2-21; repository has index.html, index.css, index.js only
    data: "Conversion tables in plain HTML, CSS and JavaScript.",
  },
];

/** Capabilities: each tool tagged with where it is used (from each repository's package.json, migrations or CI). */
// source: dependencies in syncflow, closure-to-reopening-navigator, sales-coordinator-project package.json and Pulse-Studio apps/web/package.json;
// CI: syncflow .github/workflows/contracts.yml, Pulse-Studio .github/workflows/validate-dataset.yml; vintage-unit-converter has no build step.
export const toolkit: { title: string; tools: { name: string; used: string }[] }[] = [
  {
    title: "AI systems",
    tools: [
      { name: "Claude API", used: "SyncFlow" },
      { name: "Structured outputs", used: "SyncFlow" },
      { name: "JSON Schema contracts", used: "SyncFlow" },
      { name: "Evaluation sets", used: "SyncFlow" },
    ],
  },
  {
    title: "Backend & data",
    tools: [
      { name: "Postgres / Supabase", used: "SyncFlow · Pulse Studio" },
      { name: "Row-level security", used: "SyncFlow · Pulse Studio" },
      { name: "SQL functions", used: "SyncFlow · Pulse Studio" },
      { name: "Webhooks", used: "SyncFlow" },
      { name: "Durable workflows", used: "SyncFlow" },
    ],
  },
  {
    title: "Front end & design",
    tools: [
      { name: "Next.js · React · TypeScript", used: "SyncFlow · Pulse Studio · Six Days · Sales" },
      { name: "Tailwind CSS", used: "Pulse Studio · Six Days · Sales" },
      { name: "HTML, CSS, JavaScript", used: "Vintage Unit Converter" },
    ],
  },
  {
    title: "Quality",
    tools: [
      { name: "node --test", used: "SyncFlow · Six Days · Sales" },
      { name: "pgTAP", used: "Pulse Studio" },
      { name: "Playwright", used: "Pulse Studio" },
      { name: "CI", used: "SyncFlow · Pulse Studio" },
    ],
  },
];

export const contact = {
  email: "ivaylonanev@pursuit.org",
  linkedin: "https://www.linkedin.com/in/dr-ethan-nanev-67620688/",
  github: "https://github.com/IvayloNanev",
  hiring: "Open to AI Engineer / AI Product Engineer, Product Designer / UX Engineer and Full-stack / Software Engineer roles.",
  clients: "Have a product in mind? Tell me who it’s for and where you’re stuck.",
};
