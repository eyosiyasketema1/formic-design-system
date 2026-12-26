/* Brief
   Reader:   the dispatcher, at the end of a shift, or the owner asking how the day went
   Question: are we on time, and where do we lose it?
   Action:   put a second rider where it is slow
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import Panel from "@/formic/components/Panel";
import { Delta } from "@/formic/components/StatCard";
import { BarChart, BarList, Gauge, LineChart } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import { BY_AREA, BY_HOUR, ON_TIME } from "./data";

const done = BY_HOUR.reduce((n, h) => n + h.done, 0), late = BY_HOUR.reduce((n, h) => n + h.late, 0), share = Math.round(((done - late) / done) * 100);
const busiest = BY_HOUR.reduce((best, h, i) => (h.done > BY_HOUR[best].done ? i : best), 0);
export default function Today() {
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Delivered by hour" icon="chart" tone="deep" padding="lg" className="lg:col-span-8" actions={<Badge>Busiest at {BY_HOUR[busiest].label}</Badge>} bodyClassName="gap-5">
        <p className="text-display-xl leading-none text-ink tabular-nums">{done}<span className="text-title"> parcels</span></p>
        <BarChart fill height={200} shape="capsule" rest="stripes" highlight={busiest} valuePosition="bar" labels={BY_HOUR.map((h) => h.label)} series={[{ name: "Delivered", values: BY_HOUR.map((h) => h.done) }]} />
      </Panel>
      <Panel title="On time" icon="target" className="lg:col-span-4" bodyClassName="justify-between gap-5">
        <Gauge shape="fan" percent={share} label="of parcels came on time" center={<><span className="text-display-lg leading-none text-ink tabular-nums">{share}%</span><span className="mt-1 text-caption text-ink-2">today</span></>} />
        <dl className="grid grid-cols-2 gap-2">{[["On time", done - late], ["Late", late]].map(([name, n]) => <div key={name} className="rounded-md bg-inset px-4 py-3"><dt className="text-caption text-ink-2">{name}</dt><dd className="mt-0.5 text-title font-medium text-ink tabular-nums">{n}</dd></div>)}</dl>
      </Panel>
      <Panel title="Minutes to the door" icon="map-pin" className="lg:col-span-6"><BarList fill items={BY_AREA} format={(n) => `${n} min`} /></Panel>
      <Panel title="On time this week" icon="chart-line" className="lg:col-span-6" actions={<Delta tone="down">{ON_TIME[3].value - ON_TIME[4].value}%</Delta>}><LineChart fill axis height={210} curve="smooth" floor={false} points="hover" labels={ON_TIME.map((d) => d.label)} series={[{ name: "On time", color: "bright", values: ON_TIME.map((d) => d.value) }]} format={(n) => `${Math.round(n)}%`} /></Panel>
    </div>
  );
}
