"use client";

import { useEffect, useMemo, useState } from "react";
import { HATCH, MARK_MS, MAX_DRAW_MS, PHASES, TEXT_GAP_MS, TEXT_MS, delay } from "../motion/timing";
import { anchor, arrowhead, circle, construction, crowsFoot, line, oneMark, oneOneMark, polyline, rect, seeded } from "../schemas/sketch";
import { LABEL_H, ROW_H, VIEW_H, VIEW_W, nodeHeight, type Drawing, type Node } from "../schemas/types";

type Timed = { d: number; t: number };
type Stroke = Timed & { key: string; path: string; cls?: string };
type Words = Timed & { key: string; x: number; y: number; text: string; cls: string; anchor?: "start" | "middle" | "end"; rot?: number; size?: number };
type Fill = Timed & { key: string; path: string; cls: string };
type NodeArt = { id: string; strokes: Stroke[]; fills: Fill[]; words: Words[] };
type EdgeArt = { key: string; from: string; to: string; strokes: Stroke[]; words: Words[] };
type NoteArt = { key: string; for?: string; strokes: Stroke[]; words: Words[] };

const vars = (item: Timed) => ({ "--d": `${item.d}ms`, "--t": `${item.t}ms` }) as React.CSSProperties;
const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(3)}%`;
/** A label as one line: "product_c_\npolicy_answers" → "product_c_policy_answers", "NYC Open Data\n43nn-pn8j" → "NYC Open Data 43nn-pn8j". */
const nameOf = (node: Node) => node.name ?? node.label.replace(/_\n/g, "_").replace(/\n/g, " ");

/** Everything the drawing needs, with its timing. Pure: the same drawing always gives the same art. */
function build(drawing: Drawing) {
  const rand = seeded(drawing.id);
  const boxes = new Map(drawing.nodes.map((node) => [node.id, { ...node, h: nodeHeight(node) }]));

  // I. Construction lines: one pair per box, the drawing's own lines, then zone outlines.
  const constructionPaths: string[] = [
    ...drawing.nodes.map((node) => { const b = boxes.get(node.id)!; return construction(b.x, b.y, b.w, b.h, rand); }),
    ...drawing.construction.map(([x1, y1, x2, y2]) => line(x1, y1, x2, y2, rand, 0.4)),
  ];
  const constructionArt: Stroke[] = constructionPaths.map((path, i) => ({ key: `c${i}`, path, d: delay("construction", i, constructionPaths.length), t: PHASES.construction[2] }));

  // II. Cartouches.
  const nodes: NodeArt[] = drawing.nodes.map((node, i) => {
    const b = boxes.get(node.id)!;
    const d = delay("cartouche", i, drawing.nodes.length);
    const t = PHASES.cartouche[2];
    const textD = d + t + TEXT_GAP_MS;
    const strokes: Stroke[] = [];
    const fills: Fill[] = [];
    const words: Words[] = [];
    const shape = node.shape ?? "box";
    const lines = node.label.split("\n");
    const centred = shape === "bin" || shape === "wheel" || shape === "sieve";
    if (shape === "box" || shape === "plate") {
      fills.push({ key: "f", path: `M${b.x} ${b.y}h${b.w}v${b.h}h${-b.w}Z`, cls: "cd-fill", d, t });
      strokes.push({ key: "a", path: rect(b.x, b.y, b.w, b.h, rand), d, t });
      strokes.push({ key: "b", path: rect(b.x + 0.8, b.y - 0.6, b.w - 0.4, b.h + 0.8, rand, 1.1), cls: "cd-ghost", d: d + 60, t });
      if (shape === "plate") strokes.push({ key: "p", path: rect(b.x + 4, b.y + 4, b.w - 8, b.h - 8, rand, 0.5), cls: "cd-ghost", d: d + 120, t });
      if (node.cols?.length) {
        const ry = b.y + LABEL_H + (lines.length - 1) * 17 + 1;
        strokes.push({ key: "r", path: line(b.x + 6, ry, b.x + b.w - 6, ry, rand, 0.4), cls: "cd-rule", d: d + 200, t: 300 });
      }
    } else if (shape === "wheel") {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const r = Math.min(b.w, b.h) / 2;
      fills.push({ key: "f", path: `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, cls: "cd-fill", d, t });
      strokes.push({ key: "a", path: circle(cx, cy, r, rand), d, t });
      strokes.push({ key: "h", path: circle(cx, cy, 24, rand, 0.5), d: d + 100, t });
      let spokes = "";
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.2;
        spokes += line(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), rand, 0.3);
      }
      let teeth = "";
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        teeth += line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), rand, 0.2);
      }
      strokes.push({ key: "s", path: spokes, cls: "cd-ghost", d: d + 160, t });
      strokes.push({ key: "t", path: teeth, d: d + 220, t });
    } else if (shape === "sieve") {
      fills.push({ key: "f", path: `M${b.x} ${b.y}H${b.x + b.w}L${b.x + b.w - 26} ${b.y + b.h}H${b.x + 26}Z`, cls: "cd-fill", d, t });
      strokes.push({ key: "a", path: polyline([[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w - 26, b.y + b.h], [b.x + 26, b.y + b.h], [b.x, b.y]], rand), d, t });
      strokes.push({ key: "b", path: polyline([[b.x + 1, b.y - 1], [b.x + b.w + 1, b.y], [b.x + b.w - 25, b.y + b.h + 1], [b.x + 27, b.y + b.h], [b.x + 1, b.y - 1]], rand, 1.1), cls: "cd-ghost", d: d + 60, t });
      let holes = "";
      for (let k = 0; k < 9; k++) holes += circle(b.x + 40 + k * ((b.w - 80) / 8), b.y + b.h - 9, 2.2, rand, 0.2);
      strokes.push({ key: "h", path: holes, cls: "cd-rule", d: d + 240, t: 260 });
    } else if (shape === "bin") {
      fills.push({ key: "f", path: `M${b.x} ${b.y}L${b.x + 8} ${b.y + 40}H${b.x + b.w - 8}L${b.x + b.w} ${b.y}Z`, cls: "cd-fill", d, t });
      strokes.push({ key: "a", path: polyline([[b.x, b.y], [b.x + 8, b.y + 40], [b.x + b.w - 8, b.y + 40], [b.x + b.w, b.y]], rand), d, t });
      strokes.push({ key: "b", path: line(b.x - 4, b.y, b.x + b.w + 4, b.y, rand, 0.4), cls: "cd-ghost", d: d + 80, t });
    }

    // Label and columns.
    const lx = centred || shape === "none" ? b.x + b.w / 2 : b.x + 8;
    const anchorAt = centred || shape === "none" ? "middle" : "start";
    const labelY = shape === "wheel" ? b.y + b.h / 2 + 5 : shape === "bin" ? b.y + 26 : shape === "sieve" ? b.y + 22 : shape === "none" ? b.y + b.h + 15 : b.y + 17;
    lines.forEach((text, k) => words.push({ key: `l${k}`, x: lx, y: labelY + k * 17, text, cls: "cd-label", anchor: anchorAt, d: textD, t: TEXT_MS }));
    const colTop = b.y + LABEL_H + (lines.length - 1) * 17 + 6;
    node.cols?.forEach((text, k) => words.push({ key: `k${k}`, x: lx, y: colTop + 12 + k * ROW_H + (shape === "sieve" ? 4 : 0), text, cls: "cd-col", anchor: anchorAt, d: textD + 60, t: TEXT_MS }));
    return { id: node.id, strokes, fills, words };
  });

  // III. Relations.
  const centre = (id: string) => { const b = boxes.get(id)!; return [b.x + b.w / 2, b.y + b.h / 2] as [number, number]; };
  const edges: EdgeArt[] = drawing.edges.map((edge, i) => {
    const a = boxes.get(edge.from)!;
    const z = boxes.get(edge.to)!;
    const pts = edge.pts ?? [];
    const first = pts[0] ?? centre(edge.to);
    const last = pts[pts.length - 1] ?? centre(edge.from);
    const start = anchor(a.x, a.y, a.w, a.h, first[0], first[1]);
    const end = anchor(z.x, z.y, z.w, z.h, last[0], last[1]);
    const all: [number, number][] = [start, ...pts, end];
    const d = delay("relation", i, drawing.edges.length);
    const t = PHASES.relation[2];
    const strokes: Stroke[] = [{ key: "l", path: polyline(all, rand, 0.9), cls: edge.dashed ? "cd-dashed" : undefined, d, t }];
    const unit = (p: [number, number], q: [number, number]) => { const dx = q[0] - p[0]; const dy = q[1] - p[1]; const n = Math.hypot(dx, dy) || 1; return [dx / n, dy / n] as [number, number]; };
    const [ux, uy] = unit(start, all[1]);
    const [vx, vy] = unit(end, all[all.length - 2]);
    if (edge.kind === "fk") {
      strokes.push({ key: "m", path: crowsFoot(start[0], start[1], ux, uy, rand), d: d + t, t: MARK_MS });
      strokes.push({ key: "o", path: oneMark(end[0], end[1], vx, vy, rand), d: d + t, t: MARK_MS });
    } else if (edge.kind === "fk1") {
      strokes.push({ key: "m", path: oneOneMark(start[0], start[1], ux, uy, rand), d: d + t, t: MARK_MS });
      strokes.push({ key: "o", path: oneOneMark(end[0], end[1], vx, vy, rand), d: d + t, t: MARK_MS });
    } else {
      strokes.push({ key: "m", path: arrowhead(end[0], end[1], -vx, -vy, rand), d: d + t, t: MARK_MS });
    }
    const words: Words[] = [];
    if (edge.label) {
      // On the longest segment, just above its middle.
      let best = 0;
      for (let k = 1; k < all.length - 1; k++) if (Math.hypot(all[k + 1][0] - all[k][0], all[k + 1][1] - all[k][1]) > Math.hypot(all[best + 1][0] - all[best][0], all[best + 1][1] - all[best][1])) best = k;
      const mx = (all[best][0] + all[best + 1][0]) / 2;
      const my = (all[best][1] + all[best + 1][1]) / 2;
      const [lx, ly] = edge.labelAt ?? [mx, my - 5];
      words.push({ key: "w", x: lx, y: ly, text: edge.label, cls: "cd-edge-label", anchor: "middle", d: d + t, t: TEXT_MS });
    }
    return { key: `e${i}`, from: edge.from, to: edge.to, strokes, words };
  });

  // IV. Zones: hatching, then seals with the numerals.
  const hatch: Fill[] = (drawing.zones ?? []).map((zone) => ({ key: zone.id, path: `M${zone.x} ${zone.y}h${zone.w}v${zone.h}h${-zone.w}Z`, cls: "cd-hatch", d: HATCH[0], t: HATCH[1] - HATCH[0] }));
  const zoneOutlines: Stroke[] = (drawing.zones ?? []).map((zone, i) => ({ key: `z${i}`, path: rect(zone.x, zone.y, zone.w, zone.h, rand, 1), cls: "cd-zone", d: delay("construction", i, (drawing.zones ?? []).length), t: PHASES.construction[2] }));

  const numeralItems: { strokes: Stroke[]; words: Words[] }[] = [];
  for (const zone of drawing.zones ?? []) {
    numeralItems.push({
      strokes: [{ key: "s", path: circle(zone.x + 15, zone.y + 15, 10, rand, 0.5), cls: "cd-seal", d: 0, t: 0 }],
      words: [
        { key: "l", x: zone.x + 15, y: zone.y + 19.5, text: zone.letter, cls: "cd-seal-letter", anchor: "middle", d: 0, t: 0 },
        { key: "n", x: zone.x + 31, y: zone.y + 19.5, text: zone.label, cls: "cd-zone-label", d: 0, t: 0 },
      ],
    });
  }
  for (const node of drawing.nodes) {
    if (!node.numeral) continue;
    numeralItems.push({ strokes: [], words: [{ key: "n", x: node.x - 4, y: node.y - 5, text: node.numeral, cls: "cd-numeral", anchor: "end", d: 0, t: 0 }] });
  }
  for (const mark of drawing.marks ?? []) {
    if (mark.d) numeralItems.push({ strokes: [{ key: "d", path: mark.d, cls: mark.faint ? "cd-faint" : mark.hatch ? "cd-mark cd-mark-hatch" : "cd-mark", d: 0, t: 0 }], words: [] });
    else if (mark.t) numeralItems.push({ strokes: [], words: [{ key: "t", x: mark.x ?? 0, y: mark.y ?? 0, text: mark.t, cls: "cd-col", anchor: mark.anchor, size: mark.size, d: 0, t: 0 }] });
  }
  numeralItems.forEach((item, i) => {
    const d = delay("numeral", i, numeralItems.length);
    for (const s of item.strokes) { s.d = d; s.t = PHASES.numeral[2]; }
    for (const w of item.words) { w.d = d; w.t = PHASES.numeral[2]; }
  });

  // V. Margin notes, the inset and the plate name.
  const noteCount = drawing.notes.length + (drawing.inset ? 1 : 0) + 1;
  const notes: NoteArt[] = drawing.notes.map((note, i) => ({
    key: `n${i}`,
    for: note.for,
    strokes: [],
    words: [{ key: "w", x: note.x, y: note.y, text: note.text, cls: "cd-note", anchor: note.anchor, rot: note.rot ?? -1.5, size: note.size, d: delay("note", i, noteCount), t: PHASES.note[2] }],
  }));
  if (drawing.inset) {
    const inset = drawing.inset;
    const d = delay("note", drawing.notes.length, noteCount);
    const t = PHASES.note[2];
    const b = boxes.get(inset.for)!;
    const from = anchor(b.x, b.y, b.w, b.h, inset.cx, inset.cy);
    const dx = inset.cx - from[0];
    const dy = inset.cy - from[1];
    const len = Math.hypot(dx, dy);
    const to: [number, number] = [inset.cx - (dx / len) * inset.r, inset.cy - (dy / len) * inset.r];
    const rowTop = inset.cy - ((inset.rows.length - 1) * 14) / 2 + 4;
    notes.push({
      key: "inset",
      for: inset.for,
      strokes: [
        { key: "c", path: circle(inset.cx, inset.cy, inset.r, rand, 0.6), cls: "cd-inset", d, t },
        { key: "l", path: line(from[0], from[1], to[0], to[1], rand, 0.5), cls: "cd-inset", d, t },
        { key: "h", path: line(inset.cx + inset.r * 0.71, inset.cy + inset.r * 0.71, inset.cx + inset.r * 0.71 + 14, inset.cy + inset.r * 0.71 + 14, rand, 0.3), d, t },
      ],
      words: [
        ...inset.rows.map((text, k) => ({ key: `r${k}`, x: inset.cx, y: rowTop + k * 14, text, cls: "cd-col cd-inset-row", anchor: "middle" as const, d, t })),
        ...inset.title.split("\n").map((text, k) => ({ key: `t${k}`, x: inset.cx - inset.r - 10, y: inset.cy + k * 16, text, cls: "cd-note", anchor: "end" as const, rot: -1.5, d, t })),
        { key: "g", x: inset.cx - inset.r - 10, y: inset.cy + inset.title.split("\n").length * 16 + 4, text: inset.label, cls: "cd-note cd-note-latin", anchor: "end", rot: -1.5, d, t },
      ],
    });
  }
  const [px, py] = drawing.plateAt ?? [VIEW_W - 6, VIEW_H - 4];
  notes.push({ key: "plate", strokes: [], words: [{ key: "w", x: px, y: py, text: drawing.plate, cls: "cd-plate", anchor: drawing.plateAt ? "start" : "end", d: delay("note", noteCount - 1, noteCount), t: PHASES.note[2] }] });

  return { constructionArt, zoneOutlines, hatch, nodes, edges, numeralItems, notes, boxes };
}

