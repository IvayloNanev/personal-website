"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Slug } from "../content";
import { ZOOM_IN_MS, ZOOM_OUT_MS } from "./timing";

export type FocusPhase = "focusing" | "open" | "closing";
export type Rect = { left: number; top: number; width: number; height: number };

export type ProjectFocus = {
  project: Slug | null;
  phase: FocusPhase;
  /** The Work plate's box when the project was opened from it (null after a deep link or Prev / Next). */
  rect: Rect | null;
  /** How the project was reached, so the view can put focus in the right place. */
  via: "plate" | "link" | "cycle";
  /** Direction of the last Prev / Next cut. */
  dir: "prev" | "next";
  /** What made the last cut: the strip's Prev / Next, the frame's "Next project" button, or the arrow keys. */
  from: "strip" | "frame" | "keys";
  open: (slug: Slug, from?: Element | null) => void;
  cycle: (slug: Slug, dir: "prev" | "next", from: "strip" | "frame" | "keys") => void;
  close: () => void;
  /** Leave the project at once, with no zoom (reel change, hash change). */
  reset: (slug?: Slug | null) => void;
};

/**
 * Which project is open on the Work reel, and the zoom between a plate and its page:
 * focusing (plate grows into the page, ZOOM_IN_MS) → open → closing (page shrinks back, ZOOM_OUT_MS) → closed.
 * With reduced motion the phases are skipped: open and close are immediate.
 */
export function useProjectFocus(reduced: boolean): ProjectFocus {
  const [state, setState] = useState<{ project: Slug | null; phase: FocusPhase; rect: Rect | null; via: ProjectFocus["via"]; dir: ProjectFocus["dir"]; from: ProjectFocus["from"] }>({ project: null, phase: "open", rect: null, via: "link", dir: "next", from: "strip" });
  const timer = useRef<number | undefined>(undefined);

  const open = useCallback((slug: Slug, from?: Element | null) => {
    window.clearTimeout(timer.current);
    const box = from?.getBoundingClientRect();
    const rect = box ? { left: box.left, top: box.top, width: box.width, height: box.height } : null;
    if (reduced || !rect) {
      setState({ project: slug, phase: "open", rect, via: rect ? "plate" : "link", dir: "next", from: "strip" });
      return;
    }
    setState({ project: slug, phase: "focusing", rect, via: "plate", dir: "next", from: "strip" });
    timer.current = window.setTimeout(() => setState((s) => ({ ...s, phase: "open" })), ZOOM_IN_MS);
  }, [reduced]);

  const cycle = useCallback((slug: Slug, dir: "prev" | "next", from: ProjectFocus["from"]) => {
    window.clearTimeout(timer.current);
    setState({ project: slug, phase: "open", rect: null, via: "cycle", dir, from });
  }, []);

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    setState((s) => {
      if (!s.project) return s;
      if (reduced || !s.rect) return { ...s, project: null, phase: "open" };
      return { ...s, phase: "closing" };
    });
    if (!reduced) timer.current = window.setTimeout(() => setState((s) => (s.phase === "closing" ? { ...s, project: null, phase: "open" } : s)), ZOOM_OUT_MS);
  }, [reduced]);

  const reset = useCallback((slug: Slug | null = null) => {
    window.clearTimeout(timer.current);
    setState({ project: slug, phase: "open", rect: null, via: "link", dir: "next", from: "strip" });
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { ...state, open, cycle, close, reset };
}
