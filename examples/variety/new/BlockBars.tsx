"use client";
import type { ReactNode } from "react";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { Icon } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * BLOCK BARS: three to five things as broad blocks
 * Each carries its own amount on a tag and its name at the
 * foot, so there is no axis and no legend to look up. The first
 * is the one the card is about.
 * ───────────────────────────────────────────────────────── */
export type BlockBar = { name: string; value: number; /** percent against last time, signed */ change?: number };
const DEFAULT_BARS: BlockBar[] = [{ name: "Design", value: 58, change: 12 }, { name: "Build", value: 41, change: -4 }, { name: "Travel", value: 22, change: 3 }];
const FILLS = ["fill-bright", "fill-ink", "fill-stripes text-ink", "bg-hover-2 text-ink", "bg-inset text-ink"];
export default function BlockBars({ bars = DEFAULT_BARS, format = compact, label = "Amount by name", height = 250, animate = FORMIC_CONFIG.motion, className = "" }: { bars?: BlockBar[]; format?: (n: number) => ReactNode; label?: string; height?: number; animate?: boolean; className?: string }) {
  const { settled, drawing } = useEntrance(animate);
  const top = Math.max(1, ...bars.map((b) => b.value));
  return (
    <ul aria-label={label} className={`flex w-full min-w-0 flex-1 items-end gap-2 ${className}`} style={{ minHeight: height }}>
      {bars.map((b, i) => (
        <li key={b.name} className={`flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-md p-2.5 ${FILLS[i % FILLS.length]}`} style={{ height: `${36 + (b.value / top) * 64}%`, minHeight: 88, clipPath: settled ? "inset(0)" : "inset(100% 0 0 0)", transition: drawing ? `clip-path 800ms var(--ease-out-quint) ${i * 90}ms` : undefined }}>
          <span className="flex h-7 w-fit max-w-full items-center gap-1 rounded-full bg-surface px-2.5 text-caption leading-none font-medium text-ink tabular-nums" style={i < 2 ? { background: "var(--inset)" } : undefined}>
            {b.change !== undefined && <span aria-label={b.change < 0 ? "down" : "up"} className={`shrink-0 ${b.change < 0 ? "rotate-90" : ""}`}><Icon name="external" size={12} strokeWidth={2.2} /></span>}{format(b.value)}
          </span>
          <span className="line-clamp-2 w-fit max-w-full rounded-control text-body leading-tight font-medium break-words text-ink" style={i === 2 ? { background: "var(--fill-card, var(--surface))", padding: "4px 10px" } : { paddingInline: 4 }}>{b.name}</span>
        </li>
      ))}
    </ul>
  );
}
