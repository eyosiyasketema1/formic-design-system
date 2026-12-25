"use client";
import type { ReactNode } from "react";
import { Avatar } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * PICK LIST: things to choose from, the chosen one open beside it
 * The left half of a list-and-detail screen: pupils and one pupil's
 * record, questions and the open question. The whole row is the
 * button; the chosen row takes the bright fill (or ink, when the
 * page's bright mark is somewhere else) and says so to a screen
 * reader. The page owns which one is open and shows it beside the
 * list, or under it on a phone.
 *
 * Rows to read or sort are a DataTable; a choice in a form is a
 * Select or a radio group.
 * ───────────────────────────────────────────────────────── */
export type PickItem = {
  key: string;
  title: string;
  detail?: string;
  /** a picture for `title`: a photo's address, or omit for initials */
  src?: string;
  /** replaces the avatar: an IconTile, a cover; null for none */
  leading?: ReactNode | null;
  /** the one figure or tag the list is ranked by */
  value?: ReactNode;
  /** something small before the value, from sm: a sparkline, a tag. Nothing that can be pressed */
  extra?: ReactNode;
};
const DEFAULT_ITEMS: PickItem[] = [
  { key: "northwind", title: "Northwind Bank", detail: "Checkout redesign, 12 days late", value: "ETB 289K" },
  { key: "lalibela", title: "Air Lalibela", detail: "Booking flow, 5 days late", value: "ETB 118K" },
  { key: "sunrise", title: "Sunrise Coffee", detail: "Menu boards, due today", value: "ETB 74K" },
  { key: "abay", title: "Abay Creamery", detail: "Label system, due Thursday", value: "ETB 52K" },
];

export default function PickList({ items = DEFAULT_ITEMS, active, onPick, tone = "bright", label = "Choose one", className = "" }: {
  items?: PickItem[];
  /** key of the open item (omit = first) */
  active?: string | null;
  onPick?: (key: string) => void;
  tone?: "bright" | "ink";
  /** what the list holds, for a screen reader */
  label?: string;
  className?: string;
}) {
  const current = active === null ? undefined : (active ?? items[0]?.key);
  return (
    <ul aria-label={label} className={`flex w-full min-w-0 flex-col gap-1 ${className}`}>
      {items.map((item) => {
        const on = item.key === current;
        return (
          <li key={item.key} className="flex flex-1">
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onPick?.(item.key)}
              className={`corner-smooth flex min-h-15 w-full min-w-0 items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150 ${on ? (tone === "ink" ? "fill-ink" : "fill-bright") : "hover:bg-hover"}`}
            >
              {item.leading === undefined ? <Avatar name={item.title} src={item.src} size="lg" /> : item.leading}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-medium text-ink">{item.title}</span>
                {item.detail && <span className="block truncate text-body text-ink-2">{item.detail}</span>}
              </span>
              {item.extra && <span className="hidden shrink-0 sm:block">{item.extra}</span>}
              {item.value != null && <span className="shrink-0 text-right text-lead font-medium text-ink tabular-nums">{item.value}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
