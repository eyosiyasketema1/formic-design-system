"use client";
import { useState } from "react";
import { DataTable, PersonCell, ProgressCell, RowActions, StatusCell } from "@/formic/components/DataTable";
import Drawer from "@/formic/components/Drawer";
import EmptyState from "@/formic/components/EmptyState";
import FilterBar from "@/formic/components/FilterBar";
import Input from "@/formic/components/Input";
import Select from "@/formic/components/Select";
import { COURSES, FAR_BEHIND, HELD, PUPILS, standing, WEEK, type Pupil } from "./data";
import PupilRecord from "./PupilRecord";
/* Brief
   Reader:   the head of Abugida Academy, looking up a pupil or a class
   Question: how is this pupil, or this class, doing?
   Action:   open the pupil's record
   Size:     app (the "pupils" the dashboard was asked for)
   Register: analytical
*/
const ROWS = 10;
const CLASSES = [{ value: "all", label: "All classes" }, ...COURSES.map((c) => ({ value: c.name, label: c.name }))];
const STANDINGS: { value: string; label: string; fits: (p: Pupil) => boolean }[] = [
  { value: "all", label: "Any standing", fits: () => true },
  { value: "far", label: `${FAR_BEHIND} or more behind`, fits: (p) => p.behind >= FAR_BEHIND },
  { value: "near", label: "1 or 2 behind", fits: (p) => p.behind === 1 || p.behind === 2 },
  { value: "plan", label: "On plan or ahead", fits: (p) => p.behind <= 0 },
];
const tone = (p: Pupil) => (p.behind >= FAR_BEHIND ? "red" : p.behind === 2 ? "orange" : p.behind < 0 ? "green" : "neutral");

export default function Pupils({ course, onCourse }: { course: string; onCourse: (course: string) => void }) {
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Pupil | null>(null);
  const fits = STANDINGS.find((s) => s.value === level)?.fits ?? (() => true);
  const found = PUPILS.filter((p) => (course === "all" || p.course === course) && fits(p) && p.name.toLowerCase().includes(query.trim().toLowerCase()));
  const from = (page - 1) * ROWS;
  const first = <T,>(set: (value: T) => void) => (value: T) => { set(value); setPage(1); };
  const clear = () => { onCourse("all"); setLevel("all"); setQuery(""); setPage(1); };

  return (
    <div className="flex flex-col gap-3.5">
      <FilterBar
        active={Number(course !== "all") + Number(level !== "all")}
        onClear={clear}
        search={<Input width="w-56" leadingIcon="search" placeholder="Find a pupil" aria-label="Find a pupil" value={query} onChange={(event) => first(setQuery)(event.target.value)} />}
      >
        <Select width="w-40" options={CLASSES} value={course} onChange={first(onCourse)} />
        <Select width="w-44" options={STANDINGS} value={level} onChange={first(setLevel)} />
      </FilterBar>
      <DataTable
        label="Pupils"
        rows={found.slice(from, from + ROWS)}
        total={found.length}
        pageSize={ROWS}
        page={page}
        onPageChange={setPage}
        empty={<EmptyState size="sm" kind="filter" />}
        columns={[
          { key: "name", header: "Pupil", render: (p) => <PersonCell name={p.name} detail={p.course} /> },
          { key: "behind", header: "Standing", width: "130px", render: (p) => <StatusCell tone={tone(p)}>{standing(p)}</StatusCell> },
          { key: "missed", header: "Missed", width: "110px", align: "end", render: (p) => <span className="tabular-nums">{p.missed.length} of {HELD}</span> },
          { key: "quiz", header: "Last quiz", width: "110px", align: "end", render: (p) => <span className="tabular-nums">{p.quiz[WEEK - 1]}%</span> },
          { key: "homework", header: "Homework", width: "220px", render: (p) => <ProgressCell value={p.homework} max={WEEK} label={`${p.name}, homework handed in`} /> },
        ]}
        actions={(p) => <RowActions onView={() => setOpen(p)} />}
      />
      <Drawer open={open !== null} onClose={() => setOpen(null)} title={open ? `${open.name}, ${open.course}` : ""}>
        {open && <PupilRecord pupil={open} />}
      </Drawer>
    </div>
  );
}
