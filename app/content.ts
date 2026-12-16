// Site content. Edit this file to change what the reels display.
// Every number carries a `// source:` comment naming the repository and the
// command that produced it (run on each project's default branch, December 2026).

export type ReelKey = "opening" | "proof" | "syncflow" | "pulse" | "more" | "toolkit" | "contact";

/** `subtitle` is shown after the label on the chapter heading only. */
export const reels: { key: ReelKey; number: string; label: string; subtitle?: string }[] = [
  { key: "opening", number: "01", label: "About", subtitle: "2026" },
  { key: "proof", number: "02", label: "Proof" },
  { key: "syncflow", number: "03", label: "SyncFlow" },
  { key: "pulse", number: "04", label: "Pulse Studio" },
  { key: "more", number: "05", label: "More Work" },
  { key: "toolkit", number: "06", label: "Toolkit" },
  { key: "contact", number: "07", label: "Contact", subtitle: "Final Frame" },
];

export const about = {
  name: "Ivaylo Nanev",
  builder: "I design the interface, then build what runs behind it: APIs, databases, AI pipelines and the tests that hold them.",
};

export type Stat = { value: number; suffix?: string; label: string };

/** The Proof ledger. Counts cover SyncFlow, Pulse Studio, Six Days and Sales Report Assistant. */
export const stats: Stat[] = [
  // source: `git log --no-merges --format=%an` on each default branch, counting the author names
  // Ivaylo Nanev, Dr. Ivaylo Nanev and Ethan Nanev: SyncFlow 124 + Pulse Studio 123 + Six Days 44 + Sales Report Assistant 100 = 391
  { value: 391, label: "Commits" },
  // source: `git log --format=%s | grep -c '^Merge pull request'` on each default branch:
  // SyncFlow 61 + Pulse Studio 67 + Six Days 0 + Sales Report Assistant 8 (#2–#9) = 136
  { value: 136, label: "Merged pull requests" },
  // source: unique CREATE TABLE names, minus drops: SyncFlow db/*.sql 14 + Pulse Studio supabase/migrations 28 = 42
  { value: 42, label: "Postgres tables" },
  // source: CREATE POLICY replayed in migration order, minus DROP POLICY: SyncFlow 13 + Pulse Studio 48 (75 created, 28 dropped, 1 re-created) = 61
  { value: 61, label: "Row-level security policies" },
  // source: unique CREATE (OR REPLACE) FUNCTION names, minus drops: SyncFlow 14 + Pulse Studio 60 = 74
  { value: 74, label: "SQL functions" },
  // source: test cases only: SyncFlow `node --test` 367 + Pulse Studio `playwright test --list` 195 minus 1 skipped = 194
  // + Six Days `node --test` 38 + Sales Report Assistant `node --test` 31 and pytest 3 = 34; total 633, shown rounded down.
  // Pulse Studio's 214 pgTAP assertions (plan() total) are not test cases; statsNote names them separately.
  { value: 600, suffix: "+", label: "Automated tests" },
];

export const statsNote = "Across SyncFlow, Pulse Studio, Six Days and Sales Report Assistant. Tests are test cases, plus 214 database assertions (pgTAP). Team projects include teammates' work.";

export type Project = {
  title: string;
  kicker?: string;
  line: string;
  liveUrl?: string;
  codeUrl?: string;
};

export const projects: Project[] = [
  {
    title: "SyncFlow",
    // source: first and last commit dates on syncflow main (2026-11-03, 2026-11-23); co-author Mosiah James in git log
    kicker: "Nov 3–23, 2026 · Built with Mosiah James",
    line: "Turns music sync-licensing client emails into licensing briefs, follow-up drafts and internal escalations. A person approves every draft.",
    liveUrl: "https://syncflow-one.vercel.app",
    codeUrl: "https://github.com/IvayloNanev/syncflow",
  },
  {
    title: "Pulse Studio",
    // source: first and last commit dates on Pulse-Studio main (2026-08-22, 2026-08-27); 67 "Merge pull request" commits
    kicker: "Aug 22–27, 2026 · 67 merged PRs · team project",
    line: "Four connected products — member booking, staff scheduling, a member support assistant and re-engagement outreach — on one Supabase database.",
    liveUrl: "https://pulse-studio-nyc.vercel.app",
    codeUrl: "https://github.com/IvayloNanev/Pulse-Studio",
  },
  {
    title: "Six Days",
    line: "How fast NYC restaurants reopen after a health closure, recalculated live from city records.",
    codeUrl: "https://github.com/IvayloNanev/closure-to-reopening-navigator",
  },
  {
    title: "Sales Report Assistant",
    line: "Weekly CSVs from many stores become one validated report; the data never leaves the browser.",
    codeUrl: "https://github.com/IvayloNanev/sales-coordinator-project",
  },
];

