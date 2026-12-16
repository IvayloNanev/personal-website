// All text on the page lives here. Every number carries a `// source:` comment naming where it was counted.
// Repositories: github.com/IvayloNanev/{syncflow, Pulse-Studio, closure-to-reopening-navigator, sales-coordinator-project}.
// Commit counts are `git shortlog -sn HEAD` on each default branch, counting only Ivaylo's author identities.

export type ProjectKey = "syncflow" | "pulse" | "sixdays" | "sales";

export const projectNames: Record<ProjectKey, string> = {
  syncflow: "SyncFlow",
  pulse: "Pulse Studio",
  sixdays: "Six Days",
  sales: "Sales Report Assistant",
};

export const hero = {
  eyebrow: "Ivaylo Nanev",
  role: "AI Product Designer & Software Engineer",
  headline: ["The whole product.", "Front to back."],
  subline: "Interfaces, Postgres schemas, AI agents — and the tests that hold them together.",
};

export type Stat = {
  /** The number the counter lands on. */
  value: number;
  /** Shown after the number, e.g. "+". */
  suffix?: string;
  label: string;
  /** How the number adds up, shown to screen readers and in the README. */
  sources: string;
};

export const numbers = {
  lead: "Proof, not adjectives.",
  stats: [
    // source: git shortlog HEAD — SyncFlow 185 (113 + 59 + 13 across three author identities), Pulse Studio 190 (119 + 67 + 4),
    // Six Days 45, Sales Report Assistant 110 (102 + 8; 17 commits by another author excluded). 185 + 190 + 45 + 110 = 530.
    { value: 530, label: "commits authored", sources: "185 SyncFlow + 190 Pulse Studio + 45 Six Days + 110 Sales Report Assistant" },
    // source: merge commits titled "Merge pull request" — SyncFlow 61, Pulse Studio 67. 61 + 67 = 128.
    { value: 128, label: "pull requests merged", sources: "61 SyncFlow + 67 Pulse Studio" },
    // source: unique CREATE TABLE — SyncFlow db/*.sql 14, Pulse Studio supabase/migrations 28. 14 + 28 = 42.
    { value: 42, label: "Postgres tables designed", sources: "14 SyncFlow + 28 Pulse Studio" },
    // source: unique CREATE POLICY — SyncFlow 13, Pulse Studio 75. 13 + 75 = 88.
    { value: 88, label: "row-level security policies", sources: "13 SyncFlow + 75 Pulse Studio" },
    // source: unique CREATE FUNCTION — SyncFlow 16, Pulse Studio 66. 16 + 66 = 82.
    { value: 82, label: "SQL functions", sources: "16 SyncFlow + 66 Pulse Studio" },
    // source: ~330 SyncFlow tests + ~213 pgTAP + ~53 Playwright (Pulse Studio) + 38 Six Days + 34 Sales Report + 70 Relay assessment = 738, shown as 700+.
    {
      value: 700,
      suffix: "+",
      label: "automated tests and database assertions",
      // source: same breakdown as the comment above
      sources: "about 330 SyncFlow + about 213 pgTAP and 53 Playwright in Pulse Studio + 38 Six Days + 34 Sales Report Assistant + 70 Relay triage assessment",
    },
  ] satisfies Stat[],
  footnote: "SyncFlow built with Mosiah James. Pulse Studio is a team project; counts are whole-codebase.",
};

export type Step = { title: string; detail: string; tag: string };

