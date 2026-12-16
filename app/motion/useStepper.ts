"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Matches --beat in globals.css: the chapter's enter animation is done by then. */
export const CHAPTER_SETTLED_MS = 520;
/** One step per interval. Must stay at or above --dur-ink (600ms) so each drawing finishes before the next starts. */
export const STEP_INTERVAL_MS = 1100;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Drives a step-by-step diagram.
 *
 * - Starts once the chapter has settled (CHAPTER_SETTLED_MS) and the diagram is at least half in view,
 *   then lights one step every STEP_INTERVAL_MS and stops on the last one.
 * - Any click, focus or hover on the diagram pauses auto-play for good; a hidden tab pauses it until
 *   the tab is visible again.
 * - With prefers-reduced-motion it never auto-plays: every step is lit and the drawing is finished.
 * - `announce` turns true after the first user action, so the live region stays quiet during auto-play.
 */
export function useStepper(count: number) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [started, setStarted] = useState(false);
  const [announce, setAnnounce] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stopped = useRef(false);

  const stop = useCallback(() => { stopped.current = true; }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia(REDUCED_QUERY).matches) {
      // Reduced motion: final state at once, no timers.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync with the media query
      setReduced(true);
      setStarted(true);
      setCurrent(count - 1);
      return;
    }

    let settled = false;
    let inView = !("IntersectionObserver" in window);
    let timer = 0;
    let step = 0;

    const tick = () => {
      timer = 0;
      if (stopped.current) return;
      if (document.hidden) return; // resumed by onVisibility
      if (step >= count - 1) return;
      step += 1;
      setCurrent(step);
      timer = window.setTimeout(tick, STEP_INTERVAL_MS);
    };
    const maybeStart = () => {
      if (!settled || !inView || stopped.current) return;
      setStarted(true);
      if (!timer) timer = window.setTimeout(tick, STEP_INTERVAL_MS);
    };
    const settle = window.setTimeout(() => { settled = true; maybeStart(); }, CHAPTER_SETTLED_MS);

    let observer: IntersectionObserver | undefined;
    if (!inView) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= 0.5) { inView = true; observer?.disconnect(); maybeStart(); }
      }, { threshold: [0, 0.5, 1] });
      observer.observe(root);
    }

    const onVisibility = () => { if (!document.hidden && settled && inView && !timer && !stopped.current) timer = window.setTimeout(tick, STEP_INTERVAL_MS); };
    document.addEventListener("visibilitychange", onVisibility);

    const pause = () => { stopped.current = true; setStarted(true); window.clearTimeout(timer); timer = 0; };
    root.addEventListener("pointerdown", pause);
    root.addEventListener("pointerenter", pause);
    root.addEventListener("focusin", pause);

    return () => {
      window.clearTimeout(settle);
      window.clearTimeout(timer);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("pointerdown", pause);
      root.removeEventListener("pointerenter", pause);
      root.removeEventListener("focusin", pause);
    };
  }, [count]);

  /** User-driven change: pauses auto-play and turns on announcements. */
  const go = useCallback((index: number) => {
    stop();
    setStarted(true);
    setAnnounce(true);
    setCurrent(Math.max(0, Math.min(count - 1, index)));
  }, [count, stop]);

  return { rootRef, current, started, announce, reduced, go };
}
