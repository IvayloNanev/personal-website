import type { Drawing } from "./types";

// SyncFlow, drawn from its SQL and server code (IvayloNanev/syncflow, main, December 2026).
// Ten of its 14 tables are drawn, with every foreign key between them (11). The other four are named in a note.

export const syncflowSchema: Drawing = {
  id: "syncflow-schema",
  plate: "tav. I · the tables",
  kind: "schema",
  construction: [[20, 150, 780, 150], [400, 10, 400, 300]],
  nodes: [
    // source: syncflow/db/shared-schema.sql:13 (syncflow_requests), :15 version, :16 state jsonb, :17 dashboard jsonb
    { id: "requests", label: "requests", x: 300, y: 172, w: 200, cols: ["workspace_id · id", "version", "state (jsonb)", "dashboard (jsonb)"],
      caption: "each case, with a version number so two edits can't overwrite each other. Its state is a whole SQLite database, saved as JSON." },
    // source: syncflow/db/shared-schema.sql:2 (syncflow_workspaces: id, name)
    { id: "workspaces", label: "workspaces", x: 325, y: 22, w: 150, cols: ["id", "name"],
      caption: "one team's space. Every other table here hangs off a workspace." },
    // source: syncflow/db/shared-schema.sql:6 (syncflow_members), :9 role in ('owner','member')
    { id: "members", label: "members", x: 30, y: 22, w: 170, cols: ["workspace_id · user_id", "role (owner | member)"],
      caption: "who belongs to a workspace, as owner or member. Database functions check membership before they write." },
    // source: syncflow/db/ai-usage.sql:10 (syncflow_ai_usage), :13 usage_day, :14 calls, :17 minute_calls
    { id: "ai_usage", label: "ai_usage", x: 610, y: 22, w: 170, cols: ["usage_day", "calls", "minute_calls"],
      caption: "AI calls counted per member per day. A call is reserved here before it is made." },
    // source: syncflow/db/daily-briefings.sql:2 (syncflow_briefings), :4 report jsonb
    { id: "briefings", label: "briefings", x: 456, y: 104, w: 124, cols: ["workspace_id", "report (jsonb)"],
      caption: "the latest daily brief for a workspace, one row each." },
    // source: syncflow/db/email-inquiries.sql:2 (syncflow_inquiries), :5 sender, subject, body, :9 request_id
    { id: "inquiries", label: "inquiries", x: 30, y: 150, w: 170, cols: ["email_id", "sender · subject · body", "request_id"],
      caption: "new client emails waiting for a person to save them as a case. request_id is filled in when they do." },
    // source: syncflow/db/email-forwarding.sql:2 (syncflow_email_routes), :3 token (40 hex), :7 request_id, enabled
    { id: "email_routes", label: "email_routes", x: 30, y: 262, w: 170, cols: ["token", "enabled", "request_id"],
      caption: "forwarding addresses. The token in the address picks the workspace, and the case when the email is a reply." },
    // source: syncflow/db/email-forwarding.sql:11 (syncflow_email_receipts: email_id, subject, sender, request_id)
    { id: "email_receipts", label: "email_receipts", x: 30, y: 368, w: 170, cols: ["email_id", "subject · sender", "request_id"],
      caption: "one row per email already filed into a case, so the same email is never imported twice." },
    // source: syncflow/db/internal-review-runs.sql:2 (syncflow_internal_queue: workspace_id, request_id, admitted_by)
    { id: "internal_queue", label: "internal_queue", x: 610, y: 160, w: 170, cols: ["workspace_id · request_id", "admitted_by"],
      caption: "cases sent for internal review." },
    // source: syncflow/db/internal-review-runs.sql:10 (syncflow_internal_assessments), :13 fingerprint, :14 request_version
    { id: "internal_assessments", label: "internal_assessments", x: 610, y: 240, w: 170, cols: ["fingerprint", "request_version", "result (jsonb)"],
      caption: "saved internal reviews, tied to the case version they read." },
  ],
  edges: [
    // source: syncflow/db/shared-schema.sql:7
    { from: "members", to: "workspaces", kind: "fk" },
    // source: syncflow/db/shared-schema.sql:14
    { from: "requests", to: "workspaces", kind: "fk" },
    // source: syncflow/db/email-inquiries.sql:4
    { from: "inquiries", to: "workspaces", kind: "fk" },
    // source: syncflow/db/email-inquiries.sql:10
    { from: "inquiries", to: "requests", kind: "fk" },
    // source: syncflow/db/email-forwarding.sql:4
    { from: "email_routes", to: "workspaces", kind: "fk", pts: [[240, 300], [240, 112]] },
    // source: syncflow/db/email-forwarding.sql:9
    { from: "email_routes", to: "requests", kind: "fk" },
    // source: syncflow/db/email-forwarding.sql:16
    { from: "email_receipts", to: "requests", kind: "fk" },
    // source: syncflow/db/daily-briefings.sql:3
    // workspace_id is the primary key
    { from: "briefings", to: "workspaces", kind: "fk1" },
    // source: syncflow/db/ai-usage.sql:11
    { from: "ai_usage", to: "workspaces", kind: "fk" },
    // source: syncflow/db/internal-review-runs.sql:8
    // primary key (workspace_id, request_id) is the foreign key
    { from: "internal_queue", to: "requests", kind: "fk1" },
    // source: syncflow/db/internal-review-runs.sql:19
    { from: "internal_assessments", to: "requests", kind: "fk" },
  ],
  notes: [
    // source: syncflow/db/shared-schema.sql:35 ("Atomic compare-and-swap"), :38 syncflow_commit_request
    { x: 400, y: 282, text: "compare-and-swap on version", for: "requests", anchor: "middle" },
    // source: syncflow/forwarding/receive.js:15 (/^sf-[a-f0-9]{40}$/)
    { x: 34, y: 358, text: "address: sf- + 40 hex", for: "email_routes", size: 12 },
    // source: syncflow/db/ai-usage.sql:4 (daily_calls 60), :5 (member_daily_calls 30), :48 (minute_calls >= 6)
    { x: 790, y: 118, text: "60 a day · 30 per member · 6 / min", for: "ai_usage", anchor: "end", size: 12 },
    // source: syncflow/db/*.sql: 14 "enable row level security", one per table
    { x: 214, y: 438, text: "row-level security on all 14" },
    // source: syncflow/db/ai-usage.sql:2, durable-ai-attempts.sql:2, shared-analysis-lease.sql:1, team-invitations.sql:2
    { x: 214, y: 456, text: "not drawn: ai_limits · ai_attempts · analysis_leases · invitations", size: 11.5 },
  ],
  inset: {
    // source: syncflow/requests/shared-store.js:20 (openRequestStore(':memory:', { initialState: data?.state })),
    // requests/store.js:7 (node:sqlite), :37 events, :38 commands, :39 analysis_runs, :41 review_heads
    for: "requests", cx: 712, cy: 400, r: 54, label: "ingrandimento",
    title: "requests.state —\na small SQLite engine inside",
    rows: ["events", "commands", "analysis_runs", "review_heads"],
  },
};