export const syncflow = {
  name: "SyncFlow.",
  promise: "Client emails in. Licensing briefs out.",
  support: "Follow-up drafts and internal escalations — never sent without a person.",
  image: {
    src: "/work/syncflow-case-review.webp",
    srcSmall: "/work/syncflow-case-review-800.webp", // source: 800w variant of the same file
    width: 1600, // source: public/work/syncflow-case-review.webp, cropped from syncflow docs/images/coordinator-case-review.png
    height: 867, // source: same file
    alt: "SyncFlow case review screen with synthetic case data",
  },
  diagramTitle: "Under the hood",
  steps: [
    { tag: "Inbound", title: "Email arrives", detail: "Resend inbound webhook; the svix signature is verified before anything runs." },
    { tag: "Workflow", title: "Durable run", detail: "Each case runs as a Vercel Workflow: checkpointed and resumable." },
    {
      tag: "Claude",
      title: "Agents",
      detail: "Claude with structured tool outputs: intake, follow-up, review, priority and internal agents. Versioned prompts; Ajv JSON-Schema contracts.",
    },
    {
      tag: "Budget",
      title: "Guardrails",
      detail: "AI budget reserved atomically in Postgres before any paid call. Prompt-injection defense, tested with adversarial evals.",
    },
    {
      tag: "Postgres",
      title: "Data",
      // source: 14 unique CREATE TABLE in SyncFlow db/*.sql
      detail: "14 Postgres tables, all with row-level security. Compare-and-swap RPCs and a workspace isolation audit.",
    },
    { tag: "Review", title: "Human review", detail: "Drafts are never sent automatically. Extracted facts keep their source evidence." },
  ] satisfies Step[],
  footer: [
    "16 route handlers", // source: 16 route.ts files under SyncFlow app/
    "~330 tests in 63 files", // source: SyncFlow vitest suite, ~330 tests in 63 test files
    "20 held-out eval cases", // source: SyncFlow evaluation/manifest.json, 20 held-out cases
    "CI runs tests, smoke, evals, lint, typecheck, build", // source: SyncFlow .github/workflows/contracts.yml
  ],
  live: "https://syncflow-one.vercel.app",
  code: "https://github.com/IvayloNanev/syncflow",
  credit: "Built with Mosiah James · Nov 2026", // source: SyncFlow commits dated 2026-11-03 to 2026-11-23
};

export const pulse = {
  name: "Pulse Studio.",
  promise: "Four products. One database. Six days.", // source: Pulse Studio commits dated 2026-08-22 to 2026-08-27 (six days)
  moment: { value: 67, label: "pull requests merged" }, // source: 67 "Merge pull request" commits in Pulse Studio
  layers: [
    { tag: "4 products", title: "Products", // source: Pulse Studio README, four connected products
      detail: "Member booking, staff scheduling, a support assistant and re-engagement outreach." },
    {
      tag: "66 functions · 6 triggers",
      title: "Rules",
      // source: 66 unique CREATE FUNCTION and 6 unique CREATE TRIGGER in Pulse Studio supabase/migrations
      detail: "66 SQL functions. Security-definer RPCs for booking, waitlist promotion, attendance and outreach. 6 triggers.",
    },
    {
      tag: "28 tables · 75 policies",
      title: "Data",
      // source: 60 files in supabase/migrations; 28 unique CREATE TABLE; 75 unique CREATE POLICY
      detail: "60 migrations, 28 tables, 75 row-level security policies.",
    },
    {
      tag: "~43k seeded rows",
      title: "Proof",
      // source: Pulse Studio manifests/generation_summary.json, reports/validation_report.md: 24,032 reservations, 16,806 attendance records, 1,185 sessions (~43k rows);
      // verifier with 12 invalid fixtures; ~213 pgTAP assertions; ~53 Playwright tests; 31 contract verifiers in CI.
      detail:
        "A ~43k-row seeded dataset (24,032 reservations, 16,806 attendance records, 1,185 sessions), an independent verifier with 12 deliberately invalid fixtures, ~213 pgTAP assertions, ~53 Playwright tests and 31 contract verifiers in CI.",
    },
  ] satisfies Step[],
  line: "A grounded member assistant whose rate limits live in Postgres.",
  // source: git shortlog HEAD — 190 of 196 commits by Ivaylo (119 + 67 + 4)
  credit: "Team project — 190 of 196 commits mine. pgTAP suites with Ashley Merejildo; session safeguards and e2e tests with Reymundo Bermejo.",
  live: "https://pulse-studio-nyc.vercel.app",
  code: "https://github.com/IvayloNanev/Pulse-Studio",
};

export type Tile = { name: string; promise: string; details: string[]; code: string };

export const alsoBuilt: Tile[] = [
  {
    name: "Six Days.",
    promise: "How fast NYC restaurants reopen after a health closure. Median: about six days.", // source: closure-to-reopening-navigator README ("Six Days"; median recorded days to reopening)
    details: [
      "NYC Open Data API with paging and a 10-second timeout", // source: closure-to-reopening-navigator lib/inspections.ts
      "6-hour revalidate, stale-while-revalidate and in-flight de-duplication", // source: closure-to-reopening-navigator app/api/navigator-data/route.ts, lib/navigator-data.ts
      "Duplicate rows grouped into inspection events; a re-closure resets the clock",
      "38 tests", // source: closure-to-reopening-navigator test suite, 38 tests
    ],
    code: "https://github.com/IvayloNanev/closure-to-reopening-navigator",
  },
  {
    name: "Sales Report Assistant.",
    promise: "Many stores' CSVs. One validated report. Nothing leaves the browser.",
    details: [
      "Invalid rows excluded, never silently fixed",
      "Order numbers unique across files",
      "pandas port validated on a 9,994-row dataset", // source: sales-coordinator-project README ("bundled 9,994-row CSV")
      "34 tests", // source: sales-coordinator-project tests, 34 tests
    ],
    code: "https://github.com/IvayloNanev/sales-coordinator-project",
  },
];

