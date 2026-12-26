"use client";
import type { CSSProperties, ReactNode } from "react";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { ON_PICTURE } from "./PageHero";
import { useScrub } from "./hooks";
/* ─────────────────────────────────────────────────────────
 * GLOW STAGE: one long history across the whole page
 * A bar a day, thin and close, on a ground that burns from dark
 * to the brand's colour. A bubble rides on the day being read.
 * The one painted card of its page; give it the full width.
 * ───────────────────────────────────────────────────────── */
export type StagePoint = { label: string; value: number; tick?: string };
const DEFAULT_POINTS: StagePoint[] = Array.from({ length: 90 }, (_, i) => ({ label: `Day ${i + 1}`, value: 100 + i * 0.6 + 9 * Math.sin(i / 7) + ((i * 37) % 11) }));
const GROUND: CSSProperties = {
  background: "radial-gradient(90% 120% at 88% 108%, color-mix(in oklab, var(--bright) 74%, black), transparent 62%), radial-gradient(70% 90% at 30% 120%, color-mix(in oklab, var(--bright) 60%, black), transparent 70%), linear-gradient(170deg, color-mix(in oklab, var(--bright) 17%, black) 10%, color-mix(in oklab, var(--bright) 40%, black) 100%)",
};
export default function GlowStage({ points = DEFAULT_POINTS, head, actions, foot, note, label = "Value by day", format = compact, height = 250, animate = FORMIC_CONFIG.motion, className = "" }: {
  points?: StagePoint[];
  /** the figure, top left */
  head?: ReactNode;
  /** the range switch, top right */
  actions?: ReactNode;
  /** under the chart: two to four facts */
  foot?: ReactNode;
  /** a second word in the bubble, from the day's index: how it moved */
  note?: (index: number) => string;
  label?: string;
  format?: (n: number) => string;
  height?: number;
  animate?: boolean;
  className?: string;
}) {
  const { settled, drawing } = useEntrance(animate);
  const last = points.length - 1;
  const { shown, place, props } = useScrub(points.length, last, label, (i) => `${points[i].label}: ${format(points[i].value)}`, 7);
  const values = points.map((p) => p.value), top = Math.max(...values), low = Math.min(...values);
  /* the scale starts below the lowest day, so a year of small steps is seen */
  const base = low - (top - low) * 0.55, of = (n: number) => ((n - base) / (top - base)) * 100;
  const here = of(points[shown].value);
  return (
    <section className={`relative flex w-full min-w-0 flex-col gap-5 overflow-hidden rounded-card p-5 text-ink sm:p-7 ${className}`} style={{ ...GROUND, ...ON_PICTURE }}>
      <div className="flex flex-wrap items-start justify-between gap-4">{head}{actions && <div className="shrink-0">{actions}</div>}</div>
      <div {...props} className="relative w-full touch-pan-y rounded-sm" style={{ height }}>
        <div aria-hidden className="absolute inset-x-0 top-14 bottom-0 flex items-end">
          {points.map((p, i) => (
            <span key={i} className="flex h-full min-w-0 flex-1 items-end justify-center">
              <span className="w-1/2 max-w-1.5 min-w-px rounded-full bg-ink" style={{ height: `${of(p.value)}%`, opacity: i === shown ? 1 : Math.abs(i - shown) < 3 ? 0.72 : 0.36, transformOrigin: "bottom", transform: settled ? "none" : "scaleY(0)", transition: `opacity 200ms var(--ease-out-quint)${drawing ? `, transform 800ms var(--ease-out-quint) ${Math.min(i * 6, 700)}ms` : ""}` }} />
            </span>
          ))}
        </div>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-14 bottom-0">
          <span className="absolute size-3 rounded-full bg-ink" style={{ left: `${place}%`, bottom: `${here}%`, transform: "translate(-50%, 50%)", boxShadow: "0 0 0 5px oklch(1 0 0 / 0.28)" }} />
          <span className="absolute flex h-11 items-center gap-2.5 rounded-full bg-ink px-4 text-body font-medium whitespace-nowrap text-canvas tabular-nums" style={{ left: `${place}%`, bottom: `calc(${here}% + 16px)`, transform: `translateX(-${place}%)` }}>
            {points[shown].label}<span className="text-lead">{format(points[shown].value)}</span>{note && <span className="rounded-full bg-canvas px-2 py-0.5 text-caption text-ink">{note(shown)}</span>}
          </span>
        </span>
      </div>
      <div aria-hidden className="-mt-2 flex h-5">
        {points.map((p, i) => <span key={i} className="flex min-w-0 flex-1 text-caption whitespace-nowrap text-ink-2">{p.tick && <span>{p.tick}</span>}</span>)}
      </div>
      {foot}
    </section>
  );
}
