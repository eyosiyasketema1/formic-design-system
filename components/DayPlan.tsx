"use client";
import type { ReactNode } from "react";
import { AvatarGroup, Avatar, type AvatarPerson } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * DAY PLAN: what happens when, along the hours of one day
 * One row per person, room or course; each booking is a rounded
 * block from its start to its end. The one block the page is about
 * takes `tone="bright"`, a tentative one `tone="rest"` (stripes),
 * and `now` draws the current time through every row.
 *
 * Use it when the question is about time inside a day: classes,
 * appointments, rooms, shifts, deliveries. For dates use Calendar,
 * for things that already happened use Timeline.
 *
 * The plan scrolls sideways inside its own box when the screen is
 * narrower than the hours need; the row names stay in sight. Every
 * block is a button that says its name, row and time.
 * ───────────────────────────────────────────────────────── */
export type PlanTone = "plain" | "bright" | "ink" | "rest";
export type PlanBlock = { id: string; title: string; /** hours as a number: 9.5 is 9:30 */ start: number; end: number; detail?: string; tone?: PlanTone; people?: AvatarPerson[] };
export type PlanRow = { key: string; name: string; detail?: string; /** a person: draws the avatar */ person?: boolean; blocks: PlanBlock[] };

const TONES: Record<PlanTone, string> = {
  plain: "bg-inset text-ink hover:bg-hover-2",
  bright: "fill-bright edge-bright",
  ink: "fill-ink",
  rest: "fill-stripes text-ink",
};
const DEFAULT_ROWS: PlanRow[] = [
  { key: "hana", name: "Hana", detail: "Brand", person: true, blocks: [{ id: "a", title: "Northwind kickoff", start: 9, end: 10.5 }, { id: "b", title: "Logo review", start: 13, end: 14.5, tone: "bright", people: [{ name: "Sara Bekele" }, { name: "Yonas Alemu" }] }] },
  { key: "yonas", name: "Yonas", detail: "Web", person: true, blocks: [{ id: "c", title: "Checkout build", start: 9.5, end: 12.5 }, { id: "d", title: "Client call", start: 15, end: 16 }] },
  { key: "sara", name: "Sara", detail: "Print", person: true, blocks: [{ id: "e", title: "Packaging proofs", start: 10, end: 11.5 }, { id: "f", title: "Maybe: press check", start: 14, end: 16.5, tone: "rest" }] },
];
/* 9.5 → "9:30", on the clock the reader uses */
export const clock = (h: number, hour12 = true) => {
  const hour = Math.floor(h), min = Math.round((h - hour) * 60);
  const mm = String(min).padStart(2, "0");
  if (!hour12) return `${String(hour).padStart(2, "0")}:${mm}`;
  return `${((hour + 11) % 12) + 1}${min ? `:${mm}` : ""} ${hour % 24 < 12 ? "am" : "pm"}`;
};

export default function DayPlan({
  rows = DEFAULT_ROWS,
  from = 9,
  to = 17,
  now,
  hour12 = true,
  onPick,
  label = "Day plan",
  empty = "Nothing planned",
  className = "",
}: {
  rows?: PlanRow[];
  /** first and last hour shown */
  from?: number;
  to?: number;
  /** the current time, as an hour number; draws the line */
  now?: number;
  /** 12-hour clock (default) or 24-hour */
  hour12?: boolean;
  onPick?: (block: PlanBlock, row: PlanRow) => void;
  label?: string;
  /** what an empty row says */
  empty?: ReactNode;
  className?: string;
}) {
  const span = Math.max(1, to - from);
  const at = (h: number) => `${((Math.max(from, Math.min(to, h)) - from) / span) * 100}%`;
  const every = span > 10 ? 2 : 1;
  const hours = Array.from({ length: Math.floor(span / every) }, (_, i) => from + i * every);
  const cols = "grid grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[8.5rem_minmax(0,1fr)]";
  return (
    <div role="group" aria-label={label} className={`w-full min-w-0 overflow-x-auto ${className}`}>
      <div style={{ minWidth: `calc(var(--spacing) * ${26 + span * 16})` }}>
        <div className={`${cols} pb-2`} aria-hidden>
          <span className="sticky left-0 z-10 bg-surface" />
          <span className="relative block h-5">
            {hours.map((h) => <span key={h} className="absolute text-caption whitespace-nowrap text-ink-3 tabular-nums" style={{ left: at(h) }}>{clock(h, hour12)}</span>)}
          </span>
        </div>
        <ul className="flex flex-col">
          {rows.map((row) => (
            <li key={row.key} className={`${cols} border-t border-line-soft`}>
              <span className="sticky left-0 z-10 flex min-w-0 items-center gap-2 bg-surface py-2 pr-3">
                {row.person && <Avatar name={row.name} size="sm" />}
                <span className="min-w-0">
                  <span className="block truncate text-body font-medium text-ink">{row.name}</span>
                  {row.detail && <span className="block truncate text-caption text-ink-3">{row.detail}</span>}
                </span>
              </span>
              <span className="relative block h-16">
                {hours.map((h, i) => i > 0 && <span key={h} aria-hidden className="absolute inset-y-0 border-l border-dashed border-line-soft" style={{ left: at(h) }} />)}
                {now !== undefined && now >= from && now <= to && <span aria-hidden className="absolute inset-y-0 z-[1] w-0.5 -translate-x-1/2 bg-ink" style={{ left: at(now) }} />}
                {row.blocks.length === 0 && <span className="absolute inset-0 flex items-center text-body text-ink-2">{empty}</span>}
                {row.blocks.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`${b.title}, ${row.name}, ${clock(b.start, hour12)} to ${clock(b.end, hour12)}${b.detail ? `, ${b.detail}` : ""}${b.tone === "rest" ? ", tentative" : ""}`}
                    onClick={() => onPick?.(b, row)}
                    className={`corner-smooth absolute inset-y-1.5 flex min-w-6 items-center gap-2 overflow-hidden rounded-md px-3 text-left transition-colors duration-150 ${TONES[b.tone ?? "plain"]}`}
                    style={{ left: at(b.start), width: `calc(${at(b.end)} - ${at(b.start)} - 4px)` }}
                  >
                    <span className={`min-w-0 flex-1 ${b.tone === "rest" ? "rounded-sm bg-surface px-1.5" : ""}`}>
                      <span className="block truncate text-body leading-tight font-medium text-ink">{b.title}</span>
                      <span className="block truncate text-caption text-ink-2 tabular-nums">{clock(b.start, hour12)}{b.detail ? `, ${b.detail}` : ""}</span>
                    </span>
                    {b.people && <AvatarGroup people={b.people} size="sm" max={2} ring="surface" />}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
