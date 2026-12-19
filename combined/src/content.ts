
// Site content. Edit this file to change what the reels display.
// Every number carries a `// source:` comment naming the repository and the
// command that produced it (run on each project's default branch, December 2026).

export type Slug = "syncflow" | "pulse-studio" | "six-days" | "sales-report" | "fixes";

export type Project = {
  slug: Slug;
  title: string;
  kicker: string;
  line: string;
  /** Tag on the Work plate. */
  tag: string;
  /** At most three verified facts, shown beside the drawing. */
  facts: string[];
  credit?: string;
  liveUrl?: string;
  codeUrl?: string;
  links?: { label: string; url: string }[];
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
    tag: "Schema · Flow",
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
    tag: "Schema · Flow",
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
    tag: "Flow",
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
    tag: "Flow",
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

/** Open-source fixes: the thin plate under the four projects. */
export const fixes: Project = {
  slug: "fixes",
  title: "Fixes in the open",
  kicker: "Open source · on my forks, not merged upstream",
  line: "Excalidraw and diagram-js, on my forks.",
  tag: "Sketch",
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
export const workItems: Project[] = [...projects, fixes];
