"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the visitor asked the operating system for reduced motion. False during static rendering. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

type TransitionState = {
  /** Chapter that is showing (changes at once on every request). */
  active: number;
  /** Key of the active chapter's layer; 0 means the first chapter as loaded with the page. */
  activeKey: number;
  /** Previous chapter, kept on screen only while it plays its exit. */
  leaving: { index: number; key: number } | null;
};

/**
 * Chapter switching for the projector. `active` updates immediately, so the
 * live region and reel buttons never wait for an animation. The previous chapter
 * stays mounted as `leaving` for `exitMs`, then is dropped. A new request during
 * an exit replaces the old leaving layer with the current one; input is never blocked.
 * Must match --dur-exit in app/globals.css.
 */
export function useReelTransition(exitMs = 220) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<TransitionState>({ active: 0, activeKey: 0, leaving: null });
  const timer = useRef<number | undefined>(undefined);

  /** `instant`: no exit for the previous chapter (a link opened with the page). */
  const go = useCallback((index: number, instant = false) => {
    window.clearTimeout(timer.current);
    setState((current) => {
      if (index === current.active) return current;
      return {
        active: index,
        activeKey: current.activeKey + 1,
        leaving: reduced || instant ? null : { index: current.active, key: current.activeKey },
      };
    });
    if (!reduced && !instant) timer.current = window.setTimeout(() => setState((current) => ({ ...current, leaving: null })), exitMs);
  }, [exitMs, reduced]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { ...state, go, reduced };
}

/**
 * Pauses the always-on film loops when nobody can see them: sets
 * html[data-paused] while the tab is hidden and [data-offscreen] on `target`
 * while it is scrolled out of view.
 */
export function useDocumentPause(target: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = document.documentElement;
    const onVisibility = () => {
      if (document.hidden) root.dataset.paused = "true";
      else delete root.dataset.paused;
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    const element = target.current;
    let observer: IntersectionObserver | undefined;
    if (element && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) delete element.dataset.offscreen;
        else element.dataset.offscreen = "true";
      });
      observer.observe(element);
    }
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [target]);
}
