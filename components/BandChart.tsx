"use client";
import { useId } from "react";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { useScrub, useWidth } from "./hooks";
/* ─────────────────────────────────────────────────────────
 * BAND CHART: the room between two lines
 * What came in above, what went out below, and the space they
 * leave filled with upright strokes: wide is good, and a month
 * that spent more than it earned has none. The month
 * being read stands in a capsule with both ends marked.
 * ───────────────────────────────────────────────────────── */
export type BandPoint = { label: string; high: number; low: number };
const DEFAULT_POINTS: BandPoint[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((label, i) => ({ label, high: 80 + ((i * 13) % 30), low: 34 + ((i * 11) % 20) }));
export default function BandChart({ points = DEFAULT_POINTS, names = ["In", "Out", "Left"], label = "In and out by month", format = compact, height = 230, axis = false, legend = true, animate = FORMIC_CONFIG.motion, className = "" }: {
  points?: BandPoint[];
  /** the upper line, the lower line, and what is between them */
  names?: [string, string, string];
  label?: string;
  format?: (n: number) => string;
  height?: number;
  /** gridlines, with their values on the left */
  axis?: boolean;
  /** the names of the two lines under the months; off when the card already says them */
  legend?: boolean;
  animate?: boolean;
  className?: string;
}) {
  const id = useId();
  const [ref, width] = useWidth<HTMLDivElement>();
  const { settled, drawing } = useEntrance(animate);
  const last = points.length - 1;
  const { shown, place, props } = useScrub(points.length, last, label, (i) => `${points[i].label}: ${names[0]} ${format(points[i].high)}, ${names[1]} ${format(points[i].low)}, ${names[2]} ${format(points[i].high - points[i].low)}`, 3);
  const every = points.flatMap((p) => [p.high, p.low]), most = Math.max(0, ...every), least = Math.min(most, ...every);
  const floor = least > 0 ? least * 0.9 : least, top = most > floor ? most : floor + 1;
  const x = (i: number) => ((i + 0.5) / points.length) * width, y = (n: number) => 60 + (1 - (n - floor) / (top - floor)) * (height - 80);
  const step = [50, 100, 200, 250, 500].map((k) => k * 10 ** (Math.floor(Math.log10(top - floor)) - 2)).find((k) => (top - floor) / k <= 5) ?? top - floor;
  const lines = axis ? Array.from({ length: 8 }, (_, i) => Math.ceil(floor / step) * step + i * step).filter((n) => n <= top * 1.02) : [];
  if (!points.length) return null;
  /* one calm curve through the months, run level to both edges */
  const curve = (key: "high" | "low") => {
    const at = points.map((p, i) => [x(i), y(p[key])] as const);
    let d = `M0 ${at[0][1]}L${at[0][0]} ${at[0][1]}`;
    for (let i = 1; i < at.length; i++) { const mid = (at[i - 1][0] + at[i][0]) / 2; d += `C${mid} ${at[i - 1][1]} ${mid} ${at[i][1]} ${at[i][0]} ${at[i][1]}`; }
    return `${d}L${width} ${at[last][1]}`;
  };
  const p = points[shown], hi = y(p.high), lo = y(p.low), upper = Math.min(hi, lo);
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col ${axis ? "pl-11" : ""} ${className}`}>
      <div ref={ref} {...props} className="relative w-full touch-pan-y rounded-sm" style={{ height }}>
        {width > 0 && (
          <svg aria-hidden="true" width={width} height={height} className="absolute inset-0 overflow-visible">
            <defs>
              <pattern id={`${id}s`} width="7" height="10" patternUnits="userSpaceOnUse"><rect width="2.5" height="10" fill={`url(#${id}g)`} /></pattern>
              <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={height}><stop offset="0.2" stopColor="var(--accent)" /><stop offset="1" stopColor="var(--bright-2)" /></linearGradient>
              <clipPath id={`${id}c`}><rect width={settled ? width : 0} height={height} style={{ transition: drawing ? "width 1000ms var(--ease-out-quint)" : undefined }} /></clipPath>
              <mask id={`${id}m`}><path d={`${curve("low")}L${width} -20L0 -20Z`} fill="white" /></mask>
            </defs>
            {lines.map((n) => (
              <g key={n}><line x1="0" x2={width} y1={y(n)} y2={y(n)} strokeDasharray="2 5" className="stroke-line" /><text x="-12" y={y(n) + 4} textAnchor="end" className="fill-ink-3 text-caption tabular-nums">{format(n)}</text></g>
            ))}
            <g clipPath={`url(#${id}c)`}>
              <path mask={`url(#${id}m)`} d={`${curve("high")}L${width} ${height + 20}L0 ${height + 20}Z`} fill={`url(#${id}s)`} opacity="0.55" />
              <path d={curve("high")} fill="none" strokeWidth="2.5" className="stroke-accent" />
              <path d={curve("low")} fill="none" strokeWidth="2" stroke="var(--line-2)" />
            </g>
            <rect x={x(shown) - 17} y={upper - 17} width="34" height={Math.abs(lo - hi) + 34} rx="17" strokeWidth="2" className="stroke-accent" style={{ fill: "color-mix(in oklab, var(--bright) 30%, transparent)", backdropFilter: "blur(4px)", transition: "x 200ms var(--ease-move), y 200ms var(--ease-move), height 200ms var(--ease-move)" }} />
            {[hi, lo].map((cy, i) => <g key={i}><circle cx={x(shown)} cy={cy} r="7" className="fill-surface" /><circle cx={x(shown)} cy={cy} r="4" style={{ fill: i ? "var(--line-2)" : "var(--accent)" }} /></g>)}
          </svg>
        )}
        <span aria-hidden className="pointer-events-none absolute z-10 flex h-8 items-center gap-2 rounded-full bg-ink px-3 text-caption leading-none font-medium whitespace-nowrap text-canvas tabular-nums" style={{ left: `${place}%`, top: Math.max(0, upper - 60), transform: `translateX(-${place}%)` }}>{names[2]}<span>{format(p.high - p.low)}</span></span>
      </div>
      <div aria-hidden className="mt-2 flex h-5">{points.map((q, i) => <span key={i} className={`flex min-w-0 flex-1 justify-center text-caption ${i === shown ? "font-medium text-ink" : "text-ink-3"}`}>{q.label}</span>)}</div>
      {legend && <div aria-hidden className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-body text-ink-2">{[0, 1].map((i) => <span key={i} className="flex items-center gap-1.5"><span className="h-1 w-4 rounded-full" style={{ background: i ? "var(--line-2)" : "var(--accent)" }} />{names[i]}<span className="font-medium text-ink tabular-nums">{format(i ? p.low : p.high)}</span></span>)}</div>}
    </div>
  );
}
