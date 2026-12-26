"use client";
import type { ReactNode } from "react";
import { compact } from "./charts";
/* ─────────────────────────────────────────────────────────
 * BLOCK SHARE: parts of a whole as tiles that fill one box
 * The first part is a column of its own, the rest stack beside
 * it, and every area is true to its share. For three to five
 * parts whose names should sit on the part itself.
 * ───────────────────────────────────────────────────────── */
export type BlockPart = { name: string; value: number; note?: ReactNode };
const DEFAULT_PARTS: BlockPart[] = [{ name: "Design", value: 58 }, { name: "Build", value: 27 }, { name: "Travel", value: 15 }];
const FILLS = ["fill-bright", "fill-ink", "bg-inset fill-stripes-quiet", "bg-inset"];
export default function BlockShare({ parts = DEFAULT_PARTS, format = compact, label = "Shares", height = 220, className = "" }: { parts?: BlockPart[]; format?: (n: number) => string; label?: string; height?: number; className?: string }) {
  const total = parts.reduce((n, p) => n + p.value, 0) || 1;
  const share = (n: number) => Math.round((n / total) * 100);
  const [first, ...rest] = parts;
  const tile = (p: BlockPart, i: number) => (
    <li key={p.name} className={`@container flex min-h-0 min-w-0 flex-col justify-between overflow-hidden rounded-md p-3 ${FILLS[i % FILLS.length]}`} style={{ flex: `${p.value} 1 0` }}>
      <span className="flex items-center justify-between gap-2 text-body font-medium text-ink"><span className="truncate">{p.name}</span><span className="tabular-nums">{share(p.value)}%</span></span>
      <span className={`leading-none text-ink tabular-nums ${i === 0 ? "text-display-lg" : "text-title font-medium"}`}>{format(p.value)}</span>
    </li>
  );
  return (
    <ul aria-label={label} className={`flex w-full min-w-0 flex-1 gap-1.5 ${className}`} style={{ minHeight: height }}>
      {tile(first, 0)}
      {rest.length > 0 && <li className="flex min-w-0" style={{ flex: `${total - first.value} 1 0`, minWidth: "34%" }}><ul className="flex w-full min-w-0 flex-col gap-1.5">{rest.map((p, i) => tile(p, i + 1))}</ul></li>}
    </ul>
  );
}
