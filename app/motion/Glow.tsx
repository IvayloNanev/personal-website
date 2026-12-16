"use client";

import { useEffect } from "react";

/** Moves a soft light under the pointer on [data-glow] tiles (via --mx / --my). Only for devices that can hover. */
export default function Glow() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      const tile = (event.target as Element | null)?.closest?.<HTMLElement>("[data-glow]");
      if (!tile) return;
      const box = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", `${event.clientX - box.left}px`);
      tile.style.setProperty("--my", `${event.clientY - box.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}
