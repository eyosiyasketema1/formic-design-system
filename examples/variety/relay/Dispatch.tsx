/* Brief
   Reader:   the dispatcher at Relay Couriers, all day, on a laptop at the desk and sometimes a phone
   Question: which parcels are late, and which riders are free?
   Action:   give a late parcel to a free rider
   Size:     dashboard
   Register: analytical
   Opening:  board
*/
import Board, { type BoardCard } from "@/formic/components/Board";
import EmptyState from "@/formic/components/EmptyState";
import Panel from "@/formic/components/Panel";
import { BarChart, DonutChart } from "@/formic/components/charts";
import { clock } from "@/formic/components/DayPlan";
import { Avatar, Badge } from "@/formic/components/primitives";
import Assign from "./Assign";
import { DELIVERED_EARLIER, RIDERS, STAGES, lateText, minutesLate, type Parcel } from "./data";

const card = (p: Parcel): BoardCard => {
  const late = minutesLate(p) > 0, delivered = p.stage === "delivered";
  return { id: p.id, title: p.what, detail: `${p.from} to ${p.to}`, badge: late ? lateText(p) : delivered ? "On time" : `Due ${clock(p.due / 60)}`, badgeTone: late && !delivered ? "red" : "neutral", people: p.rider ? [{ name: p.rider }] : undefined };
};
export default function Dispatch({ parcels, onAssign, onMove, onOpen }: { parcels: Parcel[]; onAssign: (id: string, rider: string) => void; onMove: (id: string, to: string) => void; onOpen: (page: "riders" | "today") => void }) {
  const open = parcels.filter((p) => p.stage !== "delivered").sort((a, b) => a.due - b.due);
  const late = open.filter((p) => minutesLate(p) > 0), waiting = open.filter((p) => p.stage === "waiting");
  const free = RIDERS.filter((r) => !open.some((p) => p.rider === r.name));
  const done = parcels.filter((p) => p.stage === "delivered").sort((a, b) => (b.done ?? 0) - (a.done ?? 0));
  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <div className="motion-cards grid gap-3.5 md:grid-cols-2 xl:grid-cols-[5fr_4fr_4fr]">
        <Panel tone="deep" title="Late now" icon="clock" padding="lg" className="md:col-span-2 xl:col-span-1" onOpen={() => onOpen("today")} openLabel="Open the day" bodyClassName="gap-5">
          <p className="text-display-xl leading-none text-ink tabular-nums">{late.length}<span className="text-title"> of {open.length} open</span></p>
          {late.length ? <BarChart fill height={160} shape="capsule" rest="stripes" highlight={0} valuePosition="bar" labels={late.map((p) => p.what.split(" ")[0])} series={[{ name: "Late by", values: late.map(minutesLate) }]} format={(n) => `${n} min`} /> : <EmptyState size="sm" icon="circle-check" title="Nothing is late" />}
        </Panel>
        <Panel title="Free riders" icon="users" onOpen={() => onOpen("riders")} actions={<Badge>{free.length} of {RIDERS.length}</Badge>} bodyClassName="justify-between gap-3">
          {free.length ? free.slice(0, 5).map((r) => (
            <div key={r.name} className="flex items-center gap-3">
              <Avatar name={r.name} size="lg" />
              <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{r.name}</span><span className="block truncate text-caption text-ink-2">Near {r.near}</span></span>
              <Assign rider={r.name} waiting={waiting} onAssign={onAssign} />
            </div>
          )) : <EmptyState size="sm" icon="users" title="Every rider is out" />}
        </Panel>
        <Panel title="Parcels today" icon="package" bodyClassName="justify-center">
          <DonutChart thick legend="list" size={140} label="Parcels today" center={<><span className="text-display-lg leading-none text-ink tabular-nums">{DELIVERED_EARLIER + parcels.length}</span><span className="mt-1 text-caption text-ink-2">today</span></>} segments={[{ name: "Delivered", value: DELIVERED_EARLIER + done.length, color: "ink" }, { name: "On the way", value: open.length - waiting.length, color: "bright" }, { name: "No rider", value: waiting.length, color: "rest" }]} />
        </Panel>
      </div>
      <Board columns={STAGES.map(({ key, title }) => { const list = key === "delivered" ? done : open.filter((p) => p.stage === key); return { key, title, count: list.length + (key === "delivered" ? DELIVERED_EARLIER : 0), cards: list.slice(0, 4).map(card) }; })} onMove={onMove} />
    </div>
  );
}
