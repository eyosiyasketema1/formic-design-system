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
const FILLS = ["tone-1", "tone-3", "tone-2", "tone-4", "tone-4"];
export default function BlockBars({ bars = DEFAULT_BARS, format = compact, label = "Amount by name", height = 250, axis = false, animate = FORMIC_CONFIG.motion, className = "" }: { bars?: BlockBar[]; format?: (n: number) => ReactNode; label?: string; height?: number; /** gridlines, with their values on the left */ axis?: boolean; animate?: boolean; className?: string }) {
  const { settled, drawing } = useEntrance(animate);
  const top = Math.max(1, ...bars.map((b) => b.value));
  const step = top / 4;
  return (
    <div className={`relative flex w-full min-w-0 flex-1 ${axis ? "pl-11" : ""} ${className}`}>
    {axis && [0, 1, 2, 3, 4].map((n) => <span key={n} aria-hidden className="absolute right-0 left-0 flex items-center gap-2" style={{ bottom: `${(n / 4) * 100}%`, transform: "translateY(50%)" }}><span className="w-9 text-right text-caption leading-none text-ink-3 tabular-nums">{format(n * step)}</span><span className="flex-1 border-t border-dashed border-line" /></span>)}
    <ul aria-label={label} className="relative flex w-full min-w-0 flex-1 items-end gap-2" style={{ minHeight: height }}>
      {bars.map((b, i) => (
        <li key={b.name} className={`flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-md p-2 shine-lines ${FILLS[i % FILLS.length]}`} style={{ height: axis ? `${(b.value / top) * 100}%` : `${36 + (b.value / top) * 64}%`, minHeight: 74, clipPath: settled ? "inset(0)" : "inset(100% 0 0 0)", transition: drawing ? `clip-path 800ms var(--ease-out-quint) ${i * 90}ms` : undefined }}>
          <span className="flex h-7 w-fit max-w-full items-center gap-1 rounded-full bg-surface px-2.5 text-caption leading-none font-medium text-ink tabular-nums" style={{ boxShadow: "var(--lift-1)" }}>
            {b.change !== undefined && <span aria-label={b.change < 0 ? "down" : "up"} className={`shrink-0 ${b.change < 0 ? "rotate-90" : ""}`}><Icon name="external" size={12} strokeWidth={2.2} /></span>}{format(b.value)}
          </span>
          <span className="line-clamp-2 w-fit max-w-full rounded-control px-1 pb-0.5 text-body leading-tight font-medium break-words">{b.name}</span>
        </li>
      ))}
    </ul>
    </div>
  );
}
