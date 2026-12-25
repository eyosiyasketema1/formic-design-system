/* Brief
   Reader:   the front desk at Selam Clinic, standing, between two patients
   Question: who is waiting, and which rooms are free?
   Action:   send the next patient into a free room
   Size:     app (asked for: "a dashboard for Selam Clinic")
   Register: analytical
   Opening:  queue: the waiting list, the patient being handled, the rooms
   No chart: neither question is about a trend or a share
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import EmptyState from "@/formic/components/EmptyState";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { MetricRow } from "@/formic/components/StatCard";
import { Avatar, Badge } from "@/formic/components/primitives";
import { LONG_WAIT, isFree, nextFree, timeOf, waitOf, type Patient, type Room } from "./clinic";

function PatientPanel({ patient, now, rooms, room, onSend }: { patient: Patient; now: number; rooms: Room[]; room?: Room; onSend: (patient: Patient, room: Room) => void }) {
  const wait = waitOf(patient, now);
  const kind = patient.needs.toLowerCase();
  const next = nextFree(rooms, patient.needs);
  const wrongKind = room && room.kind !== patient.needs;
  return (
    <Panel
      title={patient.name}
      caption={`Age ${patient.age}, ${patient.booked === undefined ? "walk-in" : `booked for ${timeOf(patient.booked)}`}`}
      actions={wait > LONG_WAIT ? <Badge tone="orange">Over {LONG_WAIT} min</Badge> : undefined}
      padding="lg"
      bodyClassName="gap-4"
    >
      <MetricRow big leading={<Avatar name={patient.name} size="xl" />} label={`Waiting since ${timeOf(patient.arrived)}`} value={`${wait} min`} />
      <p className="text-lead text-ink">{patient.note}</p>
      <div className="grid gap-x-8 sm:grid-cols-2">
        <div>
          <MetricRow label="Room needed" value={patient.needs} />
          <MetricRow label="Doctor" value={patient.doctor} />
        </div>
        <div className="border-t border-line sm:border-t-0">
          <MetricRow label="Allergies" value={patient.allergies} />
          <MetricRow label="Last visit" value={patient.lastVisit} />
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-md bg-inset p-4">
        <div className="min-w-0">
          <p className="text-lead font-medium text-ink">{room ? room.name : `No ${kind} room is free`}</p>
          <p className="text-body text-ink-2">
            {room
              ? wrongKind ? `${room.kind} room, but this visit needs ${kind}` : `${room.kind}, ${room.floor.toLowerCase()}`
              : next?.use?.until !== undefined ? `${next.name} is free at about ${timeOf(next.use.until)}` : "Pick another room, or wait for one"}
          </p>
        </div>
        <Button variant="accent" icon="send" disabled={!room} onClick={() => room && onSend(patient, room)}>Send in</Button>
      </div>
    </Panel>
  );
}

export default function Dashboard({ now, waiting, rooms, openId, onOpen, onSend }: {
  now: number;
  /** longest wait first */
  waiting: Patient[];
  rooms: Room[];
  /** the patient being handled; the longest wait when empty */
  openId: string | null;
  onOpen: (id: string) => void;
  onSend: (patient: Patient, room: Room) => void;
}) {
  /* a room picked by hand counts only for the patient it was picked for */
  const [pick, setPick] = useState<{ patient: string; room: string } | null>(null);
  const patient = waiting.find((p) => p.id === openId) ?? waiting[0];
  const free = rooms.filter(isFree);
  const busy = rooms.filter((r) => r.use).sort((a, b) => (a.use?.until ?? Infinity) - (b.use?.until ?? Infinity));
  const room = (pick && pick.patient === patient?.id ? free.find((r) => r.id === pick.room) : undefined) ?? free.find((r) => r.kind === patient?.needs);
  const late = waiting.filter((p) => waitOf(p, now) > LONG_WAIT).length;
  const next = nextFree(rooms);

  return (
    <div className="grid gap-3.5 lg:grid-cols-[5fr_7fr] xl:grid-cols-[3fr_6fr_3fr]">
      {patient ? (
        <>
          <Panel title="Waiting" caption={late ? `${late} over ${LONG_WAIT} min` : `Nobody over ${LONG_WAIT} min`}>
            <PickList
              label="Patients waiting, longest first"
              items={waiting.map((p) => ({ key: p.id, title: p.name, detail: p.reason, value: `${waitOf(p, now)} min` }))}
              active={patient.id}
              onPick={onOpen}
              className="flex-1"
            />
          </Panel>
          <PatientPanel patient={patient} now={now} rooms={rooms} room={room} onSend={onSend} />
        </>
      ) : (
        <Panel title="Waiting" className="lg:col-span-2">
          <EmptyState size="sm" icon="circle-check" title="Nobody is waiting" description="The next patient to check in shows up here." className="flex-1" />
        </Panel>
      )}
      <div className="grid min-w-0 gap-3.5 sm:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:grid-cols-1">
        <Panel title="Free rooms" caption={patient && free.length ? `Pick one for ${patient.name.split(" ")[0]}` : undefined}>
          {free.length ? (
            <PickList
              label="Free rooms"
              tone="ink"
              items={free.map((r) => ({ key: r.id, title: r.name, detail: r.kind, leading: null }))}
              active={patient ? room?.id ?? null : null}
              onPick={(id) => patient && setPick({ patient: patient.id, room: id })}
            />
          ) : (
            <EmptyState size="sm" icon="clock" title="No room is free" description={next?.use?.until !== undefined ? `${next.name} is next, at about ${timeOf(next.use.until)}.` : "Mark a room free when its visit ends."} />
          )}
        </Panel>
        {busy.length > 0 && (
          <Panel title="In use" caption="Free again at about">
            {busy.map((r) => <MetricRow key={r.id} label={`${r.name}, ${r.kind.toLowerCase()}`} value={r.use?.until === undefined ? "Just sent" : timeOf(r.use.until)} />)}
          </Panel>
        )}
      </div>
    </div>
  );
}