/** Dashed strokes cannot also draw by dash offset; they fade in instead (no pathLength). */
const drawable = (cls?: string) => !/cd-(dashed|zone|inset)/.test(cls ?? "");

function Strokes({ items }: { items: Stroke[] }) {
  return <>{items.map((s) => <path key={s.key} d={s.path} className={`cd-ink ${s.cls ?? ""}`} pathLength={drawable(s.cls) ? 1 : undefined} style={vars(s)} />)}</>;
}

/** Playfair's italic underscore sits apart from its neighbours; in table names it is set in Inter instead. */
function spell(text: string, cls: string) {
  if (!cls.includes("cd-label") || !text.includes("_")) return text;
  return text.split("_").map((part, i) => (i ? [<tspan key={i} className="cd-us">_</tspan>, part] : part));
}

function Text({ items }: { items: Words[] }) {
  return (
    <>
      {items.map((w) => (
        <text key={w.key} x={w.x} y={w.y} className={`cd-text ${w.cls}`} textAnchor={w.anchor} style={{ ...vars(w), ...(w.size ? { fontSize: w.size } : null) }} transform={w.rot ? `rotate(${w.rot} ${w.x} ${w.y})` : undefined}>{spell(w.text, w.cls)}</text>
      ))}
    </>
  );
}

