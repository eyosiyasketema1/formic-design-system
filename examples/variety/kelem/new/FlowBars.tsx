"use client";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
/* ─────────────────────────────────────────────────────────
 * FLOW BARS: what came in and what went out, day by day
 * One thin bar a day: up from the middle for in, down for out.
 * The span the card is about is drawn in colour, the rest is
 * grey. Point at a day, or use the arrow keys, to read it.
 * ───────────────────────────────────────────────────────── */
export type FlowDay = { label: string; in: number; out: number };
const DEFAULT_DAYS: FlowDay[] = Array.from({ length: 42 }, (_, i) => ({ label: `Day ${i + 1}`, in: 20 + ((i * 37) % 23), out: 6 + ((i * 53) % 29) }));

export default function FlowBars({ days = DEFAULT_DAYS, from, ticks = [], names = ["In", "Out"], format = compact, height = 200, animate = FORMIC_CONFIG.motion, className = "" }: {
  days?: FlowDay[];
  /** the first day of the span in colour; it runs to the end. The last seven days by default */
  from?: number;
  /** labels under the bars, each at its day */
  ticks?: { index: number; label: string }[];
  names?: [string, string];
  format?: (n: number) => string;
  height?: number;
  animate?: boolean;
  className?: string;
}) {
  const { settled, drawing } = useEntrance(animate);
  const start = from ?? days.length - 7;
  const [at, setAt] = useState<number | null>(null);
  const shown = at ?? days.length - 1;
  const day = days[shown];
  const top = Math.max(1, ...days.map((d) => d.in)), low = Math.max(1, ...days.map((d) => d.out));
  const up = (top / (top + low)) * 100;
  const read = (d: FlowDay) => `${d.label}: ${names[0]} ${format(d.in)}, ${names[1]} ${format(d.out)}`;
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(days.length - 1, Math.floor(((e.clientX - box.left) / box.width) * days.length))));
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[e.key];
    if (e.key !== "Home" && e.key !== "End" && !step) return;
    e.preventDefault();
    setAt(e.key === "Home" ? 0 : e.key === "End" ? days.length - 1 : Math.max(0, Math.min(days.length - 1, shown + (step ?? 0))));
  };
  const place = ((shown + 0.5) / days.length) * 100;
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col ${className}`}>
      <div
        role="slider" tabIndex={0}
        aria-label={`${names[0]} and ${names[1].toLowerCase()} by day`}
        aria-valuemin={1} aria-valuemax={days.length} aria-valuenow={shown + 1} aria-valuetext={read(day)}
        onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}
        className="relative w-full flex-1 touch-pan-y rounded-sm pt-9"
        style={{ minHeight: height }}
      >
        {/* the day being read, on a pill that follows it */}
        <span aria-hidden className="pointer-events-none absolute top-0 z-10 flex h-7 items-center gap-2 rounded-full bg-ink px-3 text-caption leading-none font-medium whitespace-nowrap text-canvas tabular-nums" style={{ left: `${place}%`, transform: `translateX(-${place}%)` }}>
          {day.label}<span>+{format(day.in)}</span><span>−{format(day.out)}</span>
        </span>
        <span aria-hidden className="pointer-events-none absolute top-7 bottom-0 border-l border-dashed border-ink-3" style={{ left: `${place}%` }} />
        <div aria-hidden className="flex h-full w-full" style={{ minHeight: height - 36 }}>
          {days.map((d, i) => {
            const on = i >= start, here = i === at;
            const grow = { transform: settled ? "scaleY(1)" : "scaleY(0)", transition: drawing ? `transform 700ms var(--ease-out-quint) ${i * 9}ms` : undefined };
            return (
              <span key={i} className="flex h-full min-w-0 flex-1 flex-col items-center gap-0.5">
                <span className="flex w-full items-end justify-center" style={{ height: `${up}%` }}>
                  <span className={`w-1/2 max-w-2 min-w-0.5 rounded-full ${on ? "mark-lead" : here ? "bg-ink-3" : "bg-chart-track"}`} style={{ height: `${(d.in / top) * 100}%`, transformOrigin: "bottom", ...grow }} />
                </span>
                <span className="flex w-full items-start justify-center" style={{ height: `${100 - up}%` }}>
                  <span className={`w-1/2 max-w-2 min-w-0.5 rounded-full ${on ? "bg-ink" : here ? "bg-ink-3" : "bg-chart-track"}`} style={{ height: `${(d.out / low) * 100}%`, transformOrigin: "top", ...grow }} />
                </span>
              </span>
            );
          })}
        </div>
      </div>
      {ticks.length > 0 && (
        <div aria-hidden className="relative mt-2 h-5">
          {ticks.map((t) => <span key={t.index} className="absolute text-caption whitespace-nowrap text-ink-3 tabular-nums" style={{ left: `${(t.index / days.length) * 100}%` }}>{t.label}</span>)}
        </div>
      )}
    </div>
  );
}
