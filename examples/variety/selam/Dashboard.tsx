/* Brief
   Reader:   the front desk at Selam Clinic, standing, between two patients
   Question: who is waiting, and which rooms are free?
   Action:   send the next patient into a free room
   Size:     app (asked for: "a dashboard for Selam Clinic")
   Register: analytical
   Opening:  queue
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import EmptyState from "@/formic/components/EmptyState";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { BarChart, DonutChart, LineChart } from "@/formic/components/charts";
import { Avatar, Badge, Progress } from "@/formic/components/primitives";
import { LONG_WAIT, WAITS, isFree, nextFree, seenToday, timeOf, waitOf, type Patient, type Room } from "./clinic";

function PatientPanel({ patient, now, rooms, room, onSend }: { patient: Patient; now: number; rooms: Room[]; room?: Room; onSend: (patient: Patient, room: Room) => void }) {
  const wait = waitOf(patient, now), next = nextFree(rooms, patient.needs);
  const facts = [["Needs", patient.needs], ["Doctor", patient.doctor], ["Allergies", patient.allergies], ["Last visit", patient.lastVisit]];
  return (
    <Panel tone="bright" title={<span className="flex min-w-0 items-center gap-3"><Avatar name={patient.name} size="lg" /><span className="truncate">{patient.name}</span></span>} padding="lg" actions={<Badge>{patient.booked === undefined ? "Walk-in" : `Booked ${timeOf(patient.booked)}`}</Badge>} bodyClassName="justify-between gap-5">
      <div className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <p className="text-display-xl leading-none font-medium text-ink tabular-nums">{wait}<span className="text-title"> min</span></p>
          <Badge tone={wait > LONG_WAIT ? "orange" : "neutral"}>{wait > LONG_WAIT ? `Over ${LONG_WAIT} min` : `Since ${timeOf(patient.arrived)}`}</Badge>
        </div>
        <Progress label={`${patient.name}, waited`} value={wait} max={60} size="lg" tone="ink" rest="stripes" />
      </div>
      <p className="text-lead text-ink">{patient.note}</p>
      <dl className="grid grid-cols-2 gap-2">
        {facts.map(([name, value]) => <div key={name} className="min-w-0 rounded-md bg-inset px-4 py-3"><dt className="text-caption text-ink-2">{name}</dt><dd className="mt-0.5 truncate text-body font-medium text-ink">{value}</dd></div>)}
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lead font-medium text-ink">{room ? `${room.name}, ${room.floor.toLowerCase()}` : next?.use?.until !== undefined ? `${next.name} at ${timeOf(next.use.until)}` : "No room is free"}</p>
        <Button variant="accent" icon="send" disabled={!room} onClick={() => room && onSend(patient, room)}>Send in</Button>
      </div>
    </Panel>
  );
}

export default function Dashboard({ now, waiting, rooms, openId, onOpen, onSend, onPage }: {
  now: number;
  /** longest wait first */
  waiting: Patient[];
  rooms: Room[];
  /** the patient being handled; the longest wait when empty */
  openId: string | null;
  onOpen: (id: string) => void;
  onSend: (patient: Patient, room: Room) => void;
  onPage: (page: "waiting" | "rooms") => void;
}) {
  /* a room picked by hand counts only for the patient it was picked for */
  const [pick, setPick] = useState<{ patient: string; room: string } | null>(null);
  const patient = waiting.find((p) => p.id === openId) ?? waiting[0];
  const free = rooms.filter(isFree), busy = rooms.filter((r) => r.use?.until !== undefined).sort((a, b) => (a.use?.until ?? 0) - (b.use?.until ?? 0));
  const room = (pick && pick.patient === patient?.id ? free.find((r) => r.id === pick.room) : undefined) ?? free.find((r) => r.kind === patient?.needs);
  return (
    <div className="flex flex-col gap-3.5">
      <div className="motion-cards grid gap-3.5 lg:grid-cols-[5fr_6fr] xl:grid-cols-[4fr_5fr_3fr]">
        {patient ? (
          <>
            <Panel title="Waiting" onOpen={() => onPage("waiting")} actions={<Badge>{waiting.length}</Badge>} className="max-lg:order-1">
              <PickList label="Patients waiting, longest first" tone="ink" items={waiting.slice(0, 7).map((p) => ({ key: p.id, title: p.name, detail: p.reason, value: `${waitOf(p, now)} min` }))} active={patient.id} onPick={onOpen} className="flex-1" />
            </Panel>
            <PatientPanel patient={patient} now={now} rooms={rooms} room={room} onSend={onSend} />
          </>
        ) : (
          <Panel title="Waiting" className="lg:col-span-2"><EmptyState size="sm" icon="circle-check" title="Nobody is waiting" className="flex-1" /></Panel>
        )}
        <Panel title="Free rooms" onOpen={() => onPage("rooms")} actions={<Badge>{free.length}</Badge>} className="max-lg:order-2 lg:col-span-2 xl:col-span-1" bodyClassName="justify-between gap-5">
          {free.length ? (
            <PickList label="Free rooms" tone="ink" items={free.map((r) => ({ key: r.id, title: r.name, detail: r.kind, leading: null }))} active={patient ? room?.id ?? null : null} onPick={(id) => patient && setPick({ patient: patient.id, room: id })} />
          ) : <EmptyState size="sm" icon="clock" title="No room is free" />}
          <div>
            <p className="mb-3 text-body text-ink-2">Free again in</p>
            {busy.length > 0 && <BarChart horizontal height={150} rest="stripes" highlight={0} labels={busy.map((r) => r.name)} series={[{ name: "Free in", values: busy.map((r) => Math.max(1, (r.use?.until ?? now) - now)) }]} format={(n) => `${n} min`} />}
          </div>
        </Panel>
      </div>
      <div className="motion-cards grid gap-3.5 lg:grid-cols-[7fr_5fr]">
        <Panel title="Wait by arrival" actions={<Badge>{LONG_WAIT} min is long</Badge>}>
          <LineChart fill height={190} curve="smooth" axis points="hover" labels={WAITS.map((w) => w.label)} series={[{ name: "Waited", color: "bright", values: WAITS.map((w) => w.value) }]} format={(n) => `${Math.round(n)} min`} callout={{ index: 4, label: "Busiest" }} />
        </Panel>
        <Panel title="Patients today" bodyClassName="justify-center">
          <DonutChart thick legend="list" size={150} label="Patients today" center={<><span className="text-display-lg leading-none text-ink tabular-nums">{seenToday + waiting.length + rooms.filter((r) => r.use).length}</span><span className="mt-1 text-caption text-ink-2">today</span></>} segments={[{ name: "Seen", value: seenToday, color: "ink" }, { name: "In a room", value: rooms.filter((r) => r.use).length, color: "bright" }, { name: "Waiting", value: waiting.length, color: "rest" }]} />
        </Panel>
      </div>
    </div>
  );
}