/** Names of the nodes a node is linked to, in drawing order. */
export function neighbours(drawing: Drawing, id: string) {
  const ids = new Set<string>();
  for (const edge of drawing.edges) {
    if (edge.from === id) ids.add(edge.to);
    if (edge.to === id) ids.add(edge.from);
  }
  return drawing.nodes.filter((node) => ids.has(node.id)).map(nameOf);
}

/** A node's name, with the columns drawn in it: "members (member_id; preferred_channel; do_not_contact)". */
const nameWithCols = (node: Node) => `${nameOf(node)}${node.cols?.length ? ` (${node.cols.join("; ")})` : ""}`;

/**
 * The caption for a selected node: "name (columns) — what it holds. Links to: …" (schemas) or "Leads to: …" (flows).
 * The columns are repeated here so they can be read at any size, whatever the drawing's scale.
 */
export function captionFor(drawing: Drawing, id: string) {
  const node = drawing.nodes.find((n) => n.id === id);
  if (!node) return "";
  if (drawing.kind === "schema") {
    const links = neighbours(drawing, id);
    return `${nameWithCols(node)} — ${node.caption}${links.length ? ` Links to: ${links.join(", ")}.` : ""}`;
  }
  const next = drawing.edges.filter((e) => e.from === id).map((e) => drawing.nodes.find((n) => n.id === e.to)).filter(Boolean).map((n) => nameOf(n!));
  return `${nameWithCols(node)} — ${node.caption}${next.length ? ` Leads to: ${next.join(", ")}.` : ""}`;
}

