import type { Drawing } from "./types";

// Six Days, drawn from IvayloNanev/closure-to-reopening-navigator (main, December 2026).

export const sixDaysFlow: Drawing = {
  id: "sixdays-flow",
  plate: "tav. I · from city records to a reopening clock",
  kind: "flow",
  construction: [[10, 176, 790, 176], [10, 340, 790, 340]],
  steps: ["source", "raw", "event", "episode", "analysis", "cache", "api"],
  nodes: [
    // source: closure-to-reopening-navigator/lib/navigator-data.ts:3 (resource/43nn-pn8j.json)
    { id: "source", label: "NYC Open Data\n43nn-pn8j", x: 14, y: 40, w: 150, shape: "plate", cols: ["restaurant inspections"],
      caption: "the city's restaurant inspection results, queried for closures, re-closures and reopenings." },
    // source: closure-to-reopening-navigator/lib/closure-analysis.ts:1-6 RawInspectionRow
    { id: "raw", label: "RawInspectionRow", x: 204, y: 30, w: 160, cols: ["camis", "inspection_date", "action", "violation_code"],
      caption: "one row per violation, exactly as the city returns it." },
    // source: closure-to-reopening-navigator/lib/closure-analysis.ts:8-13 InspectionEvent, :23 eventId, :25 groupInspectionRows
    { id: "event", label: "InspectionEvent", x: 405, y: 30, w: 188, cols: ["id: camis | date | type | action", "codes[ ]", "score · grade"],
      caption: "duplicate rows grouped into one inspection, with all its violation codes." },
    // source: closure-to-reopening-navigator/lib/closure-analysis.ts:15-19 ClosureEpisode
    { id: "episode", label: "ClosureEpisode", x: 624, y: 30, w: 164, cols: ["closure", "reopening | null", "reopeningDays"],
      caption: "a closure paired with the reopening that ended it, or still open." },
    // source: closure-to-reopening-navigator/lib/closure-analysis.ts:89 [7,14,21,28].map(...)
    { id: "analysis", label: "still closed after …", x: 610, y: 210, w: 178, cols: ["7 / 14 / 21 / 28 days"],
      caption: "for each threshold, the share of closures not yet reopened by then." },
    // source: closure-to-reopening-navigator/lib/navigator-data.ts:17-23 (21600000 ms cache, pendingNavigator)
    { id: "cache", label: "cache", x: 380, y: 196, w: 96, h: 96, shape: "wheel",
      caption: "results are kept for 6 hours, and only one city request runs at a time; others wait for it." },
    // source: closure-to-reopening-navigator/app/api/navigator-data/route.ts:5 (revalidate 21600), :10 (s-maxage=21600, stale-while-revalidate=86400)
    { id: "api", label: "/api/navigator-data", x: 120, y: 218, w: 176, cols: ["s-maxage 6 h"],
      caption: "the endpoint the page reads, cached at the edge for 6 hours." },
  ],
  edges: [
    { from: "source", to: "raw", kind: "flow" },
    { from: "raw", to: "event", kind: "flow", label: "group" },
    { from: "event", to: "episode", kind: "flow", label: "pair" },
    { from: "episode", to: "analysis", kind: "flow" },
    { from: "episode", to: "cache", kind: "flow", pts: [[706, 150], [428, 176]] },
    { from: "cache", to: "api", kind: "flow" },
  ],
  notes: [
    // source: closure-to-reopening-navigator/lib/navigator-data.ts:6 (limit 50000, start = four years back, Jan 1), :9 (AbortSignal.timeout(10000))
    { x: 14, y: 150, text: "50,000 a page · 10 s timeout" },
    { x: 14, y: 167, text: "from Jan 1, four years back", size: 11.5 },
    { x: 428, y: 310, text: "6 h · one request in flight", for: "cache", anchor: "middle" },
  ],
  marks: [
    // Timeline inset. source: closure-to-reopening-navigator/lib/closure-analysis.ts:47-50 (a re-closure replaces the active start),
    // :55 (no reopening → episode stays open)
    { t: "the clock, for one restaurant", x: 24, y: 362, size: 12 },
    { d: "M40 410H560", faint: true },
    { d: "M60 410m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0" },
    { t: "closure", x: 60, y: 432, anchor: "middle" },
    { d: "M200 410m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0" },
    { t: "re-closure resets the start", x: 200, y: 432, anchor: "middle" },
    { d: "M200 396H400" },
    { d: "M400 410m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0" },
    { t: "reopening", x: 400, y: 432, anchor: "middle" },
    { t: "reopeningDays", x: 300, y: 388, anchor: "middle" },
    { d: "M560 410H760", faint: true },
    { d: "M600 410m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0" },
    { t: "closure, no reopening yet", x: 600, y: 432, anchor: "middle" },
    { t: "still closed →", x: 760, y: 400, anchor: "end" },
  ],
};
