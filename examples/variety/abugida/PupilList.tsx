"use client";
import { Avatar } from "@/formic/components/primitives";
import { lastSeen, missedIn, PER_WEEK, WEEKS, type Pupil } from "./data";
/* PUPIL LIST: people to pick from, the picked one open beside them.
   Formic has rows to read (DataTable, MetricRow) but no list where the whole
   row is the button, so this is built here from its tokens. The bars are one
   per week, as tall as the lessons attended; MiniBars makes every bar a tab
   stop, and a button cannot sit inside this one. */
function WeekBars({ pupil }: { pupil: Pupil }) {
  return (
    <span aria-hidden className="hidden h-6 shrink-0 items-end gap-1 sm:flex lg:hidden xl:flex">
      {WEEKS.map((week) => (
        <span key={week} className="flex h-full w-1.5 flex-col justify-end overflow-hidden rounded-full bg-chart-track">
          <span className="w-full rounded-full bg-ink" style={{ height: `${((PER_WEEK - missedIn(pupil, week)) / PER_WEEK) * 100}%` }} />
        </span>
      ))}
    </span>
  );
}

export default function PupilList({ pupils, open, planned, onOpen, className = "" }: {
  pupils: Pupil[];
  open: string;
  /** pupil id to the time of the catch-up lesson */
  planned: Record<string, string>;
  onOpen: (id: string) => void;
  className?: string;
}) {
  return (
    <ul className={`flex flex-col gap-1 ${className}`}>
      {pupils.map((pupil) => {
        const on = pupil.id === open;
        return (
          <li key={pupil.id} className="flex flex-1">
            <button /* formic-ok: the whole row is the button; no Formic list row can be picked */
              type="button"
              aria-pressed={on}
              aria-label={`${pupil.name}, ${pupil.course}, ${pupil.behind} lessons behind, ${lastSeen(pupil)}`}
              onClick={() => onOpen(pupil.id)}
              className={`corner-smooth flex min-h-15 w-full min-w-0 items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150 ${on ? "fill-bright" : "hover:bg-hover"}`}
            >
              <Avatar name={pupil.name} size="lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-medium text-ink">{pupil.name}</span>
                <span className="block truncate text-body text-ink-2">{planned[pupil.id] ? `Catch-up ${planned[pupil.id]}` : `${pupil.course}, ${lastSeen(pupil)}`}</span>
              </span>
              <WeekBars pupil={pupil} />
              <span className="w-10 shrink-0 text-right text-display leading-none font-medium text-ink tabular-nums">{pupil.behind}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
