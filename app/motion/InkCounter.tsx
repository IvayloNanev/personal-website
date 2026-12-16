"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CHAPTER_SETTLED_MS } from "./useStepper";

const DURATION = 1200;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const format = (n: number) => n.toLocaleString("en-US");
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

// useLayoutEffect warns during static rendering; the counter only needs it in the browser.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A ledger numeral that counts up once, as if inked: it starts after the chapter has settled and the
 * numeral is at least half in view, runs for 1200ms on an ease-out-expo curve, and its ink bleed
 * (text-shadow blur) and quill underline are CSS keyed to [data-phase].
 * The moving digits are hidden from assistive technology; screen readers get the final value as text.
 * An invisible copy of the final value shares the digits' grid cell, so the box never changes width.
 * With reduced motion, or without JavaScript, the final value simply shows.
 */
export default function InkCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"idle" | "wait" | "run">("idle");

  useBrowserLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia(REDUCED_QUERY).matches) return;
    el.textContent = format(0);
    setPhase("wait");
    let frame = 0;
    let settled = false;
    let inView = !("IntersectionObserver" in window);
    let begun = false;
    const begin = () => {
      if (begun || !settled || !inView) return;
      begun = true;
      setPhase("run");
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        el.textContent = format(Math.round(value * easeOutExpo(t)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const settle = window.setTimeout(() => { settled = true; begin(); }, CHAPTER_SETTLED_MS);
    let observer: IntersectionObserver | undefined;
    if (!inView) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= 0.5) { inView = true; observer?.disconnect(); begin(); }
      }, { threshold: [0, 0.5, 1] });
      observer.observe(el);
    }
    return () => {
      window.clearTimeout(settle);
      observer?.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = format(value);
    };
  }, [value]);

  return (
    <span className="ink-counter" data-phase={phase}>
      <span aria-hidden="true" className="ink-counter-face">
        <span className="ink-counter-digits">
          <span className="ink-counter-ghost">{format(value)}</span>
          <span ref={ref} className="ink-counter-live">{format(value)}</span>
        </span>
        {suffix}
      </span>
      <span className="visually-hidden">{`${format(value)}${suffix}`}</span>
    </span>
  );
}