export type Step = { title: string; detail: string };

/** SyncFlow, drawn as a gear train: one wheel per step. */
export const syncflowSteps: Step[] = [
  // source: syncflow app/api/webhooks/resend/route.ts (resend.webhooks.verify with svix-id/-timestamp/-signature)
  { title: "Email arrives", detail: "Resend inbound webhook; the svix signature is verified before anything runs." },
  // source: syncflow workflows/ai.ts ("use workflow"), docs/durable-ai.md (checkpointed steps replay on recovery)
  { title: "Durable run", detail: "Each case runs as a Vercel Workflow: checkpointed and resumable." },
  // source: syncflow agents/{intake,follow-up,review,priority,internal}; tool_choice + strict input_schema; *_PROMPT_VERSION; ajv in package.json
  { title: "Agents", detail: "Claude intake, follow-up, review, priority and internal agents; structured tool outputs, versioned prompts, Ajv JSON-Schema contracts." },
  // source: syncflow db/ai-usage.sql syncflow_reserve_ai_usage (advisory lock), called from server/ai-usage.js; evaluation/security/attacks.js, evaluation/adversarial
  { title: "Guardrails", detail: "AI budget reserved atomically in Postgres before any paid model call; prompt-injection defenses probed with an adversarial attack set." },
  // source: syncflow db/*.sql: 14 CREATE TABLE, 14 ENABLE ROW LEVEL SECURITY, 13 CREATE POLICY, 14 functions; shared-schema.sql compare-and-swap; check-shared-isolation.sql
  { title: "Data", detail: "14 tables, all with row-level security; 13 policies; 14 SQL functions; compare-and-swap RPCs; a workspace isolation audit." },
  // source: syncflow README.md ("Drafts are never sent automatically"); intake facts carry evidence for human review
  { title: "A person decides", detail: "Drafts are never sent without a person; extracted facts keep their source evidence." },
];

// source: syncflow `node --test tests/*.test.js lib/*.test.js` → "# tests 367"; ls evaluation/held-out | wc -l → 20; .github/workflows run steps
export const syncflowProof = "367 tests · 20 held-out evaluation cases · CI runs tests, smoke, eval integrity, lint, typecheck, build";

export const syncflowImage = {
  src: "/work/syncflow-case-review.webp",
  srcSmall: "/work/syncflow-case-review-800.webp", // source: 800w variant of the same file
  width: 1600, // source: `file public/work/syncflow-case-review.webp` → 1600x867
  height: 867,
  alt: "SyncFlow case review screen with synthetic case data",
  caption: "Coordinator case review (synthetic case)",
};

/** Pulse Studio, drawn as a cross-section: one stratum per step, top to bottom. */
export const pulseLayers: Step[] = [
  // source: Pulse-Studio supabase/migrations/20260823183000_add_product_c_read_only_contract.sql (product_c_policy_answers with source_section;
  // "Product C never receives mutation access to Products A, B, or D"); 20260824042000_expand_product_c_policy_registry.sql
  { title: "Products", detail: "The support assistant is read-only: it answers from a registry of approved policy answers, each tied to a business-rules section, and has no write access to the other three products." },
  // source: Pulse-Studio supabase/migrations: 60 unique functions, 6 CREATE TRIGGER; security definer on book_class_session, member_waitlist_position,
  // record_attendance, send_outreach; consume_product_c_assistant_quota (20260824041000_add_product_c_assistant_rate_limits.sql)
  { title: "Rules", detail: "60 SQL functions and 6 triggers. Security-definer RPCs for booking, waitlist, attendance and outreach; assistant rate limits enforced in Postgres." },
  // source: ls supabase/migrations | wc -l → 60; 28 tables, all with row-level security; 48 policies after drops
  { title: "Data", detail: "60 migrations, 28 tables, all with row-level security, and 48 policies." },
  // source: manifests/generation_summary.json valid rows sum 43,371 (24,032 reservations, 16,806 attendance, 1,185 sessions), intentional_error_count 12;
  // pgTAP plan() total 214; playwright --list 195 incl. 1 skipped; 23 verify_*.mjs run steps in .github/workflows
  { title: "Proof", detail: "43,371 seeded rows (24,032 reservations, 16,806 attendance records, 1,185 sessions); an independent verifier with 12 deliberately invalid fixtures; 214 pgTAP assertions; 194 Playwright tests; 23 dataset verifiers in CI." },
];

