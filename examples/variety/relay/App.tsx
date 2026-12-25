/* Brief
   Reader:   the dispatcher at Relay Couriers, all day, on a laptop at the desk and sometimes a phone
   Question: which parcels are late, and which riders are free?
   Action:   give a late parcel to a free rider
   Size:     page (asked for: "a dashboard" with two answers, which fit on one screen, so there is no menu)
   Register: analytical
   Opening:  board (parcels by stage, latest first; from pick_look.py, logistics, "Stages")
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import Board, { type BoardCard } from "@/formic/components/Board";
import Button from "@/formic/components/Button";
import { PersonCell } from "@/formic/components/DataTable";
import { clock } from "@/formic/components/DayPlan";
import DropdownMenu from "@/formic/components/DropdownMenu";
import EmptyState from "@/formic/components/EmptyState";
import Panel from "@/formic/components/Panel";
import { MetricRow } from "@/formic/components/StatCard";
import ToastProvider, { useToast } from "@/formic/components/Toast";
import { Badge } from "@/formic/components/primitives";
import { DELIVERED_EARLIER, NOW, PARCELS, RIDERS, type Parcel, type Stage } from "./data";

const STAGES: { key: Stage; title: string }[] = [
  { key: "waiting", title: "No rider yet" },
  { key: "collecting", title: "Collecting" },
  { key: "riding", title: "On the bike" },
  { key: "delivered", title: "Delivered today" },
];

const minutesLate = (p: Parcel) => Math.max(0, (p.done ?? NOW) - p.due);
const lateText = (p: Parcel) => `${minutesLate(p)} min late`;
const route = (p: Parcel) => `${p.from} to ${p.to}${p.rider ? `, with ${p.rider}` : ""}`;

function toCard(p: Parcel, lead: boolean): BoardCard {
  const late = minutesLate(p) > 0;
  const delivered = p.stage === "delivered";
  return {
    id: p.id,
    title: p.what,
    detail: route(p),
    badge: late ? lateText(p) : delivered ? "On time" : `Due ${clock(p.due / 60)}`,
    badgeTone: late && !delivered ? "red" : "neutral",
    people: p.rider ? [{ name: p.rider }] : undefined,
    lead,
  };
}

function Dispatch() {
  const toast = useToast();
  const [parcels, setParcels] = useState(PARCELS);

  const open = parcels.filter((p) => p.stage !== "delivered").sort((a, b) => a.due - b.due);
  const late = open.filter((p) => minutesLate(p) > 0);
  const waiting = open.filter((p) => p.stage === "waiting");
  const free = RIDERS.filter((r) => !open.some((p) => p.rider === r.name));
  const lead = late.find((p) => p.stage === "waiting") ?? late[0];

  /* one change, and the way back from it */
  const change = (id: string, next: Partial<Parcel>, title: string) => {
    const before = parcels.find((p) => p.id === id);
    if (!before) return;
    const put = (value: Partial<Parcel>) => setParcels((all) => all.map((p) => (p.id === id ? { ...p, ...value } : p)));
    put(next);
    toast({ tone: "success", title, action: { label: "Undo", onClick: () => put({ stage: before.stage, rider: before.rider, done: before.done }) } });
  };
  const assign = (id: string, rider: string) => {
    const parcel = parcels.find((p) => p.id === id);
    if (parcel) change(id, { stage: "collecting", rider }, `${rider} has ${parcel.what}`);
  };
  const move = (id: string, to: string) => {
    const parcel = parcels.find((p) => p.id === id);
    const stage = STAGES.find((s) => s.key === to);
    if (!parcel || !stage) return;
    if (!parcel.rider) {
      toast({ tone: "error", title: "Pick a rider first", description: `${parcel.what} stays where it is. Use Assign beside a free rider.` });
      return;
    }
    change(
      id,
      { stage: stage.key, rider: stage.key === "waiting" ? undefined : parcel.rider, done: stage.key === "delivered" ? NOW : undefined },
      `${parcel.what}: ${stage.title.toLowerCase()}`,
    );
  };

  const columns = STAGES.map(({ key, title }) => {
    const cards = key === "delivered"
      ? parcels.filter((p) => p.stage === key).sort((a, b) => (b.done ?? 0) - (a.done ?? 0))
      : open.filter((p) => p.stage === key);
    return {
      key,
      title,
      count: key === "delivered" ? DELIVERED_EARLIER + cards.length : cards.length,
      cards: cards.map((p) => toCard(p, p.id === lead?.id)),
    };
  });

  return (
    <AppShell
      rail="none"
      title="Relay Couriers"
      caption={`${late.length} of ${open.length} parcels are late, ${free.length} of ${RIDERS.length} riders are free, at ${clock(NOW / 60)}`}
    >
      {/* the board scrolls sideways on a small screen, so the late ones come first there */}
      <Panel title={`Late now, ${late.length}`} className="lg:hidden">
        {late.length === 0
          ? <EmptyState size="sm" icon="circle-check" title="Nothing is late" description="Every open parcel still has time." />
          : late.map((p) => (
            <MetricRow key={p.id} label={p.what} detail={p.rider ? `With ${p.rider}` : `No rider yet, ${p.from}`} value={<Badge tone="red">{lateText(p)}</Badge>} />
          ))}
      </Panel>

      <Panel title={`Free riders, ${free.length}`}>
        {free.length === 0
          ? <EmptyState size="sm" icon="users" title="Every rider is out" description="A rider shows up here after their last delivery." />
          : (
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {free.map((r) => (
                <li key={r.name} className="flex min-w-0 items-center justify-between gap-3">
                  <PersonCell name={r.name} detail={`Near ${r.near}`} />
                  <DropdownMenu
                    align="end"
                    menuWidth={280}
                    items={waiting.map((p) => ({ key: p.id, label: `${p.what}, ${minutesLate(p) ? lateText(p) : `due ${clock(p.due / 60)}`}` }))}
                    onSelect={(id) => assign(id, r.name)}
                  >
                    <Button variant="secondary" size="sm" disabled={waiting.length === 0} aria-label={`Assign a parcel to ${r.name}`}>Assign</Button>
                  </DropdownMenu>
                </li>
              ))}
            </ul>
          )}
      </Panel>

      <Board columns={columns} onMove={move} />
    </AppShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Dispatch />
    </ToastProvider>
  );
}
