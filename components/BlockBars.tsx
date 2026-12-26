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
  const step = [1, 2, 2.5, 5, 10].map((k) => k * 10 ** Math.floor(Math.log10(top / 4))).find((k) => top / k <= 5) ?? top / 4;
  const lines = axis ? Array.from({ length: Math.floor(top / step) + 1 }, (_, n) => n * step) : [];
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col ${axis ? "pl-11" : ""} ${className}`}>
      <div className="relative flex flex-1" style={{ minHeight: height }}>
        {lines.map((n) => <span key={n} aria-hidden className="absolute right-0 -left-11 flex translate-y-1/2 items-center gap-2" style={{ bottom: `${(n / top) * 100}%` }}><span className="w-9 text-right text-caption leading-none text-ink-3 tabular-nums">{format(n)}</span><span className="flex-1 border-t border-dashed border-line" /></span>)}
        <ul aria-label={label} className="relative flex w-full min-w-0 items-end gap-2">
          {bars.map((b, i) => (
            <li key={b.name} aria-label={`${b.name}${b.change === undefined ? "" : `, ${b.change < 0 ? "down" : "up"} ${Math.abs(b.change)} percent`}`} className={`flex min-w-0 flex-1 justify-center rounded-md p-1.5 tone-edge shine-lines ${FILLS[i % FILLS.length]}`} style={{ height: `${(b.value / top) * 100}%`, minHeight: 36, clipPath: settled ? "inset(0 round var(--radius-md))" : "inset(100% 0 0 0)", transition: drawing ? `clip-path 800ms var(--ease-out-quint) ${i * 90}ms` : undefined }}>
              <span className="flex h-6 w-full items-center justify-center gap-0.5 rounded-full bg-surface text-caption leading-none font-medium whitespace-nowrap text-ink tabular-nums" style={{ boxShadow: "var(--lift)" }}>
                {format(b.value)}{b.change !== undefined && <span aria-hidden title={`${b.change < 0 ? "−" : "+"}${Math.abs(b.change)}%`} className={b.change < 0 ? "rotate-90 text-red" : "text-green"}><Icon name="external" size={11} strokeWidth={2.4} /></span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="mt-2 flex min-h-9 gap-2">{bars.map((b) => <span key={b.name} className="line-clamp-2 min-w-0 flex-1 text-center text-caption leading-tight text-ink-2">{b.name}</span>)}</div>
    </div>
  );
}
