/* Brief
   Reader:   the front desk, asked "how long until I'm seen?" or by a doctor "who is mine?"
   Question: where is this patient in the queue, and which doctor has the longest line?
   Action:   open the patient to send them in
   Size:     page (the list behind "who is waiting")
   Register: analytical
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable, PersonCell, RowActions, StatusCell } from "@/formic/components/DataTable";
import EmptyState from "@/formic/components/EmptyState";
import Input from "@/formic/components/Input";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { LineChart } from "@/formic/components/charts";
import { Badge, IconTile } from "@/formic/components/primitives";
import { LONG_WAIT, WAITS, timeOf, waitOf, type Patient, type Room } from "./clinic";

export default function WaitingPage({ now, waiting, rooms, onOpen }: { now: number; waiting: Patient[]; rooms: Room[]; onOpen: (id: string) => void }) {
  const [doctor, setDoctor] = useState("all"), [query, setQuery] = useState("");
  const doctors = [...new Set([...waiting, ...rooms.flatMap((r) => (r.use ? [{ doctor: r.use.doctor }] : []))].map((p) => p.doctor))].sort();
  const words = query.trim().toLowerCase();
  const rows = waiting.filter((p) => (doctor === "all" || p.doctor === doctor) && `${p.name} ${p.reason} ${p.phone}`.toLowerCase().includes(words));
  const average = waiting.length ? Math.round(waiting.reduce((n, p) => n + waitOf(p, now), 0) / waiting.length) : 0;
  const clear = () => { setDoctor("all"); setQuery(""); };
  const nextFor = (name: string) => rooms.find((r) => r.use?.doctor === name)?.use?.until;
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Waiting on average" tone="bright" padding="lg" className="lg:col-span-7" actions={<Badge>{waiting.filter((p) => waitOf(p, now) > LONG_WAIT).length} over {LONG_WAIT} min</Badge>} bodyClassName="gap-4">
        <p className="text-display-xl leading-none font-medium text-ink tabular-nums">{average}<span className="text-title"> min</span></p>
        <LineChart fill height={150} curve="smooth" points="hover" labels={WAITS.map((w) => w.label)} series={[{ name: "Waited", color: "bright", values: WAITS.map((w) => w.value) }]} format={(n) => `${Math.round(n)} min`} />
      </Panel>
      <Panel title="By doctor" className="lg:col-span-5">
        <PickList
          className="flex-1" label="Doctors" tone="ink" active={doctor} onPick={setDoctor}
          items={[{ key: "all", title: "All doctors", detail: `${doctors.length} here today`, leading: <IconTile icon="users" />, value: waiting.length }, ...doctors.map((d) => ({ key: d, title: d, detail: nextFor(d) === undefined ? "Free now" : `Free at ${timeOf(nextFor(d) ?? 0)}`, value: waiting.filter((p) => p.doctor === d).length }))]}
        />
      </Panel>
      <Panel title="In line" className="lg:col-span-12" bodyClassName="panel-flush" actions={<Input size="sm" width="w-44 sm:w-56" leadingIcon="search" aria-label="Search patients" placeholder="Name or phone" value={query} onChange={(e) => setQuery(e.target.value)} />}>
        <DataTable
          label="Patients waiting, longest first" rows={rows}
          columns={[
            { key: "name", header: "Patient", render: (p) => <PersonCell name={p.name} detail={p.reason} /> },
            { key: "doctor", header: "Doctor", width: "180px" },
            { key: "needs", header: "Room", width: "130px" },
            { key: "phone", header: "Phone", width: "140px" },
            { key: "arrived", header: "Arrived", width: "110px", align: "end", render: (p) => <span className="tabular-nums">{timeOf(p.arrived)}</span> },
            { key: "wait", header: "Waiting", width: "110px", align: "end", render: (p) => <StatusCell tone={waitOf(p, now) > LONG_WAIT ? "orange" : "neutral"}>{waitOf(p, now)} min</StatusCell> },
          ]}
          actions={(p) => <RowActions onView={() => onOpen(p.id)} />}
          empty={waiting.length ? <EmptyState size="sm" kind={words ? "search" : "filter"} query={query.trim()} action={<Button variant="secondary" size="sm" onClick={clear}>Clear</Button>} /> : <EmptyState size="sm" icon="circle-check" title="Nobody is waiting" />}
        />
      </Panel>
    </div>
  );
}
