"use client";
import { useId } from "react";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { useWidth } from "./hooks";
import { useScrub } from "./scrub";
/* ─────────────────────────────────────────────────────────
 * BAND CHART: the room between two lines
 * What came in above, what went out below, and the space they
 * leave filled with upright strokes: wide is good. The month
 * being read stands in a capsule with both ends marked.
 * ───────────────────────────────────────────────────────── */
export type BandPoint = { label: string; high: number; low: number };
const DEFAULT_POINTS: BandPoint[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((label, i) => ({ label, high: 80 + ((i * 13) % 30), low: 34 + ((i * 11) % 20) }));
export default function BandChart({ points = DEFAULT_POINTS, names = ["In", "Out", "Left"], label = "In and out by month", format = compact, height = 230, animate = FORMIC_CONFIG.motion, className = "" }: {
  points?: BandPoint[];
  /** the upper line, the lower line, and what is between them */
  names?: [string, string, string];
  label?: string;
  format?: (n: number) => string;
  height?: number;
  animate?: boolean;
  className?: string;
}) {
  const id = useId();
  const [ref, width] = useWidth<HTMLDivElement>();
  const { settled, drawing } = useEntrance(animate);
  const last = points.length - 1;
  const { shown, place, props } = useScrub(points.length, last, label, (i) => `${points[i].label}: ${names[0]} ${format(points[i].high)}, ${names[1]} ${format(points[i].low)}, ${names[2]} ${format(points[i].high - points[i].low)}`, 3);
  const top = Math.max(...points.map((p) => p.high)) * 1.06, floor = Math.min(...points.map((p) => p.low)) * 0.8;
  const x = (i: number) => ((i + 0.5) / points.length) * width, y = (n: number) => 8 + (1 - (n - floor) / (top - floor)) * (height - 16);
  /* one calm curve through the months, run level to both edges */
  const curve = (key: "high" | "low") => {
    const at = points.map((p, i) => [x(i), y(p[key])] as const);
    let d = `M0 ${at[0][1]}L${at[0][0]} ${at[0][1]}`;
    for (let i = 1; i < at.length; i++) { const mid = (at[i - 1][0] + at[i][0]) / 2; d += `C${mid} ${at[i - 1][1]} ${mid} ${at[i][1]} ${at[i][0]} ${at[i][1]}`; }
    return `${d}L${width} ${at[last][1]}`;
  };
  const p = points[shown], hi = y(p.high), lo = y(p.low);
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col ${className}`}>
      <div ref={ref} {...props} className="relative w-full touch-pan-y rounded-sm" style={{ height }}>
        {width > 0 && (
          <svg aria-hidden="true" width={width} height={height} className="absolute inset-0 overflow-visible">
            <defs>
              <pattern id={`${id}s`} width="7" height="10" patternUnits="userSpaceOnUse"><rect width="2.5" height="10" className="fill-accent" /></pattern>
              <clipPath id={`${id}c`}><rect width={settled ? width : 0} height={height} style={{ transition: drawing ? "width 1000ms var(--ease-out-quint)" : undefined }} /></clipPath>
              <mask id={`${id}m`}><path d={`${curve("low")}L${width} -20L0 -20Z`} fill="white" /></mask>
            </defs>
            <g clipPath={`url(#${id}c)`}>
              <path mask={`url(#${id}m)`} d={`${curve("high")}L${width} ${height + 20}L0 ${height + 20}Z`} fill={`url(#${id}s)`} opacity="0.55" />
              <path d={curve("high")} fill="none" strokeWidth="2.5" className="stroke-accent" />
              <path d={curve("low")} fill="none" strokeWidth="2" className="stroke-ink" />
            </g>
            <rect x={x(shown) - 17} y={hi - 17} width="34" height={lo - hi + 34} rx="17" strokeWidth="2" className="stroke-accent" style={{ fill: "var(--bright)", transition: "x 200ms var(--ease-move), y 200ms var(--ease-move), height 200ms var(--ease-move)" }} />
            <circle cx={x(shown)} cy={hi} r="5" style={{ fill: "var(--on-bright)" }} /><circle cx={x(shown)} cy={lo} r="5" style={{ fill: "var(--on-bright)" }} />
          </svg>
        )}
        <span aria-hidden className="pointer-events-none absolute z-10 flex h-8 items-center gap-2 rounded-full bg-ink px-3 text-caption leading-none font-medium whitespace-nowrap text-canvas tabular-nums" style={{ left: `${place}%`, top: Math.max(-6, hi - 58), transform: `translateX(-${place}%)` }}>{names[2]}<span>{format(p.high - p.low)}</span></span>
      </div>
      <div aria-hidden className="mt-2 flex h-5">{points.map((q, i) => <span key={i} className={`flex min-w-0 flex-1 justify-center text-caption ${i === shown ? "font-medium text-ink" : "text-ink-3"}`}>{q.label}</span>)}</div>
    </div>
  );
}
