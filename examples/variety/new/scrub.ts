"use client";
import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
/* Reading a long chart one column at a time: point at it, or use the arrow
 * keys. `shown` falls back to `rest` when nobody is pointing. Spread `props`
 * on the plot; it is one tab stop whatever the number of columns. */
export function useScrub(count: number, rest: number, label: string, read: (i: number) => string, jump = 7) {
  const [at, setAt] = useState<number | null>(null);
  const clamp = (n: number) => Math.max(0, Math.min(count - 1, n));
  const shown = clamp(at ?? rest);
  const point = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(clamp(Math.floor(((e.clientX - box.left) / box.width) * count)));
  };
  return {
    at, shown, place: ((shown + 0.5) / count) * 100,
    props: {
      role: "slider", tabIndex: 0,
      "aria-label": label, "aria-valuemin": 1, "aria-valuemax": count, "aria-valuenow": shown + 1, "aria-valuetext": read(shown),
      onPointerMove: point, onPointerDown: point, onPointerLeave: () => setAt(null), onBlur: (_: FocusEvent) => setAt(null),
      onKeyDown: (e: KeyboardEvent) => {
        const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -jump, PageDown: jump }[e.key];
        if (e.key !== "Home" && e.key !== "End" && !step) return;
        e.preventDefault();
        setAt(e.key === "Home" ? 0 : e.key === "End" ? count - 1 : clamp(shown + (step ?? 0)));
      },
    } as const,
  };
}