export type StackItem = { name: string; projects: ProjectKey[] };

export const stack: { layer: string; items: StackItem[] }[] = [
  {
    layer: "Data & backend",
    items: [
      { name: "Postgres / Supabase", projects: ["syncflow", "pulse"] },
      { name: "Row-level security", projects: ["syncflow", "pulse"] },
      { name: "Security-definer RPCs", projects: ["pulse"] },
      { name: "Compare-and-swap", projects: ["syncflow"] },
      { name: "Webhooks", projects: ["syncflow"] },
      { name: "Durable jobs", projects: ["syncflow"] },
      { name: "API caching", projects: ["sixdays"] },
    ],
  },
  {
    layer: "AI systems",
    items: [
      { name: "Claude Messages API", projects: ["syncflow"] },
      { name: "Structured outputs", projects: ["syncflow"] },
      { name: "Evals", projects: ["syncflow"] },
      { name: "Budgets", projects: ["syncflow"] },
      { name: "Prompt-injection defense", projects: ["syncflow"] },
      { name: "Human-in-the-loop", projects: ["syncflow", "pulse"] },
    ],
  },
  {
    layer: "Frontend",
    items: [
      { name: "Next.js", projects: ["syncflow", "pulse", "sixdays", "sales"] },
      { name: "React", projects: ["syncflow", "pulse", "sixdays", "sales"] },
      { name: "TypeScript", projects: ["syncflow", "pulse", "sixdays"] },
      { name: "Tailwind", projects: ["pulse", "sixdays", "sales"] },
    ],
  },
  {
    layer: "Quality",
    items: [
      { name: "Unit tests", projects: ["syncflow", "sixdays", "sales"] },
      { name: "pgTAP", projects: ["pulse"] },
      { name: "Playwright", projects: ["pulse"] },
      { name: "Contract verifiers", projects: ["pulse"] },
      { name: "CI", projects: ["syncflow", "pulse"] },
    ],
  },
];

export type Fix = { project: string; summary: string; items: string[]; url?: string };

export const openSource = {
  lead: "Fixes in the open.",
  intro: "Fixes on forks of open-source projects, and one AI triage assessment.",
  fixes: [
    {
      project: "Excalidraw",
      summary: "4 fixes", // source: 4 fix branches on github.com/IvayloNanev/excalidraw
      items: [
        "Shape picker position on first render",
        "Text formatting panel flicker",
        "Localized toast dismiss label",
        "Numeric CSV chart headers, with tests",
      ],
      url: "https://github.com/IvayloNanev/excalidraw", // verified with git ls-remote
    },
    {
      project: "diagram-js",
      summary: "1 fix", // source: 1 fix branch on github.com/IvayloNanev/diagram-js
      items: ["Near-aligned bendpoint drag, with a test"],
      url: "https://github.com/IvayloNanev/diagram-js", // verified with git ls-remote
    },
    {
      project: "Relay AI triage",
      summary: "Assessment",
      items: [
        "Impact-based urgency",
        "Outages escalate to a human",
        "“Needs human review” fallback when AI is unavailable",
        "70 passing tests", // source: Relay AI triage assessment test run, 70 passing
      ],
    },
  ] satisfies Fix[],
};

export const oneMoreThing = {
  beat: "One more thing",
  line: "I'm looking for my next product to build.",
  availability: "Open to AI Product Development, Front-End Engineering, UX / Product Design, and Creative Technology.",
};

export const contact = {
  cta: "Let's build it.",
  email: "ivaylonanev@pursuit.org",
  linkedin: "https://www.linkedin.com/in/dr-ethan-nanev-67620688/",
  github: "https://github.com/IvayloNanev",
  siteSource: "https://github.com/IvayloNanev/personal-website",
};