export const syncflowFlow: Drawing = {
  id: "syncflow-flow",
  plate: "tav. II · the flow",
  kind: "flow",
  construction: [[20, 128, 780, 128], [20, 330, 780, 330]],
  steps: ["arrive", "route", "inquiry", "save", "reply", "lease", "budget", "intake", "review", "followup", "commit", "human", "brief", "internal"],
  nodes: [
    // source: syncflow/app/api/webhooks/resend/route.ts:8 (65536-byte cap), :11 resend.webhooks.verify (svix signature)
    { id: "arrive", label: "Email arrives", numeral: "I", x: 20, y: 28, w: 130, cols: ["64 KB cap", "signature checked"],
      caption: "Resend's inbound webhook. Bodies over 64 KB are refused, and the signature is verified before anything runs." },
    // source: syncflow/forwarding/receive.js:15 (sf- token), :21 email_routes lookup, :34 no request_id → new inquiry
    { id: "route", label: "Route by token", numeral: "II", x: 190, y: 28, w: 140, cols: ["email_routes", "member checked"],
      caption: "the token in the address finds the route; the route's owner must still be a workspace member." },
    // source: syncflow/db/email-inquiries.sql:18 syncflow_capture_inquiry
    { id: "inquiry", label: "inquiries", x: 385, y: 22, w: 130, cols: ["new email waits"],
      caption: "a new email is staged as an inquiry. Nothing becomes a case on its own." },
    // source: syncflow/db/email-inquiries.sql:34 syncflow_save_inquiry, :43 commit_request(…, 0, …) → version 1, :45 receipt
    { id: "save", label: "A person saves it\nas a case", numeral: "III", x: 590, y: 22, w: 160, cols: ["version 1", "+ email_receipts"],
      caption: "a coordinator turns the inquiry into a case: version 1, plus a receipt for the email." },
    // source: syncflow/db/email-inquiries.sql:54 syncflow_commit_email → commit_request (CAS) + email_receipts insert
    { id: "reply", label: "Reply to a case", x: 385, y: 92, w: 130, cols: ["case updated (CAS)", "+ receipt"],
      caption: "a reply on a case route is appended with compare-and-swap and recorded in email_receipts." },
    // source: syncflow/db/durable-analysis-lease.sql:9 (interval '180 seconds'); server/durable-steps.js:27 lease()
    { id: "lease", label: "lease", x: 300, y: 200, w: 84, group: "run",
      caption: "one run at a time per workspace: a 180-second lease, renewed at every step." },
    // source: syncflow/server/ai-usage.js:2 ("Charge each provider attempt before sending"), :15 reserve RPC
    { id: "budget", label: "budget", x: 396, y: 200, w: 84, group: "run",
      caption: "every model call is charged against the workspace and member budget in Postgres before it is sent." },
    // source: syncflow/agents/workflow/run-workflow.js:13 runIntake
    { id: "intake", label: "intake agent", x: 492, y: 200, w: 96, group: "run",
      caption: "Claude reads the emails and proposes facts, each with its evidence." },
    // source: syncflow/agents/workflow/run-workflow.js:15 runReview (no provider); docs/agent-contracts.md:20 deterministic checklist
    { id: "review", label: "review", x: 600, y: 200, w: 80, group: "run",
      caption: "a deterministic check of the intake output: no model call." },
    // source: syncflow/agents/workflow/run-workflow.js:20 runFollowUp
    { id: "followup", label: "follow-up", x: 692, y: 200, w: 88, group: "run",
      caption: "Claude drafts the follow-up email. It is a proposal only." },
    // source: syncflow/server/durable-steps.js:73-77 commitCoordinator → store.flush; requests/shared-store.js:37 syncflow_commit_request
    { id: "commit", label: "Case updated (CAS)", numeral: "V", x: 560, y: 352, w: 190, cols: ["version + 1"],
      caption: "the result is saved only if the case is still at the version the run read." },
    // source: syncflow/README.md:27 ("Drafts are never sent automatically"); agents/workflow/run-workflow.js:26 sent: false
    { id: "human", label: "Human review", numeral: "VI", x: 300, y: 352, w: 190, cols: ["never sent automatically"],
      caption: "a coordinator reads the facts and the draft. Nothing is sent without them." },
    // source: syncflow/workflows/ai.ts:11-12 (daily_brief), db/daily-briefings.sql:2
    { id: "brief", label: "Daily brief", x: 30, y: 196, w: 120, cols: ["→ briefings"],
      caption: "the same durable run, kind daily_brief, writes the workspace's brief." },
    // source: syncflow/workflows/ai.ts:14 (internal_review), db/internal-review-runs.sql:2, :10
    { id: "internal", label: "Internal review", x: 30, y: 270, w: 150, cols: ["queue → assessments"],
      caption: "the same durable run, kind internal_review, reads the queue and saves an assessment." },
  ],
  edges: [
    { from: "arrive", to: "route", kind: "flow" },
    { from: "route", to: "inquiry", kind: "flow", label: "new email" },
    { from: "route", to: "reply", kind: "flow", label: "reply" },
    { from: "inquiry", to: "save", kind: "flow" },
    { from: "save", to: "lease", kind: "flow", pts: [[670, 180], [342, 180]] },
    { from: "lease", to: "budget", kind: "flow" },
    { from: "budget", to: "intake", kind: "flow" },
    { from: "intake", to: "review", kind: "flow" },
    { from: "review", to: "followup", kind: "flow" },
    { from: "followup", to: "commit", kind: "flow", pts: [[736, 300]] },
    { from: "commit", to: "human", kind: "flow" },
    { from: "brief", to: "lease", kind: "flow", dashed: true, pts: [[230, 214]] },
    { from: "internal", to: "lease", kind: "flow", dashed: true, pts: [[230, 290]] },
  ],
  notes: [
    // source: syncflow/workflows/ai.ts:4 ('use workflow'), :16 releaseDurable
    { x: 292, y: 288, text: "IV · durable AI run — checkpointed, resumable", for: "lease" },
    // source: syncflow/server/ai-usage.js:2
    { x: 342, y: 248, text: "lease 180 s", for: "lease", anchor: "middle" },
    { x: 438, y: 264, text: "budget before every call", for: "budget", anchor: "middle" },
    { x: 540, y: 248, text: "Claude reads", for: "intake", anchor: "middle" },
    { x: 640, y: 264, text: "deterministic", for: "review", anchor: "middle" },
    { x: 728, y: 248, text: "Claude drafts", for: "followup", anchor: "end" },
    // source: syncflow/README.md:27
    { x: 395, y: 432, text: "drafts are proposals; a person decides", for: "human", anchor: "middle" },
  ],
  marks: [
    // The durable run's frame: one dashed bracket around the five steps.
    { d: "M290 188H790V272H290Z", faint: true },
  ],
};
