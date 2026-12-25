"use client";
import PickList from "@/formic/components/PickList";
import { lastSeen, missedIn, PER_WEEK, WEEKS, type Pupil } from "./data";
/* one bar per week, as tall as the lessons attended */
function WeekBars({ pupil }: { pupil: Pupil }) {
  return (
    <span aria-hidden className="flex h-6 items-end gap-1 lg:hidden xl:flex">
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
    <PickList
      label="Pupils falling behind"
      items={pupils.map((p) => ({
        key: p.id,
        title: p.name,
        detail: planned[p.id] ? `Catch-up ${planned[p.id]}` : `${p.course}, ${lastSeen(p)}`,
        value: p.behind,
        extra: <WeekBars pupil={p} />,
      }))}
      active={open}
      onPick={onOpen}
      className={className}
    />
  );
}
