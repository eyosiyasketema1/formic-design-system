import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable } from "@/formic/components/DataTable";
import EmptyState from "@/formic/components/EmptyState";
import FilterBar from "@/formic/components/FilterBar";
import Input from "@/formic/components/Input";
import Select from "@/formic/components/Select";
import { pupilColumns, stateColumn } from "./columns";
import { COURSES, PUPILS, isBehind } from "./school";

/* Brief
   Reader:   the head of the school, coming from the overview
   Question: how is this class, or this pupil, doing?
   Action:   find the pupil to speak to
   Size:     app
   Register: analytical
*/
export type PupilFilter = { course: string; state: string; query: string };
const PAGE = 10;
const COLUMNS = [...pupilColumns, stateColumn];
const CLASS_OPTIONS = [{ value: "all", label: "All classes" }, ...COURSES.map((c) => ({ value: c.key, label: c.name }))];
const STATE_OPTIONS = [{ value: "all", label: "All pupils" }, { value: "behind", label: "Behind" }, { value: "on", label: "On track" }];

export default function Pupils({ filter, onFilter }: { filter: PupilFilter; onFilter: (next: PupilFilter) => void }) {
  const [page, setPage] = useState(1);
  const set = (next: Partial<PupilFilter>) => { setPage(1); onFilter({ ...filter, ...next }); };
  const clear = () => set({ course: "all", state: "all", query: "" });
  const found = PUPILS.filter((p) =>
    (filter.course === "all" || p.course === filter.course) &&
    (filter.state === "all" || isBehind(p) === (filter.state === "behind")) &&
    p.name.toLowerCase().includes(filter.query.trim().toLowerCase()));
  return (
    <div className="flex flex-col gap-3.5">
      <FilterBar
        leading="Filters"
        active={Number(filter.course !== "all") + Number(filter.state !== "all")}
        onClear={clear}
        search={<Input type="search" width="w-56" placeholder="Search pupils" aria-label="Search pupils" value={filter.query} onChange={(e: { target: { value: string } }) => set({ query: e.target.value })} />}
      >
        <Select width="w-40" options={CLASS_OPTIONS} value={filter.course} onChange={(course) => set({ course })} />
        <Select width="w-36" options={STATE_OPTIONS} value={filter.state} onChange={(state) => set({ state })} />
      </FilterBar>
      <DataTable
        label="Pupils"
        columns={COLUMNS}
        rows={found.slice((page - 1) * PAGE, page * PAGE)}
        pageSize={PAGE}
        total={found.length}
        page={page}
        onPageChange={setPage}
        empty={<EmptyState size="sm" kind={filter.query ? "search" : "filter"} query={filter.query} action={<Button variant="secondary" onClick={clear}>Show all</Button>} />}
      />
    </div>
  );
}
