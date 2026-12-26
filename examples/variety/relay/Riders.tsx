/* Brief
   Reader:   the dispatcher, sharing the work out
   Question: who is out, until when, and who has done the most already?
   Action:   give a free rider a parcel
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import DayPlan from "@/formic/components/DayPlan";
import EmptyState from "@/formic/components/EmptyState";
import Panel from "@/formic/components/Panel";
import { BarList } from "@/formic/components/charts";
import { Avatar, Badge } from "@/formic/components/primitives";
import Assign from "./Assign";
import { NOW, RIDERS, type Parcel } from "./data";

const hour = NOW / 60;
export default function Riders({ parcels, onAssign }: { parcels: Parcel[]; onAssign: (id: string, rider: string) => void }) {
  const open = parcels.filter((p) => p.stage !== "delivered"), waiting = open.filter((p) => p.stage === "waiting").sort((a, b) => a.due - b.due);
  const holds = (name: string) => open.filter((p) => p.rider === name), free = RIDERS.filter((r) => !holds(r.name).length);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Free now" icon="users" tone="deep" padding="lg" className="lg:col-span-7" actions={<Badge>{waiting.length} without a rider</Badge>} bodyClassName="gap-5">
        <p className="text-display-xl leading-none text-ink tabular-nums">{free.length}<span className="text-title"> of {RIDERS.length}</span></p>
        {free.length ? (
          <ul className="grid flex-1 content-end gap-2 sm:grid-cols-2">
            {free.map((r) => (
              <li key={r.name} className="fill-pane flex min-w-0 items-center gap-3 rounded-md p-3">
                <Avatar name={r.name} size="lg" />
                <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium">{r.name}</span><span className="block truncate text-caption text-ink-2">Near {r.near}</span></span>
                <Assign rider={r.name} waiting={waiting} onAssign={onAssign} />
              </li>
            ))}
          </ul>
        ) : <EmptyState size="sm" title="Every rider is out" />}
      </Panel>
      <Panel title="Delivered today" icon="package" className="lg:col-span-5" actions={<Badge>{RIDERS.reduce((n, r) => n + r.done, 0)}</Badge>}><BarList fill items={[...RIDERS].sort((a, b) => b.done - a.done).map((r) => ({ label: r.name, value: r.done }))} /></Panel>
      <Panel title="Trips today" icon="map-pin" className="lg:col-span-12" actions={<Badge>{RIDERS.reduce((n, r) => n + r.km, 0)} km</Badge>}>
        <DayPlan label="Trips today by rider" from={11} to={16} now={hour} rows={RIDERS.map((r) => ({ key: r.name, name: r.name.split(" ")[0], detail: holds(r.name).length ? `${r.km} km` : "Free", person: true, blocks: r.trips.filter((t) => t[2] > 11).map(([title, start, end], i) => ({ id: `${r.name}-${i}`, title, start, end, tone: end > hour ? "bright" as const : "plain" as const })) }))} />
      </Panel>
    </div>
  );
}
