import type { Drawing } from "./types";

// Pulse Studio, drawn from its migrations and app code (IvayloNanev/Pulse-Studio, main, December 2026).
// M = supabase/migrations/20260822150000_create_pulse_studio_schema_v2.sql. 14 of its 28 tables are drawn,
// with 16 of the 22 foreign keys between them. The six left out, to keep the drawing legible, all point to
// staff_accounts: four from outreach_records (created_by, approved_by, sent_by and completed_by_staff_id, M:256, :258,
// :260, :262) and two from product_b_underbooking_decisions (created_by and resolved_by_staff_id, …underbooking.sql:64, :66).
// "fk1" marks a one-to-one link: the key is unique (or the primary key) on the referencing side.

export const pulseSchema: Drawing = {
  id: "pulse-schema",
  plate: "tav. I · the tables",
  plateAt: [12, 288],
  kind: "schema",
  construction: [[10, 182, 790, 182], [10, 284, 790, 284]],
  zones: [
    { id: "A", letter: "A", label: "Booking", x: 150, y: 8, w: 500, h: 140 },
    { id: "C", letter: "C", label: "Assistant", x: 10, y: 296, w: 252, h: 168 },
    { id: "D", letter: "D", label: "Outreach", x: 270, y: 296, w: 260, h: 170 },
    { id: "B", letter: "B", label: "Staff", x: 540, y: 296, w: 250, h: 168 },
  ],
  nodes: [
    // source: Pulse-Studio/M:38 membership_plans, :40 plan_name, :41 classes_per_month, :44-46 (4 / 8 / 12 a month)
    { id: "membership_plans", label: "membership_plans", x: 10, y: 196, w: 146, cols: ["plan_name", "classes_per_month"],
      caption: "three plans: 4, 8 or 12 classes a month, with the price fixed by a check constraint." },
    // source: Pulse-Studio/M:50 memberships, :52 member_id, :53 plan_id, :54 status
    { id: "memberships", label: "memberships", x: 166, y: 196, w: 112, cols: ["member_id", "plan_id", "status"],
      caption: "a member's plan, its status and its billing dates." },
    // source: Pulse-Studio/M:25 members (member_id, names, preferred_channel, do_not_contact)
    { id: "members", label: "members", x: 300, y: 196, w: 130, cols: ["member_id", "preferred_channel", "do_not_contact"],
      caption: "studio members, with how they prefer to be contacted and whether they may be." },
    // source: Pulse-Studio/M:125 class_sessions, :127 class_type, :130 capacity, :132 instructor_staff_id
    { id: "class_sessions", label: "class_sessions", x: 464, y: 196, w: 128, cols: ["class_type", "capacity", "instructor_staff_id"],
      caption: "scheduled classes with a capacity. Booking locks the session row so two people can't take the last place." },
    // source: Pulse-Studio/M:64 staff_accounts, :70 role, :71 account_status
    { id: "staff_accounts", label: "staff_accounts", x: 662, y: 196, w: 126, cols: ["role", "account_status"],
      caption: "studio staff and their roles. A class's instructor must be an active instructor or owner." },
    // source: Pulse-Studio/M:171 notifications, :174 event_type
    { id: "notifications", label: "notifications", x: 160, y: 40, w: 112, group: "A", cols: ["event_type", "channel"],
      caption: "simulated messages to members: booking confirmed, promoted from the waitlist, outreach and more." },
    // source: Pulse-Studio/M:137 reservations, :142 status, :143 reserved_at
    { id: "reservations", label: "reservations", x: 330, y: 40, w: 128, group: "A", cols: ["status", "reserved_at"],
      caption: "a member's place in a class: confirmed, waitlisted or cancelled. One open reservation per member per class." },
    // source: Pulse-Studio/M:183 waitlist_promotions, :187 promoted_at
    { id: "waitlist_promotions", label: "waitlist_promotions", x: 499, y: 40, w: 147, group: "A", cols: ["promoted_at"],
      caption: "when a place frees up, the first waitlisted reservation is promoted and recorded here." },
    // source: Pulse-Studio/supabase/migrations/20260823183000_add_product_c_read_only_contract.sql:6 (no foreign keys)
    { id: "product_c_policy_answers", label: "product_c_\npolicy_answers", x: 18, y: 330, w: 116, group: "C", cols: ["question", "answer", "source_section"],
      caption: "the approved answers the assistant may give, each tied to a section of the business rules. No links: it stands alone." },
    // source: Pulse-Studio/supabase/migrations/20260824041000_add_product_c_assistant_rate_limits.sql:5-10
    { id: "product_c_assistant_usage", label: "product_c_\nassistant_usage", x: 140, y: 330, w: 116, group: "C", cols: ["request_count", "model_count"],
      caption: "per-member assistant quota: requests per minute and model calls per day." },
    // source: Pulse-Studio/M:210 risk_assessments, :220 decline_percentage, :221 risk_level
    { id: "risk_assessments", label: "risk_assessments", x: 282, y: 324, w: 140, group: "D", cols: ["decline_percentage", "risk_level"],
      caption: "members whose visits fell by half or more month over month, rated medium or high." },
    // source: Pulse-Studio/M:246 outreach_records, :250 attempt_number, :254 status
    { id: "outreach_records", label: "outreach_records", x: 386, y: 402, w: 140, group: "D", cols: ["attempt_number", "status"],
      caption: "up to three outreach attempts per assessment, each approved by staff before it is sent." },
    // source: Pulse-Studio/M:191 attendance_records, :194 attendance_status
    { id: "attendance_records", label: "attendance_records", x: 645, y: 330, w: 143, group: "B", cols: ["attendance_status"],
      caption: "attended or no-show, one per reservation. Corrections are kept in their own table." },
    // source: Pulse-Studio/supabase/migrations/20260825160000_add_product_b_command_center_underbooking.sql:58-61
    { id: "product_b_underbooking_decisions", label: "product_b_\nunderbooking_decisions", x: 590, y: 392, w: 192, group: "B", cols: ["action · state"],
      caption: "staff decisions on under-booked classes: monitor, promote, adjust or review for cancellation." },
  ],
  edges: [
    // source: Pulse-Studio/M:52
    { from: "memberships", to: "members", kind: "fk" },
    // source: Pulse-Studio/M:53
    { from: "memberships", to: "membership_plans", kind: "fk" },
    // source: Pulse-Studio/M:132
    { from: "class_sessions", to: "staff_accounts", kind: "fk", label: "instructor", labelAt: [634, 226] },
    // source: Pulse-Studio/M:139
    { from: "reservations", to: "members", kind: "fk" },
    // source: Pulse-Studio/M:140
    { from: "reservations", to: "class_sessions", kind: "fk" },
    // source: Pulse-Studio/M:141
    { from: "reservations", to: "memberships", kind: "fk" },
    // source: Pulse-Studio/M:185
    // M:185 reservation_id … unique
    { from: "waitlist_promotions", to: "reservations", kind: "fk1" },
    // source: Pulse-Studio/M:186
    { from: "waitlist_promotions", to: "class_sessions", kind: "fk" },
    // source: Pulse-Studio/M:188
    // M:188 notification_id … unique
    { from: "waitlist_promotions", to: "notifications", kind: "fk1", pts: [[572, 22], [252, 22]] },
    // source: Pulse-Studio/M:173
    { from: "notifications", to: "members", kind: "fk" },
    // source: Pulse-Studio/M:193
    // M:193 reservation_id … unique
    { from: "attendance_records", to: "reservations", kind: "fk1", pts: [[600, 300], [600, 122], [444, 122]] },
    // source: Pulse-Studio/supabase/migrations/20260825160000_add_product_b_command_center_underbooking.sql:60
    { from: "product_b_underbooking_decisions", to: "class_sessions", kind: "fk", pts: [[618, 306]] },
    // source: Pulse-Studio/supabase/migrations/20260824041000_add_product_c_assistant_rate_limits.sql:6
    // member_id is the primary key (…rate_limits.sql:6)
    { from: "product_c_assistant_usage", to: "members", kind: "fk1", pts: [[198, 288], [326, 288]] },
    // source: Pulse-Studio/M:212
    { from: "risk_assessments", to: "members", kind: "fk" },
    // source: Pulse-Studio/M:248
    { from: "outreach_records", to: "risk_assessments", kind: "fk" },
    // source: Pulse-Studio/M:249
    { from: "outreach_records", to: "members", kind: "fk", pts: [[456, 304]] },
  ],
  notes: [
    // source: Pulse-Studio/supabase/migrations/20260823200000_harden_product_a_booking.sql:51-53 (class_sessions … for update)
    { x: 662, y: 116, text: "booking locks", for: "class_sessions" },
    { x: 662, y: 132, text: "the session", for: "class_sessions" },
    // source: Pulse-Studio/supabase/migrations/20260823200000_harden_product_a_booking.sql:322 (for update skip locked)
    { x: 656, y: 64, text: "waitlist:", for: "waitlist_promotions" },
    { x: 656, y: 80, text: "skip locked", for: "waitlist_promotions" },
    // source: Pulse-Studio/M:9 create type public.class_type as enum ('yoga', 'cycling', 'hiit')
    { x: 662, y: 164, text: "class type is a list,", for: "class_sessions" },
    { x: 662, y: 180, text: "not a table", for: "class_sessions" },
    // source: Pulse-Studio/supabase/migrations: 28 create table, all with row-level security (content.ts stats)
    { x: 12, y: 32, text: "28 tables ·" },
    { x: 12, y: 48, text: "all row-level security" },
    // Not drawn: the six keys from outreach_records and product_b_underbooking_decisions to staff_accounts (see the top of this file).
    { x: 12, y: 66, text: "14 drawn", size: 11.5 },
  ],
};