// source: Pulse-Studio `git log --no-merges --format=%an | sort | uniq -c` → 123 of 127 by Ivaylo's identities;
// supabase/tests/database: 6 of 9 files created by Ashley Merejildo (3) and Reymundo Bermejo (3); commits 15aa792, e4103c6
export const pulseCredit = "I wrote 123 of the 127 non-merge commits. Ashley Merejildo and Reymundo Bermejo wrote six of the nine pgTAP suites; Reymundo also built Product B session safeguards, shared-security hardening and their e2e tests.";

export type Plate = { name: string; line: string; points: string[]; links: { label: string; url: string }[] };

export const moreWork: Plate[] = [
  {
    name: projects[2].title,
    line: projects[2].line,
    points: [
      // source: closure-to-reopening-navigator lib/navigator-data.ts ($offset paging, AbortSignal.timeout(10000))
      "Open Data paging with a 10s timeout",
      // source: revalidate 21600, "stale-while-revalidate=86400", pendingNavigator promise
      "6-hour revalidate with stale-while-revalidate and in-flight de-duplication",
      // source: lib/closure-analysis.ts groupInspectionRows; test "a re-closure replaces the active interval start"
      "Duplicate rows grouped into inspection events; a re-closure resets the clock",
      // source: `node --experimental-strip-types --test tests/*.test.mjs` → "# tests 38"
      "38 tests",
    ],
    links: [{ label: "Code", url: "https://github.com/IvayloNanev/closure-to-reopening-navigator" }],
  },
  {
    name: projects[3].title,
    line: projects[3].line,
    points: [
      // source: sales-coordinator-project README.md ("excludes invalid records"), lib/sales.js invalidRecords
      // app/components/ValidationResults.jsx and ReportSetup.jsx list every invalid row (file, row, order, issue) before the report
      "Invalid rows are excluded and reported, not silently fixed",
      // source: lib/sales.js recordIdentity: "Duplicate sales row; first valid occurrence kept"; README sample "One order number duplicated across two files"
      "Duplicates across files caught; the first valid row is kept",
      // source: `python scripts/validate_sales_data_manager.py` → "Validation passed" on data/sample-superstore.csv (9,994 rows)
      "pandas port validated on 9,994 rows",
      // source: `node --test tests/*.test.mjs` → 31, `pytest tests/test_sales_data_manager.py` → 3
      "34 tests",
    ],
    links: [{ label: "Code", url: "https://github.com/IvayloNanev/sales-coordinator-project" }],
  },
  {
    name: "Fixes in the open",
    line: "On my forks, not merged upstream.",
    points: [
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
  },
];

export type Tool = { name: string; used?: string };

/** Each tool is tagged with the projects where it is used (from each repository's package.json, migrations or CI). */
export const toolkit: { title: string; tools: Tool[] }[] = [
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
    title: "AI systems",
    tools: [
      { name: "Claude API", used: "SyncFlow" },
      { name: "Structured outputs", used: "SyncFlow" },
      { name: "JSON-Schema contracts", used: "SyncFlow" },
      { name: "Evaluation sets", used: "SyncFlow" },
    ],
  },
  {
    title: "Front end & design",
    tools: [
      { name: "Next.js", used: "all four projects" },
      { name: "React", used: "all four projects" },
      { name: "TypeScript", used: "all four projects" },
      { name: "Tailwind CSS", used: "Pulse Studio · Six Days · Sales" },
      { name: "Figma" },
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
  siteSource: "https://github.com/IvayloNanev/personal-website",
  availability: "Open to AI Product Development, Front-End Engineering, UX / Product Design, and Creative Technology.",
};
