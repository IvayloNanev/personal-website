import type { Drawing } from "./types";

// Two fixes on my forks, drawn from their commits (git ls-remote / git show, December 2026).
// diagram-js: IvayloNanev/diagram-js commit 7cc6d80 "fix(bendpoints): allow dragging near-aligned segments".
// Excalidraw: IvayloNanev/excalidraw commit 61c0ea2 "fix(editor): preserve numeric CSV chart headers".

export const fixesSketch: Drawing = {
  id: "fixes-sketch",
  plate: "tav. I · two small repairs",
  kind: "sketch",
  construction: [[400, 10, 400, 460], [20, 318, 380, 318]],
  nodes: [
    { id: "shapeA", label: "shape", name: "start shape", x: 30, y: 170, w: 80, h: 50, caption: "a diagram shape where the connection starts." },
    // source: diagram-js/lib/features/bendpoints/BendpointUtil.js:37 (SEGMENT_ALIGNMENT_TOLERANCE = 3), :47, :51
    { id: "segment", label: "a near-level segment", x: 130, y: 176, w: 160, h: 38, shape: "none",
      caption: "connection ends are cropped separately, so a 'straight' segment can sit a pixel or two off level, and it got no drag handle. Now any segment within 3 px of level or plumb gets one." },
    { id: "shapeB", label: "shape", name: "end shape", x: 300, y: 170, w: 80, h: 50, caption: "the shape where the connection ends." },
    { id: "before", label: "before the fix", x: 30, y: 330, w: 350, h: 70, shape: "none", caption: "before the fix: the same segment, off level by a hair, had no handle to drag." },
    // source: excalidraw/packages/excalidraw/charts/charts.parse.ts:26-31 (hasEmptyCorner); tests/charts.test.tsx:59-61
    { id: "csv", label: "pasted CSV", x: 430, y: 60, w: 170, h: 100, caption: "a table whose top-left cell is empty and whose column headers are years." },
    { id: "chart", label: "chart", x: 430, y: 206, w: 340, h: 236, caption: "the years stay series names (2024, 2025) instead of being read as data." },
  ],
  edges: [
    { from: "shapeA", to: "shapeB", kind: "flow", pts: [[130, 194], [290, 197]] },
    { from: "csv", to: "chart", kind: "flow" },
  ],
  notes: [
    { x: 205, y: 40, text: "diagram-js · bendpoints", anchor: "middle", size: 14 },
    { x: 600, y: 40, text: "Excalidraw · charts", anchor: "middle", size: 14 },
    { x: 210, y: 150, text: "within 3 px of level", for: "segment", anchor: "middle" },
    { x: 210, y: 262, text: "now draggable", for: "segment", anchor: "middle" },
    { x: 205, y: 300, text: "with a test, on my fork", anchor: "middle" },
    { x: 612, y: 92, text: "empty corner →", for: "csv" },
    { x: 612, y: 110, text: "numeric headers", for: "csv" },
    { x: 612, y: 128, text: "kept as labels", for: "csv" },
    { x: 440, y: 462, text: "with tests, on my fork" },
  ],
  marks: [
    // The ±3 px band around the segment (drawn wide so it can be seen), with its end ticks.
    { d: "M130 184H290M130 206H290", faint: true },
    { d: "M296 184V206M293 184H299M293 206H299", faint: true },
    // Segment dragger: a small handle on the middle of the segment, and the drag arrows.
    { d: "M196 190h28v9h-28Z" },
    { d: "M210 186V170M206 174L210 170L214 174M210 203V219M206 215L210 219L214 215" },
    // Before: the same connection, no handle.
    { d: "M40 360h60v34H40ZM290 360h60v34h-60Z", faint: true },
    { d: "M100 376H180L290 378", faint: true },
    // CSV cells: a 3 × 3 grid.
    { d: "M440 82H590M440 104H590M440 126H590M440 148H590M490 82V148M540 82V148", faint: true },
    { t: "2024", x: 515, y: 98, anchor: "middle" },
    { t: "2025", x: 565, y: 98, anchor: "middle" },
    { t: "North", x: 465, y: 120, anchor: "middle" },
    { t: "12", x: 515, y: 120, anchor: "middle" },
    { t: "18", x: 565, y: 120, anchor: "middle" },
    { t: "South", x: 465, y: 142, anchor: "middle" },
    { t: "9", x: 515, y: 142, anchor: "middle" },
    { t: "15", x: 565, y: 142, anchor: "middle" },
    // Bars: North 12 / 18, South 9 / 15, at 10 units per point, on a baseline at y 410.
    { d: "M460 410H760", faint: true },
    { d: "M500 410V290H530V410Z", hatch: true },
    { d: "M534 410V230H564V410" },
    { d: "M640 410V320H670V410Z", hatch: true },
    { d: "M674 410V260H704V410" },
    { t: "North", x: 532, y: 428, anchor: "middle" },
    { t: "South", x: 672, y: 428, anchor: "middle" },
    { t: "hatched 2024 · open 2025", x: 760, y: 228, anchor: "end" },
  ],
};
