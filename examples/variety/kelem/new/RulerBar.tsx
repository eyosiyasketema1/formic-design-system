"use client";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
/* ─────────────────────────────────────────────────────────
 * RULER BAR: how far along a target is, read off a scale
 * Filled is what is there, the pattern is what is on its way,
 * and a tag hangs from the end of the fill.
 * ───────────────────────────────────────────────────────── */
export default function RulerBar({ value = 93, coming = 18, max = 150, tag, label = "Progress", format = compact, steps = 3, animate = FORMIC_CONFIG.motion, className = "" }: {
  value?: number;
  /** already planned, drawn in the app's pattern after the fill */
  coming?: number;
  max?: number;
  /** what hangs from the end of the fill; the percent by default */
  tag?: string;
  label?: string;
  format?: (n: number) => string;
  /** how many parts the scale is cut in */
  steps?: number;
  animate?: boolean;
  className?: string;
}) {
  const { settled, drawing } = useEntrance(animate);
  const share = (n: number) => Math.max(0, Math.min(100, (n / max) * 100));
  const here = share(value), next = share(value + coming);
  const move = (what: string) => (drawing ? `${what} 900ms var(--ease-out-quint)` : undefined);
  const ticks = steps * 5;
  return (
    <div className={`w-full ${className}`}>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${format(value)} of ${format(max)}, ${format(coming)} on its way`} className="relative h-9 w-full overflow-hidden rounded-full bg-inset">
        {coming > 0 && <span className="fill-stripes absolute inset-y-0 left-0 rounded-full" style={{ width: `${settled ? next : 0}%`, transition: move("width") }} />}
        <span className="mark-lead absolute inset-y-0 left-0 rounded-full" style={{ width: `${settled ? here : 0}%`, transition: move("width") }} />
      </div>
      <div aria-hidden className="relative mt-2 h-13">
        {Array.from({ length: ticks + 1 }, (_, i) => (
          <span key={i} className={`absolute top-0 w-px ${i % 5 === 0 ? "h-2.5 bg-ink-3" : "h-1.5 bg-chart-track"}`} style={{ left: `calc(${(i / ticks) * 100}% - ${i / ticks}px)` }} />
        ))}
        {[0, max].map((n) => <span key={n} className={`absolute top-4 text-caption text-ink-3 tabular-nums ${n ? "right-0" : "left-0"}`}>{format(n)}</span>)}
        <span className="absolute -top-2 h-7 w-0.5 bg-ink" style={{ left: `calc(${here}% - 12px)` }} />
        <span className="absolute top-5 flex h-7 items-center rounded-full bg-ink px-3 text-caption leading-none font-medium whitespace-nowrap text-canvas tabular-nums" style={{ left: `calc(${here}% - 12px)`, transform: "translateX(-50%)" }}>{tag ?? `${Math.round(here)}%`}</span>
      </div>
    </div>
  );
}