/**
 * A Leonardo-style drawing of a schema or a flow. The SVG is decorative (aria-hidden); a row of HTML
 * buttons laid over it, positioned from the same data, makes every table or stage selectable.
 * It inks itself once `start` is true (and again when `run` changes): until then it waits, blank, with its
 * animations paused at their first frame ([data-wait]). With reduced motion, or after any click, it shows its
 * finished state ([data-done]). Selecting a node marks it and its relations in red chalk
 * and dims the rest.
 */
export default function CodexDrawing({ drawing, run, start, reduced, selected, onSelect, captionId }: {
  drawing: Drawing;
  run: number;
  /** False while the drawing is out of view; the run starts when it turns true. */
  start: boolean;
  reduced: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
  captionId: string;
}) {
  const art = useMemo(() => build(drawing), [drawing]);
  const [doneRun, setDoneRun] = useState(-1);
  const done = reduced || doneRun === run;

  useEffect(() => {
    if (reduced || !start) return;
    const timer = window.setTimeout(() => setDoneRun(run), MAX_DRAW_MS);
    return () => window.clearTimeout(timer);
  }, [run, reduced, start]);
  const waiting = !done && !start;

  const related = useMemo(() => {
    if (!selected) return null;
    const nodes = new Set([selected]);
    const edges = new Set<string>();
    art.edges.forEach((edge) => {
      if (edge.from === selected || edge.to === selected) { edges.add(edge.key); nodes.add(edge.from); nodes.add(edge.to); }
    });
    return { nodes, edges };
  }, [art, selected]);

  const nodeState = (id: string) => (!related ? "" : id === selected ? "is-selected" : related.nodes.has(id) ? "is-related" : "is-dim");
  const edgeState = (key: string) => (!related ? "" : related.edges.has(key) ? "is-related" : "is-dim");
  const noteState = (target?: string) => (!related ? "" : target && related.nodes.has(target) ? "is-related" : "is-dim");

  return (
    <div className="codex-drawing" data-kind={drawing.kind} data-done={done || undefined} data-wait={waiting || undefined} data-selected={selected ? "" : undefined} onPointerDown={() => setDoneRun(run)} onKeyDown={() => setDoneRun(run)}>
      <svg className="codex-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true" focusable="false" key={run}>
        <defs>
          <pattern id={`${drawing.id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V6" /></pattern>
        </defs>
        <g className="cd-construction"><Strokes items={art.constructionArt} /></g>
        {art.hatch.map((h) => <path key={h.key} d={h.path} className={h.cls} fill={`url(#${drawing.id}-hatch)`} style={vars(h)} />)}
        <g className="cd-zones"><Strokes items={art.zoneOutlines} /></g>
        {art.edges.map((edge) => (
          <g key={edge.key} className={`cd-edge ${edgeState(edge.key)}`}><Strokes items={edge.strokes} /><Text items={edge.words} /></g>
        ))}
        {art.nodes.map((node) => (
          <g key={node.id} className={`cd-node ${nodeState(node.id)}`}>
            {node.fills.map((fill) => <path key={fill.key} d={fill.path} className={`${fill.cls} cd-fade`} style={vars(fill)} />)}
            <Strokes items={node.strokes} />
            <Text items={node.words} />
          </g>
        ))}
        {art.numeralItems.map((item, i) => (
          <g key={i} className={`cd-numerals ${related ? "is-dim" : ""}`}>
            {item.strokes.map((s) => s.cls?.includes("cd-mark-hatch")
              ? <g key={s.key}><path d={s.path} className="cd-hatch-mark cd-fade" fill={`url(#${drawing.id}-hatch)`} style={vars(s)} /><path d={s.path} className={`cd-ink ${s.cls}`} pathLength={1} style={vars(s)} /></g>
              : <path key={s.key} d={s.path} className={`cd-ink ${s.cls ?? ""}`} pathLength={1} style={vars(s)} />)}
            <Text items={item.words} />
          </g>
        ))}
        {art.notes.map((note) => (
          <g key={note.key} className={`cd-notes ${noteState(note.for)}`}><Strokes items={note.strokes} /><Text items={note.words} /></g>
        ))}
      </svg>
      <div className="codex-hits">
        {drawing.nodes.map((node) => {
          const b = art.boxes.get(node.id)!;
          return (
            <button
              type="button"
              key={node.id}
              className="codex-hit"
              data-node={node.id}
              aria-pressed={selected === node.id}
              aria-describedby={captionId}
              style={{ left: pct(b.x, VIEW_W), top: pct(b.y, VIEW_H), width: pct(b.w, VIEW_W), height: pct(b.h, VIEW_H) }}
              onClick={() => onSelect(selected === node.id ? null : node.id)}
            >
              <span className="visually-hidden">{nameOf(node)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** "Read as text": the same drawing as lists. Tables with their columns and relations, or the flow's steps in order. */
export function DrawingText({ drawing }: { drawing: Drawing }) {
  const byId = new Map(drawing.nodes.map((node) => [node.id, node]));
  if (drawing.kind === "schema") {
    return (
      <div className="drawing-text">
        <h3>Tables</h3>
        <ul>{drawing.nodes.map((node) => <li key={node.id}><b>{nameOf(node)}</b>{node.cols ? ` (${node.cols.join("; ")})` : ""}: {node.caption}</li>)}</ul>
        <h3>Relations</h3>
        <ul>{drawing.edges.map((edge, i) => <li key={i}>{nameOf(byId.get(edge.from)!)} → {nameOf(byId.get(edge.to)!)}{edge.kind === "fk1" ? " (one-to-one)" : ""}{edge.label ? ` (${edge.label})` : ""}</li>)}</ul>
        {drawing.notes.length > 0 && <><h3>Notes</h3><ul>{drawing.notes.map((note) => <li key={note.text}>{note.text}</li>)}{drawing.inset && <li>{drawing.inset.title}: {drawing.inset.rows.join(", ")}</li>}</ul></>}
      </div>
    );
  }
  const order = (drawing.steps ?? drawing.nodes.map((node) => node.id)).map((id) => byId.get(id)!).filter(Boolean);
  return (
    <div className="drawing-text">
      <ol>{order.map((node) => <li key={node.id}><b>{nameOf(node)}</b>{node.cols ? ` (${node.cols.join("; ")})` : ""}: {node.caption}</li>)}</ol>
      {drawing.notes.length > 0 && <><h3>Notes</h3><ul>{drawing.notes.map((note) => <li key={note.text}>{note.text}</li>)}</ul></>}
    </div>
  );
}
