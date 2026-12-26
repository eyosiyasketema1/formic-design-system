"use client";
import { useMemo } from "react";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
/* ─────────────────────────────────────────────────────────
 * BUBBLES: parts of a whole as circles that lean on each other
 * The area of each is its share. For three to six parts of very
 * different size, where the picture matters more than the order.
 * ───────────────────────────────────────────────────────── */
export type Bubble = { name: string; value: number };
const DEFAULT_BUBBLES: Bubble[] = [{ name: "Design", value: 58 }, { name: "Build", value: 27 }, { name: "Travel", value: 15 }];
const FILLS = ["fill-bright", "fill-ink", "bg-hover-2 text-ink", "bg-inset fill-stripes text-ink", "bg-hover-2 text-ink", "bg-inset text-ink"];
type Placed = { x: number; y: number; r: number };
/** each circle goes where it touches two others and lies nearest the middle; `wide` favours a lying shape */
function pack(values: number[], wide = 1.25): { all: Placed[]; w: number; h: number } {
  const all: Placed[] = [];
  const gap = 1.5;
  for (const r of values.map((v) => Math.sqrt(v / Math.max(...values)) * 50)) {
    if (all.length === 0) { all.push({ x: 0, y: 0, r }); continue; }
    if (all.length === 1) { all.push({ x: all[0].r + r + gap, y: r * 0.35, r }); all[1].x = Math.sqrt((all[0].r + r + gap) ** 2 - all[1].y ** 2); continue; }
    let best: Placed | null = null, score = Infinity;
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
      const A = all[a], B = all[b], d = Math.hypot(B.x - A.x, B.y - A.y), ra = A.r + r + gap, rb = B.r + r + gap;
      if (d > ra + rb || d === 0) continue;
      const along = (ra * ra - rb * rb + d * d) / (2 * d), off = Math.sqrt(Math.max(0, ra * ra - along * along));
      for (const side of [1, -1]) {
        const x = A.x + ((B.x - A.x) * along) / d - (side * off * (B.y - A.y)) / d, y = A.y + ((B.y - A.y) * along) / d + (side * off * (B.x - A.x)) / d;
        if (all.some((c) => Math.hypot(c.x - x, c.y - y) < c.r + r + gap - 0.01)) continue;
        const s = Math.hypot((x - all[0].x - all[0].r / 2) / wide, y);
        if (s < score) { score = s; best = { x, y, r }; }
      }
    }
    all.push(best ?? { x: Math.max(...all.map((c) => c.x + c.r)) + r + gap, y: 0, r });
  }
  const left = Math.min(...all.map((c) => c.x - c.r)), top = Math.min(...all.map((c) => c.y - c.r));
  return { all: all.map((c) => ({ x: c.x - left, y: c.y - top, r: c.r })), w: Math.max(...all.map((c) => c.x + c.r)) - left, h: Math.max(...all.map((c) => c.y + c.r)) - top };
}
export default function Bubbles({ parts = DEFAULT_BUBBLES, format = compact, label = "Shares", height = 260, animate = FORMIC_CONFIG.motion, className = "" }: { parts?: Bubble[]; format?: (n: number) => string; label?: string; /** the tallest it may get */ height?: number; animate?: boolean; className?: string }) {
  const { settled, drawing } = useEntrance(animate);
  const sizes = parts.map((p) => p.value).join();
  const { all, w, h } = useMemo(() => pack(sizes.split(",").map(Number)), [sizes]);
  const total = parts.reduce((n, p) => n + p.value, 0) || 1;
  return (
    <div className={`flex w-full flex-1 items-center justify-center ${className}`}>
      <ul aria-label={label} className="relative w-full" style={{ aspectRatio: `${w} / ${h}`, maxWidth: (height * w) / h }}>
        {parts.map((p, i) => {
          const c = all[i], big = c.r > 34, room = c.r > 20;
          return (
            <li key={p.name} aria-label={`${p.name}: ${format(p.value)}, ${Math.round((p.value / total) * 100)}%`} title={room ? undefined : p.name} className={`absolute flex flex-col items-center justify-center gap-0.5 rounded-full text-center ${FILLS[i % FILLS.length]}`}
              style={{ left: `${((c.x - c.r) / w) * 100}%`, top: `${((c.y - c.r) / h) * 100}%`, width: `${((c.r * 2) / w) * 100}%`, aspectRatio: "1", transform: settled ? "none" : "scale(0.4)", opacity: settled ? 1 : 0, transition: drawing ? `transform 700ms var(--ease-out-quint) ${i * 90}ms, opacity 300ms var(--ease-out-quint) ${i * 90}ms` : undefined }}>
              <span aria-hidden className={`leading-none text-ink tabular-nums ${big ? "text-display-lg" : room ? "text-title font-medium" : "text-caption font-medium"}`}>{Math.round((p.value / total) * 100)}%</span>
              {room && <span aria-hidden className="max-w-[86%] truncate text-caption text-ink-2">{p.name}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
