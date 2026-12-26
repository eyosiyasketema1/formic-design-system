"use client";
import type { ReactNode } from "react";
import { FORMIC_CONFIG } from "./config";
import { useEntrance } from "./charts";
/* ─────────────────────────────────────────────────────────
 * FAN GAUGE: the half gauge with petals that change tone
 * Each lit mark is a little further from the brand's colour to
 * its neighbour tone, so the arc has a direction. Joins Gauge
 * as shape="half" with `blend` once it is approved.
 * ───────────────────────────────────────────────────────── */
export default function FanGauge({ percent = 72, marks = 19, center, label = "of the goal", animate = FORMIC_CONFIG.motion, className = "" }: { percent?: number; marks?: number; center?: ReactNode; label?: string; animate?: boolean; className?: string }) {
  const { drawing } = useEntrance(animate);
  const p = Math.max(0, Math.min(100, percent)), lit = Math.round((p / 100) * marks);
  return (
    <div role="img" aria-label={`${Math.round(p)} percent ${label}`} className={`relative mx-auto w-full max-w-72 ${className}`}>
      <svg viewBox="-124 -120 248 128" className="block w-full" aria-hidden="true">
        {Array.from({ length: marks }, (_, i) => {
          const on = i < lit, far = Math.round((i / Math.max(1, lit - 1)) * 100);
          return (
            <g key={i} transform={`rotate(${-90 + (i / (marks - 1)) * 180})`} style={on && drawing ? { animation: `fade-in 300ms var(--ease-out-quint) ${i * 34}ms both` } : undefined}>
              {/* a petal: narrow at the foot, round and wide at the tip */}
              <path d="M-3.4 -70Q0 -66 3.4 -70L7.6 -107A7.7 7.7 0 0 0 -7.6 -107Z" className={on ? "" : "fill-chart-track"} style={on ? { fill: `color-mix(in oklab, var(--bright-2) ${far}%, var(--accent))` } : { opacity: 0.75 }} />
              {on && <path d="M-6 -106A6 6 0 0 1 6 -106L5.2 -98H-5.2Z" fill="#ffffff" opacity="0.28" />}
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">{center ?? <span className="text-display-lg leading-none text-ink">{Math.round(p)}%</span>}</div>
    </div>
  );
}
