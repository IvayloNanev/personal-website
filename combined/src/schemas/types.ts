// Types for the codex drawings. Every drawing is 800 × 470 units (VIEW_W × VIEW_H).

export const VIEW_W = 800;
export const VIEW_H = 470;

/**
 * A cartouche (table or stage). `cols` are drawn under a rule in Inter; `label` may hold "\n".
 * `h` defaults to the height the label and columns need. `shape` changes the outline only.
 */
export type Node = {
  id: string;
  label: string;
  /** Name for its button, captions and "Read as text", where two nodes share a drawn label. Defaults to the label. */
  name?: string;
  x: number;
  y: number;
  w: number;
  h?: number;
  cols?: string[];
  group?: string;
  numeral?: string;
  shape?: "box" | "plate" | "wheel" | "sieve" | "bin" | "none";
  caption: string;
};

/**
 * "fk" edges run from the many side (the table holding the key) to the one side: a crow's foot at `from`, a bar at `to`.
 * "fk1" is a one-to-one key (unique, or the primary key, on the `from` side): two bars at each end, no crow's foot.
 * "flow" edges end in an arrowhead.
 */
export type Edge = {
  from: string;
  to: string;
  kind: "fk" | "fk1" | "flow";
  label?: string;
  /** Where the label goes, when the middle of the longest segment is taken. */
  labelAt?: [number, number];
  /** Waypoints between the two boxes. */
  pts?: [number, number][];
  dashed?: boolean;
};

export type Note = { x: number; y: number; text: string; for?: string; rot?: number; anchor?: "start" | "middle" | "end"; size?: number };

/** Hatched group zone with a lettered seal (Pulse Studio's four products). */
export type Zone = { id: string; letter: string; label: string; x: number; y: number; w: number; h: number };

/** Dashed magnifier: a detail of one node, drawn as a circle with rows of text inside. */
/** `title` may hold "\n". */
export type Inset = { for: string; cx: number; cy: number; r: number; title: string; rows: string[]; label: string };

/** Free marks drawn with the stage numerals: a path (`d`) or a line of Inter text (`t`). */
export type Mark = { d?: string; t?: string; x?: number; y?: number; size?: number; faint?: boolean; hatch?: boolean; anchor?: "start" | "middle" | "end" };

export type Drawing = {
  id: string;
  /** Plate name in the corner, e.g. "tav. I · the tables"; `plateAt` moves it from the bottom-right corner. */
  plate: string;
  plateAt?: [number, number];
  kind: "schema" | "flow" | "sketch";
  /** Extra construction lines [x1, y1, x2, y2], besides the ones drawn for every box. */
  construction: [number, number, number, number][];
  nodes: Node[];
  edges: Edge[];
  notes: Note[];
  zones?: Zone[];
  inset?: Inset;
  marks?: Mark[];
  /** Ordered steps for "Read as text" (flows). Defaults to node order. */
  steps?: string[];
};

/** Shared layout constants for cartouches. */
export const LABEL_H = 25;
export const ROW_H = 14;

export function nodeHeight(node: Node) {
  if (node.h) return node.h;
  if (node.shape === "bin") return 40;
  const lines = node.label.split("\n").length;
  const head = LABEL_H + (lines - 1) * 17;
  return node.cols?.length ? head + 10 + node.cols.length * ROW_H : head + 4;
}
