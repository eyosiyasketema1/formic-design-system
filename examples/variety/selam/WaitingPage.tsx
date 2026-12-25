/* Brief
   Reader:   the front desk, asked "how long until I'm seen?" or by a doctor "who is mine?"
   Question: where is this patient in the queue, and whose are they?
   Action:   open the patient to send them in
   Size:     page (the list behind "who is waiting")
   Register: analytical
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable, PersonCell, RowActions, StatusCell } from "@/formic/components/DataTable";
import EmptyState from "@/formic/components/EmptyState";
import FilterBar from "@/formic/components/FilterBar";
import Input from "@/formic/components/Input";
import Select from "@/formic/components/Select";
import { LONG_WAIT, timeOf, waitOf, type Patient } from "./clinic";

export default function WaitingPage({ now, waiting, onOpen }: { now: number; waiting: Patient[]; onOpen: (id: string) => void }) {
  const [doctor, setDoctor] = useState("all");
  const [query, setQuery] = useState("");
  const doctors = Array.from(new Set(waiting.map((p) => p.doctor))).sort();
  const words = query.trim().toLowerCase();
  const rows = waiting.filter((p) => (doctor === "all" || p.doctor === doctor) && `${p.name} ${p.reason} ${p.phone}`.toLowerCase().includes(words));
  const clear = () => { setDoctor("all"); setQuery(""); };
  const filtered = doctor !== "all" || words !== "";

  return (
    <div className="flex flex-col gap-3.5">
      <FilterBar
        active={doctor === "all" ? 0 : 1}
        onClear={() => setDoctor("all")}
        search={<Input width="w-56" leadingIcon="search" aria-label="Search patients" placeholder="Name or phone" value={query} onChange={(e) => setQuery(e.target.value)} />}
      >
        <Select width="w-52" value={doctor} onChange={setDoctor} options={[{ value: "all", label: "All doctors" }, ...doctors.map((d) => ({ value: d, label: d }))]} />
      </FilterBar>
      <DataTable
        label="Patients waiting, longest first"
        rows={rows}
        columns={[
          { key: "name", header: "Patient", render: (p) => <PersonCell name={p.name} detail={p.reason} /> },
          { key: "doctor", header: "Doctor", width: "190px" },
          { key: "needs", header: "Room needed", width: "140px" },
          { key: "phone", header: "Phone", width: "150px" },
          { key: "arrived", header: "Arrived", width: "120px", align: "end", render: (p) => <span className="tabular-nums">{timeOf(p.arrived)}</span> },
          { key: "wait", header: "Waiting", width: "120px", align: "end", render: (p) => <StatusCell tone={waitOf(p, now) > LONG_WAIT ? "orange" : "neutral"}>{waitOf(p, now)} min</StatusCell> },
        ]}
        actions={(p) => <RowActions onView={() => onOpen(p.id)} />}
        empty={filtered
          ? <EmptyState size="sm" kind={words ? "search" : "filter"} query={query.trim()} action={<Button variant="secondary" size="sm" onClick={clear}>Clear</Button>} />
          : <EmptyState size="sm" icon="circle-check" title="Nobody is waiting" description="The next patient to check in shows up here." />}
      />
    </div>
  );
}
