"use client";

import { useEffect, useRef } from "react";
import { motionOn, watch } from "./watch";

const DURATION = 1400;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const format = (n: number) => n.toLocaleString("en-US");

/**
 * A number that counts up once when half of it is visible. The final value is in the server-rendered HTML,
 * so without JavaScript, with reduced motion, or when it is already on screen at load, it simply shows the result.
 * The moving digits are hidden from assistive technology; screen readers get the final value as text.
 * An invisible copy of the final value shares the digits' grid cell, so the box never changes width while counting.
 */
export default function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;

    let frame = 0;
    el.textContent = format(0);
    const stop = watch(
      el,
      (entry) => {
        if (!entry.isIntersecting) return;
        stop();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          el.textContent = format(Math.round(value * easeOutExpo(t)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    return () => {
      stop();
      cancelAnimationFrame(frame);
      el.textContent = format(value);
    };
  }, [value]);

  return (
    <span className="counter" data-value={`${value}${suffix}`}>
      <span aria-hidden="true">
        <span className="counter-digits">
          <span className="counter-ghost">{format(value)}</span>
          <span ref={ref} className="counter-live">
            {format(value)}
          </span>
        </span>
        {suffix}
      </span>
      <span className="sr-only">{`${format(value)}${suffix}`}</span>
    </span>
  );
}
