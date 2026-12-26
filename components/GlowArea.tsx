"use client";
import { useId, type ReactNode } from "react";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { useScrub, useWidth } from "./hooks";
import { Icon } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * GLOW AREA: one amount through time, as light on a painted card
 * A bright line with a glow under it, the period before it as a
 * dashed line, gridlines with their values, and a bubble that
 * follows the pointer or the arrow keys. For the card that leads,
 * a Panel in tone deep, bright or ink; it draws in that card's ink.
 * ───────────────────────────────────────────────────────── */
export type GlowPoint = { label: string; value: number; /** the same day one period earlier */ before?: number };
const DEFAULT_POINTS: GlowPoint[] = Array.from({ length: 48 }, (_, i) => ({ label: `Day ${i + 1}`, value: 600 + i * 9 + 60 * Math.sin(i / 4), before: 560 + i * 5 + 40 * Math.sin(i / 5 + 1) }));
const nice = (n: number) => { const p = 10 ** Math.floor(Math.log10(n)); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= n) ?? n; };
export default function GlowArea({ points = DEFAULT_POINTS, ticks = [], format = compact, full = format, label = "Amount by day", legend, height = 230, rise = false, animate = FORMIC_CONFIG.motion, className = "" }: {
  points?: GlowPoint[];
  /** names under the chart, each at its point */
  ticks?: { index: number; label: string }[];
  format?: (n: number) => string;
  /** the amount in the bubble */
  full?: (n: number) => ReactNode;
  label?: string;
  /** what the two lines are, at the end of the names */
  legend?: [string, string];
  height?: number;
  animate?: boolean;
  className?: string;
  /** the bubble may rise over what stands above the chart, when a figure at the left leaves it room */
  rise?: boolean;
}) {
  const id = useId();
  const [ref, width] = useWidth<HTMLDivElement>();
  const { settled, drawing } = useEntrance(animate);
  const last = points.length - 1;
  const { shown, props } = useScrub(points.length, last, label, (i) => { const q = points[i]; return `${q.label}: ${format(q.value)}${q.before === undefined ? "" : `, before ${format(q.before)}`}`; });
  if (!points.length) return null;
  const all = points.flatMap((p) => (p.before === undefined ? [p.value] : [p.value, p.before]));
  const low = Math.min(...all), high = Math.max(...all), step = nice((high - low) / 3 || 1);
  const under = Math.floor((low - step * 0.4) / step) * step, floor = low < 0 ? under : Math.max(0, under), roof = Math.max(floor + step, Math.ceil((high + step * 0.15) / step) * step);
  const TOP = 14, BASE = height - 6;
  const x = (i: number) => ((i + 0.5) / points.length) * width, y = (n: number) => TOP + (1 - (n - floor) / (roof - floor)) * (BASE - TOP);
  const curve = (key: "value" | "before") => points.map((p, i) => {
    const to = [x(i), y(p[key] ?? p.value)];
    if (!i) return `M0 ${to[1]}L${to[0]} ${to[1]}`;
    const from = [x(i - 1), y(points[i - 1][key] ?? points[i - 1].value)], mid = (from[0] + to[0]) / 2;
    return `C${mid} ${from[1]} ${mid} ${to[1]} ${to[0]} ${to[1]}`;
  }).join("") + `L${width} ${y(points[last][key] ?? points[last].value)}`;
  const lines = Array.from({ length: Math.round((roof - floor) / step) + 1 }, (_, i) => floor + i * step);
  const p = points[shown], at = { x: x(shown), y: y(p.value) };
  const moved = p.before ? Math.round(((p.value - p.before) / p.before) * 100) : undefined;
  /* the names under the chart keep clear of the legend and of the edge */
  const wide = (s: string) => s.length * 7, end = width - (legend && width > 420 ? 54 + wide(legend[0]) + wide(legend[1]) : 0);
  const named = ticks.filter((t) => width === 0 || (t.index / points.length) * width + wide(t.label) <= end);
  const share = width ? Math.min(1, Math.max(0, at.x / width)) : 0;
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col ${className}`}>
      <div className={`flex min-w-0 gap-3 ${rise ? "max-sm:pt-12" : "pt-12"}`}>
        <div aria-hidden className="relative w-9 shrink-0" style={{ height }}>
          {lines.map((n) => <span key={n} className="absolute right-0 -translate-y-1/2 text-caption leading-none text-ink-3 tabular-nums" style={{ top: y(n) }}>{format(n)}</span>)}
        </div>
        <div ref={ref} {...props} className="relative min-w-0 flex-1 touch-pan-y rounded-sm" style={{ height }}>
          {width > 0 && (
            <svg aria-hidden="true" width={width} height={height} className="absolute inset-0 overflow-visible">
              <defs>
                <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--ink)" stopOpacity="0.42" /><stop offset="1" stopColor="var(--ink)" stopOpacity="0" /></linearGradient>
                <clipPath id={`${id}c`}><rect y="-30" width={settled ? width : 0} height={height + 60} style={{ transition: drawing ? "width 1100ms var(--ease-out-quint)" : undefined }} /></clipPath>
              </defs>
              {lines.map((n) => <line key={n} x1="0" x2={width} y1={y(n)} y2={y(n)} strokeDasharray={n === lines[0] ? undefined : "2 5"} className="stroke-ink" strokeOpacity={n === lines[0] ? 0.34 : 0.24} />)}
              <g clipPath={`url(#${id}c)`}>
                <path d={`${curve("value")}L${width} ${BASE}L0 ${BASE}Z`} fill={`url(#${id}f)`} />
                {points[0]?.before !== undefined && <path d={curve("before")} fill="none" strokeWidth="1.5" strokeDasharray="4 5" className="stroke-ink" strokeOpacity="0.6" />}
                <path d={curve("value")} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-ink" style={{ filter: "drop-shadow(0 6px 10px color-mix(in oklab, var(--ink) 55%, transparent))" }} />
              </g>
              <line x1={at.x} x2={at.x} y1={at.y} y2={BASE} className="stroke-ink" strokeOpacity="0.7" />
              <circle cx={at.x} cy={at.y} r="11" className="fill-ink" fillOpacity="0.28" /><circle cx={at.x} cy={at.y} r="5" className="fill-ink" />
            </svg>
          )}
          <span aria-hidden className="pointer-events-none absolute z-10 flex flex-col gap-1 rounded-md bg-ink px-3.5 py-2.5 whitespace-nowrap text-canvas" style={{ left: `${share * 100}%`, top: at.y, transform: `translate(-${share * 100}%, calc(-100% - 20px))`, boxShadow: "var(--lift)" }}>
            <span className="flex items-center gap-2 text-title leading-none font-medium tabular-nums">{full(p.value)}
              {moved !== undefined && <span className="flex h-6 items-center gap-1 rounded-full bg-canvas px-2 text-caption leading-none font-medium text-ink"><Icon name="external" size={11} strokeWidth={2.4} className={moved < 0 ? "rotate-90" : ""} />{Math.abs(moved)}%</span>}
            </span>
            <span className="text-caption leading-none">{p.label}</span>
          </span>
        </div>
      </div>
      <div aria-hidden className="relative mt-2 ml-12 h-5">{named.map((t) => <span key={t.index} className="absolute text-caption whitespace-nowrap text-ink-3" style={{ left: `${(t.index / points.length) * 100}%` }}>{t.label}</span>)}
        {legend && <span className="absolute right-0 flex items-center gap-3 text-caption text-ink-2 max-sm:hidden"><span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full bg-ink" />{legend[0]}</span><span className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-dotted border-ink-3" />{legend[1]}</span></span>}
      </div>
    </div>
  );
}