export const pulseFlow: Drawing = {
  id: "pulse-flow",
  plate: "tav. II · four products, one database",
  kind: "flow",
  construction: [[10, 96, 790, 96], [10, 180, 790, 180], [10, 264, 790, 264], [10, 360, 790, 360]],
  zones: [
    { id: "A", letter: "A", label: "Booking", x: 10, y: 8, w: 780, h: 84 },
    { id: "B", letter: "B", label: "Staff", x: 10, y: 100, w: 780, h: 76 },
    { id: "C", letter: "C", label: "Assistant", x: 10, y: 184, w: 780, h: 76 },
    { id: "D", letter: "D", label: "Outreach", x: 10, y: 268, w: 780, h: 88 },
  ],
  nodes: [
    // source: Pulse-Studio/supabase/migrations/20260823200000_harden_product_a_booking.sql:19 book_class_session, :51-53 lock, :115-117
    { id: "book", label: "book", x: 104, y: 32, w: 70, group: "A", caption: "the member books a class. The session row is locked while places are counted." },
    { id: "confirmed", label: "confirmed", x: 220, y: 16, w: 96, group: "A", caption: "a place was free: the reservation is confirmed and a notification is written." },
    { id: "waitlisted", label: "waitlisted", x: 220, y: 56, w: 96, group: "A", caption: "the class was full: the reservation joins the waitlist in booking order." },
    // source: Pulse-Studio/supabase/migrations/20260823200000_harden_product_a_booking.sql:200 cancel_member_reservation, :322 skip locked
    { id: "cancel", label: "cancel", x: 370, y: 16, w: 80, group: "A", caption: "a confirmed member cancels; the freed place goes to the waitlist." },
    // source: …harden_product_a_booking.sql:372 insert into waitlist_promotions
    { id: "promotion", label: "promotion", x: 510, y: 36, w: 100, group: "A", caption: "the first waitlisted reservation is promoted, skipping rows another booking has locked." },
    // source: …harden_product_a_booking.sql:350 insert into notifications ('waitlist_promoted')
    { id: "notification", label: "notification", x: 670, y: 36, w: 110, group: "A", caption: "the promoted member is notified (simulated)." },
    // source: Pulse-Studio/supabase/migrations/20260825160000_add_product_b_command_center_underbooking.sql:197 record_attendance, :211
    { id: "record", label: "record attendance", x: 104, y: 122, w: 150, group: "B", caption: "staff mark each reservation attended or no-show." },
    { id: "attendance_records", label: "attendance_records", x: 330, y: 122, w: 160, group: "B", caption: "one record per reservation." },
    // source: …underbooking.sql:217 correct_attendance, :240 insert into attendance_corrections
    { id: "correction", label: "correction", x: 580, y: 122, w: 100, group: "B", caption: "a correction keeps the old value, the new one, a reason and who made it." },
    // source: Pulse-Studio/apps/web/src/app/api/member/assistant/route.ts:134-135 consume_product_c_assistant_quota
    { id: "question", label: "question", x: 104, y: 206, w: 90, group: "C", caption: "a member asks the support assistant a question." },
    // source: Pulse-Studio/supabase/migrations/20260824041000_add_product_c_assistant_rate_limits.sql:48-49 (20 a minute), :68 (50 a day)
    { id: "quota", label: "quota", x: 240, y: 206, w: 80, group: "C", caption: "a per-minute request limit and a daily model-call limit, enforced in Postgres." },
    // source: Pulse-Studio/apps/web/src/app/api/member/assistant/route.ts:83 product_c_policy_answers, :84 product_c_member_context
    { id: "context", label: "approved answers\n+ member context", x: 370, y: 198, w: 170, group: "C", caption: "the assistant reads only approved policy answers and the member's own context. It cannot write." },
    { id: "answer", label: "answer", x: 600, y: 206, w: 80, group: "C", caption: "the reply to the member." },
    // source: Pulse-Studio/supabase/migrations/20260823160000_add_product_d_risk_evaluation_command.sql:6 evaluate_member_risk, :165
    { id: "evaluate", label: "evaluate risk", x: 104, y: 298, w: 112, group: "D", caption: "visits this month against last month; a drop of half or more opens a case." },
    // source: Pulse-Studio/supabase/migrations/20260823170100_add_product_d_case_outreach_commands.sql:55 start_risk_review
    { id: "review", label: "review", x: 240, y: 298, w: 76, group: "D", caption: "staff start a review of the case." },
    // source: …product_d_case_outreach_commands.sql:95 approve_outreach
    { id: "approve", label: "approve", x: 340, y: 298, w: 84, group: "D", caption: "staff approve the outreach message before it can be sent." },
    // source: Pulse-Studio/supabase/migrations/20260823170200_remove_unused_send_outreach_variable.sql:4 send_outreach
    { id: "send", label: "send", x: 448, y: 298, w: 70, group: "D", caption: "staff send the approved message." },
    // source: …20260823170200_remove_unused_send_outreach_variable.sql:19 insert into notifications
    { id: "notify", label: "notify", x: 542, y: 298, w: 76, group: "D", caption: "sending writes a notification for the member (simulated)." },
    // source: …product_d_case_outreach_commands.sql:125 complete_outreach
    { id: "complete", label: "complete", x: 642, y: 298, w: 92, group: "D", caption: "staff record the member's response and close the attempt." },
    // source: Pulse-Studio/generator/reconciled_config.json:5 ("random_seed": 20260820)
    { id: "seed", label: "seed 20260820", x: 24, y: 400, w: 130, caption: "the generator's fixed random seed, so the dataset is the same every run." },
    // source: Pulse-Studio/generator/generate_reconciled_dataset.mjs
    { id: "generator", label: "generator", x: 210, y: 400, w: 100, caption: "builds the synthetic studio: members, sessions, reservations, attendance." },
    // source: Pulse-Studio/generator/verify_reconciled_dataset.mjs:231 (12 distinct rules), manifests/generation_summary.json:16
    { id: "verifier", label: "independent verifier", x: 370, y: 400, w: 170, caption: "re-checks the data separately and must catch all 12 deliberately invalid fixtures." },
    // source: Pulse-Studio/generator/build_supabase_seed.mjs:8 (supabase/seed.sql)
    { id: "seedsql", label: "seed.sql", x: 600, y: 400, w: 90, caption: "the verified data, written as the database seed." },
  ],
  edges: [
    { from: "book", to: "confirmed", kind: "flow" },
    { from: "book", to: "waitlisted", kind: "flow" },
    { from: "confirmed", to: "cancel", kind: "flow" },
    { from: "cancel", to: "promotion", kind: "flow" },
    { from: "waitlisted", to: "promotion", kind: "flow", dashed: true },
    { from: "promotion", to: "notification", kind: "flow" },
    { from: "record", to: "attendance_records", kind: "flow" },
    { from: "attendance_records", to: "correction", kind: "flow" },
    { from: "correction", to: "attendance_records", kind: "flow", pts: [[630, 166], [410, 166]] },
    { from: "question", to: "quota", kind: "flow" },
    { from: "quota", to: "context", kind: "flow" },
    { from: "context", to: "answer", kind: "flow" },
    { from: "evaluate", to: "review", kind: "flow" },
    { from: "review", to: "approve", kind: "flow" },
    { from: "approve", to: "send", kind: "flow" },
    { from: "send", to: "notify", kind: "flow" },
    { from: "notify", to: "complete", kind: "flow" },
    { from: "seed", to: "generator", kind: "flow" },
    { from: "generator", to: "verifier", kind: "flow" },
    { from: "verifier", to: "seedsql", kind: "flow" },
  ],
  notes: [
    { x: 270, y: 252, text: "per minute + daily", for: "quota", anchor: "middle" },
    { x: 455, y: 448, text: "12 invalid fixtures", for: "verifier", anchor: "middle" },
    // source: Pulse-Studio/manifests/generation_summary.json (valid rows sum 43,371); content.ts pulseLayers
    { x: 24, y: 384, text: "the dataset — 43,371 seeded rows" },
    { x: 700, y: 168, text: "correction loop", for: "correction" },
  ],
};
