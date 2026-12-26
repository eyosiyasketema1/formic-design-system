"use client";
import type { ReactNode } from "react";
import { FORMIC_CONFIG } from "./config";
import { useEntrance } from "./charts";
/* ─────────────────────────────────────────────────────────
 * HALF GAUGE: a goal as half a clock face of thick marks
 * Lit marks light one after another; the figure sits on the
 * base line. (In Formic this is Gauge with `shape="half"`.)
 * ───────────────────────────────────────────────────────── */
export default function HalfGauge({ percent = 72, marks = 21, center, label = "of the goal", animate = FORMIC_CONFIG.motion, className = "" }: { percent?: number; marks?: number; /** the figure on the base line; the percent by default */ center?: ReactNode; label?: string; animate?: boolean; className?: string }) {
  const { drawing } = useEntrance(animate);
  const p = Math.max(0, Math.min(100, percent)), lit = Math.round((p / 100) * marks);
  const CX = 120, CY = 116, IN = 78, OUT = 108;
  return (
    <div role="img" aria-label={`${Math.round(p)} percent ${label}`} className={`relative mx-auto w-full max-w-64 ${className}`}>
      <svg viewBox="0 0 240 124" className="block w-full" aria-hidden="true">
        {Array.from({ length: marks }, (_, i) => {
          const a = Math.PI + (i / (marks - 1)) * Math.PI, on = i < lit;
          const line = { x1: CX + IN * Math.cos(a), y1: CY + IN * Math.sin(a), x2: CX + OUT * Math.cos(a), y2: CY + OUT * Math.sin(a) };
          return (
            <g key={i} strokeLinecap="round" style={on && drawing ? { animation: `fade-in 300ms var(--ease-out-quint) ${i * 34}ms both` } : undefined}>
              {on && <line {...line} strokeWidth="10.5" className="stroke-accent" />}
              <line {...line} strokeWidth={on ? 8 : 9} className={on ? "gauge-half-on" : "stroke-chart-track"} style={on ? { stroke: "var(--mark)" } : undefined} />
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">{center ?? <span className="text-display-lg leading-none text-ink">{Math.round(p)}%</span>}</div>
    </div>
  );
}
