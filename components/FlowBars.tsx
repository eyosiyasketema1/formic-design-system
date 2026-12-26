"use client";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { useScrub } from "./hooks";
/* ─────────────────────────────────────────────────────────
 * FLOW BARS: what came in and what went out, day by day
 * One thin bar a day: up from the middle for in, down for out.
 * The span the card is about is drawn in colour, the rest is
 * grey. Point at a day, or use the arrow keys, to read it.
 * ───────────────────────────────────────────────────────── */
export type FlowDay = { label: string; in: number; out: number };
/* six weeks of a studio's account, in birr */
const DEFAULT_DAYS: FlowDay[] = Array.from({ length: 42 }, (_, i) => ({
  label: new Date(Date.UTC(2026, 10, 9 + i)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
  in: 20000 + ((i * 37) % 23) * 1000,
  out: 6000 + ((i * 53) % 29) * 1000,
}));

export default function FlowBars({ days = DEFAULT_DAYS, from, ticks = [], names = ["In", "Out"], label, format = compact, height = 200, animate = FORMIC_CONFIG.motion, className = "" }: {
  days?: FlowDay[];
  /** the first day of the span in colour; it runs to the end. The last seven days by default */
  from?: number;
  /** labels under the bars, each at its day */
  ticks?: { index: number; label: string }[];
  names?: [string, string];
  /** what a screen reader calls the chart; built from the names when left out */
  label?: string;
  format?: (n: number) => string;
  height?: number;
  animate?: boolean;
  className?: string;
}) {
  const { settled, drawing } = useEntrance(animate);
  const start = from ?? days.length - 7;
  const read = (d: FlowDay) => `${d.label}: ${names[0]} ${format(d.in)}, ${names[1]} ${format(d.out)}`;
  const { at, shown, place, props } = useScrub(days.length, days.length - 1, label ?? `${names[0]} and ${names[1].toLowerCase()} by day`, (i) => read(days[i]));
  if (!days.length) return null;
  const day = days[shown];
  const top = Math.max(1, ...days.map((d) => d.in)), low = Math.max(1, ...days.map((d) => d.out));
  const up = (top / (top + low)) * 100;
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col ${className}`}>
      <div
        {...props}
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
