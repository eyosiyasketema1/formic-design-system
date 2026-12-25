"use client";
import type { ReactNode } from "react";
import { useEntrance } from "./charts";
import { FORMIC_CONFIG } from "./config";
import { Icon, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * LEVEL TILE: a tile that fills up
 * One live amount inside a known range: a battery, a tank, a room's
 * light, a course done, seats taken. A row of capsules fills from
 * the left, so several tiles read at a glance; the value and the
 * label are text above it. `tone="bright"` for the one that matters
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
  /* a row of capsules, filled from the left: no large flat block of colour, and
     the empty part is drawn too. Anything above zero lights at least one. */
  const bars = size === "lg" ? 16 : 8;
  const lit = share === 0 ? 0 : Math.max(1, Math.round(share * bars));
  const { drawing } = useEntrance(FORMIC_CONFIG.motion);
  const spoken = `${label}: ${display ?? `${Math.round(share * 100)}%`}${caption ? `, ${caption}` : ""}`;
  /* the row of capsules is the meter, not the whole tile: a button inside a meter is not read out */
  const meter = onPress ? { "aria-hidden": true } : { role: "meter", "aria-label": label, "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": max, "aria-valuetext": spoken };
  const body: ReactNode = (
    <>
      <span className="panel-head flex min-w-0 items-center justify-between gap-2">
        <span className="min-w-0 truncate panel-title text-body font-medium text-ink">{label}</span>
        {action && !onPress ? <span className="shrink-0">{action}</span> : icon && <Icon name={icon} size={16} strokeWidth={2} className="shrink-0 text-ink-2" />}
      </span>
      <span className={`block font-medium text-ink tabular-nums ${size === "lg" ? "mt-2 text-display-xl leading-none" : "mt-2 text-display-lg leading-none"}`}>{display ?? `${Math.round(share * 100)}%`}</span>
      <span className={`block min-h-5 truncate text-body text-ink-2 mt-2`}>{caption}</span>
      <span {...meter} className="mt-3 flex min-h-16 flex-1 items-stretch gap-1.5">
        {Array.from({ length: bars }, (_, i) => (
          <span
            key={i}
            className={`max-w-8 min-w-0 flex-1 rounded-[calc(var(--radius-sm)*99)] ${i < lit ? (tone === "bright" ? "bg-mark edge-bright" : "fill-stripes") : tone === "bright" ? "fill-stripes" : "bg-inset"}`}
            style={drawing && i < lit ? { animation: `fade-in 300ms var(--ease-out-quint) ${i * 34}ms both` } : undefined}
          />
        ))}
      </span>
    </>
  );
  const box = `corner-smooth flex min-w-0 flex-col rounded-card bg-surface p-4 text-left shadow-card ${className}`;
  return onPress
    ? <button type="button" onClick={onPress} aria-label={spoken} className={`${box} transition-colors duration-150 hover:bg-hover`}>{body}</button>
    : <div className={box}>{body}</div>;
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
