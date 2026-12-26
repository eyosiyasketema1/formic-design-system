"use client";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * DECK LIST: a few things you hold, as cards laid over each other
 * Each card covers the foot of the one before it, in its own
 * paint. Three to five; for more, a plain list reads better.
 * ───────────────────────────────────────────────────────── */
export type DeckItem = { id: string; name: string; detail?: string; value: ReactNode; /** percent, signed */ change?: number; icon?: IconName };
const DEFAULT_ITEMS: DeckItem[] = [{ id: "a", name: "Design", value: "58K", change: 4, icon: "layers" }, { id: "b", name: "Build", value: "27K", change: -2, icon: "code" }, { id: "c", name: "Travel", value: "15K", change: 1, icon: "map-pin" }];
const PAINT = ["fill-ink", "fill-bright", "bg-hover-2", "bg-inset"];
export default function DeckList({ items = DEFAULT_ITEMS, label = "What you hold", onOpen, className = "" }: { items?: DeckItem[]; label?: string; onOpen?: (id: string) => void; className?: string }) {
  return (
    <ul aria-label={label} className={`flex w-full min-w-0 flex-1 flex-col ${className}`}>
      {items.map((item, i) => (
        <li key={item.id} className="relative flex min-h-19 flex-1 rounded-md" style={{ zIndex: i, marginTop: i ? -20 : 0, boxShadow: i ? "0 0 0 3px var(--fill-card, var(--surface))" : undefined }}>
          <button type="button" onClick={() => onOpen?.(item.id)} className={`flex w-full min-w-0 items-center gap-3 rounded-md px-4 pt-3 text-left text-ink transition-transform duration-200 hover:-translate-y-1 ${i < items.length - 1 ? "pb-8" : "pb-3"} ${PAINT[Math.min(i, PAINT.length - 1)]}`} style={{ transitionTimingFunction: "var(--ease-out-quint)" }}>
            {item.icon && <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-inset text-ink" style={i > 1 ? { background: "var(--fill-card, var(--surface))" } : undefined}><Icon name={item.icon} size={18} strokeWidth={1.8} /></span>}
            <span className="min-w-0 flex-1"><span className="block truncate text-lead font-medium">{item.name}</span>{item.detail && <span className="block truncate text-caption text-ink-2">{item.detail}</span>}</span>
            <span className="flex shrink-0 flex-col items-end gap-1"><span className="text-title leading-none tabular-nums">{item.value}</span>{item.change !== undefined && <span className="text-caption text-ink-2 tabular-nums">{item.change < 0 ? "−" : "+"}{Math.abs(item.change)}%</span>}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
