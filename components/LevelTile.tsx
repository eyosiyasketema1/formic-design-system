"use client";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * LEVEL TILE: a tile that fills up
 * One live amount inside a known range: a battery, a tank, a room's
 * light, a course done, seats taken. The tile itself is the gauge,
 * so a row of them reads at a glance; the value and the label are
 * text above the level. `tone="bright"` for the one that matters
 * now, plain (stripes) for the rest.
 *
 * `size="lg"` sets the number in display type for the tile that leads.
 *
 * With `onPress` the whole tile is a switch or a link. A rate toward
 * a target is a Gauge; a number with no range is a StatCard.
 * ───────────────────────────────────────────────────────── */
export type LevelTone = "plain" | "bright";
export type LevelItem = { key: string; label: string; value: number; max?: number; /** the value as it is read: "78%", "21 °C" */ display?: string; caption?: string; icon?: IconName; tone?: LevelTone; /** lg: the number in display type, for the tile a view leads with */ size?: "md" | "lg" };

export function LevelTile({ label = "Battery", value = 78, max = 100, display, caption, icon, tone = "plain", size = "md", action, onPress, className = "" }: Omit<LevelItem, "key"> & { /** a button in the top corner, for a tile that is not itself pressed */ action?: ReactNode; onPress?: () => void; className?: string }) {
  const share = Math.max(0, Math.min(1, value / Math.max(1, max)));
  const body: ReactNode = (
    <>
      <span className="flex min-w-0 items-center justify-between gap-2">
        <span className="min-w-0 truncate text-body font-medium text-ink">{label}</span>
        {action && !onPress ? <span className="shrink-0">{action}</span> : icon && <Icon name={icon} size={16} strokeWidth={2} className="shrink-0 text-ink-2" />}
      </span>
      <span className={`block font-medium text-ink tabular-nums ${size === "lg" ? "mt-1 text-display-xl leading-none" : "text-display leading-tight"}`}>{display ?? `${Math.round(share * 100)}%`}</span>
      <span className={`block min-h-5 truncate text-body text-ink-2 ${size === "lg" ? "mt-2" : ""}`}>{caption}</span>
      <span aria-hidden className="relative mt-2 block min-h-20 flex-1 overflow-hidden rounded-md bg-inset">
        <span
          className={`absolute inset-x-0 bottom-0 rounded-md ${tone === "bright" ? "bg-bright edge-bright" : "fill-stripes"}`}
          style={{ height: `${share * 100}%`, transition: "height 500ms var(--ease-out-quint)" }}
        />
      </span>
    </>
  );
  const box = `corner-smooth flex min-w-0 flex-col rounded-card bg-surface p-4 text-left shadow-card ${className}`;
  const spoken = `${label}: ${display ?? `${Math.round(share * 100)}%`}${caption ? `, ${caption}` : ""}`;
  return onPress
    ? <button type="button" onClick={onPress} aria-label={spoken} className={`${box} transition-colors duration-150 hover:bg-hover`}>{body}</button>
    : <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-valuetext={spoken} className={box}>{body}</div>;
}

const DEFAULT_ITEMS: LevelItem[] = [
  { key: "home", label: "Home battery", value: 78, caption: "Full by 2 pm", icon: "bolt", tone: "bright" },
  { key: "car", label: "Car", value: 46, caption: "Charging" },
  { key: "tank", label: "Water tank", value: 620, max: 1000, display: "620 L", caption: "3 days left" },
  { key: "bike", label: "Bike", value: 12, caption: "Plug it in" },
];
export default function LevelTiles({ items = DEFAULT_ITEMS, onPick, className = "" }: { items?: LevelItem[]; onPick?: (key: string) => void; className?: string }) {
  return (
    <div className={`grid w-full grid-cols-2 gap-3.5 lg:grid-cols-4 ${className}`}>
      {items.map(({ key, ...item }) => <LevelTile key={key} {...item} onPress={onPick ? () => onPick(key) : undefined} className="min-h-56" />)}
    </div>
  );
}
