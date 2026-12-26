/* Brief
   Reader:   the parent who opened "Biggest users"
   Question: what is running now, and what should wait for the sun?
   Action:   turn something off, or move it to a sunny hour
   Size:     app (asked for: "a dashboard for Wattly")
   Register: analytical
*/
import { useState } from "react";
import DayPlan from "@/formic/components/DayPlan";
import Panel from "@/formic/components/Panel";
import { DonutChart } from "@/formic/components/charts";
import { Badge, IconTile, Switch, type IconName } from "@/formic/components/primitives";
import { JOBS, RUNS, SUN, devices, madeNow, one, usedToday } from "./data";

const ICONS: Record<string, IconName> = { heat: "sun", car: "bolt", oven: "home", fridge: "package", washer: "retry", dishes: "retry", screens: "video", lights: "sun", router: "bolt" };
const COLORS = ["bright", "ink", 3, "rest"] as const;
export default function Devices({ charging, onCharging }: { charging: boolean; onCharging: (on: boolean) => void }) {
  const all = devices(charging);
  const [on, setOn] = useState(all.filter((d) => d.now > 0 && d.id !== "car").map((d) => d.id));
  const isOn = (id: string) => (id === "car" ? charging : on.includes(id));
  const flip = (id: string) => (id === "car" ? onCharging(!charging) : setOn((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])));
  const now = all.reduce((n, d) => n + (isOn(d.id) ? RUNS[d.id] : 0), 0);
  const rooms = [...new Set(all.map((d) => d.room))].map((name) => ({ name, value: all.filter((d) => d.room === name).reduce((n, d) => n + d.today, 0) })).sort((a, b) => b.value - a.value);
  const rest = rooms.slice(3).reduce((n, r) => n + r.value, 0);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Running now" tone="bright" padding="lg" className="lg:col-span-4" bodyClassName="justify-between gap-6" actions={<Badge>{all.filter((d) => isOn(d.id)).length} on</Badge>}>
        <p className="text-display-xl leading-none font-medium text-ink tabular-nums">{one(now)}<span className="text-title"> kW</span></p>
        <div>
          <div aria-hidden className="flex h-20 gap-1">{all.filter((d) => isOn(d.id)).map((d, i) => <span key={d.id} className={`min-w-2 rounded-sm ${i % 2 ? "fill-stripes" : "bg-ink"}`} style={{ flexGrow: RUNS[d.id], flexBasis: 0 }} />)}</div>
          <p className="mt-3 flex justify-between text-body text-ink-2"><span>The panels give</span><span className="font-medium text-ink tabular-nums">{one(madeNow)} kW</span></p>
        </div>
      </Panel>
      <Panel title="All devices" className="lg:col-span-8" actions={<Badge>{one(usedToday)} kWh today</Badge>}>
        <ul className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {all.map((d) => (
            <li key={d.id} className="flex min-h-20 items-center gap-3 rounded-md bg-inset px-4">
              <IconTile icon={ICONS[d.id]} />
              <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{d.name}</span><span className="block truncate text-caption text-ink-2 tabular-nums">{one(d.today)} kWh</span></span>
              <Switch label={d.name} on={isOn(d.id)} onToggle={() => flip(d.id)} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Best time to run it" className="lg:col-span-8" actions={<Badge>Sun until {SUN.to - 12} pm</Badge>}>
        <DayPlan label="When to run each device today" from={14} to={24} now={14} rows={JOBS.map((j) => ({ key: j.id, name: j.name, detail: j.sun ? "On the sun" : "On the battery", blocks: [{ id: j.id, title: j.id === "car" && charging ? "Moved to now" : j.sun ? "Free power" : "Planned", start: j.id === "car" && charging ? 14 : j.start, end: j.id === "car" && charging ? 16.5 : j.end, tone: j.sun || (j.id === "car" && charging) ? "bright" as const : "rest" as const }] }))} />
      </Panel>
      <Panel title="By room today" className="lg:col-span-4" bodyClassName="justify-center">
        <DonutChart thick legend="list" size={150} label="Power used today, by room" format={one} center={<><span className="text-heading font-medium text-ink tabular-nums">{one(usedToday)}</span><span className="text-caption text-ink-2">kWh</span></>} segments={[...rooms.slice(0, 3), { name: "Others", value: rest }].map((r, i) => ({ ...r, color: COLORS[i] }))} />
      </Panel>
    </div>
  );
}
