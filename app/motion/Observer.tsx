"use client";

import { useEffect } from "react";
import { motionOn, watch } from "./watch";

/**
 * Drives the motion that CSS alone cannot:
 * - sets data-in="true" on [data-reveal] and [data-beat] elements as they enter the viewport
 *   (the fallback for browsers without scroll-driven animations, and the trigger for time-based beats);
 * - moves each [data-steps] diagram to the last step whose [data-step-trigger] item has crossed the step line.
 * Without JavaScript, or with reduced motion, it does nothing and everything stays visible.
 */
export default function Observer() {
  useEffect(() => {
    if (!motionOn()) return;
    const stops: (() => void)[] = [];

    for (const el of document.querySelectorAll("[data-reveal], [data-beat]")) {
      const stop = watch(
        el,
        (entry) => {
          if (!entry.isIntersecting) return;
          el.setAttribute("data-in", "true");
          stop();
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      stops.push(stop);
    }

    // A step becomes current once its list item's top crosses this line: mid-screen, or below the pinned picture on
    // narrow screens. While a diagram is on screen (shared IntersectionObserver), a rAF-throttled scroll check compares
    // positions, so even a fast fling that jumps past several items lands on the right step.
    const line = window.matchMedia("(max-width: 899px)").matches ? 0.685 : 0.5;
    for (const container of document.querySelectorAll<HTMLElement>("[data-steps]")) {
      const parts = container.querySelectorAll<HTMLElement | SVGElement>("[data-n]");
      const triggers = [...container.querySelectorAll<HTMLElement>("[data-step-trigger]")];
      const setStep = (step: number) => {
        if (container.dataset.step === String(step)) return;
        container.dataset.step = String(step);
        for (const part of parts) {
          const n = Number(part.dataset.n);
          part.toggleAttribute("data-lit", n <= step);
          part.toggleAttribute("data-now", n === step);
        }
      };
      let frame = 0;
      const update = () => {
        frame = 0;
        const y = window.innerHeight * line;
        let step = 0;
        for (const trigger of triggers) if (trigger.getBoundingClientRect().top <= y) step = Number(trigger.dataset.stepTrigger);
        setStep(step);
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      setStep(0);
      const stop = watch(container, (entry) => {
        if (entry.isIntersecting) window.addEventListener("scroll", onScroll, { passive: true });
        else window.removeEventListener("scroll", onScroll);
        update();
      });
      stops.push(() => {
        stop();
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", onScroll);
      });
    }

    return () => stops.forEach((stop) => stop());
  }, []);

  return null;
}
