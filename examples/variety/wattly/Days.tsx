/* Brief
   Reader:   the parent who opened "Last 7 days" or "Saved today"
   Question: which days did we need the grid, and what did the sun save us?
   Action:   pick a day and read it
   Size:     app (asked for: "a dashboard for Wattly")
   Register: analytical
*/
import { useState } from "react";
import Panel from "@/formic/components/Panel";
import { Delta, MetricRow } from "@/formic/components/StatCard";
import { BarChart, BarList, LineChart } from "@/formic/components/charts";
import { Badge, Icon } from "@/formic/components/primitives";
import { BY_WEATHER, DAYS, boughtAll, dollars, extraOf, one, savedAll, savedOf, signed } from "./data";

const DATES = DAYS.map((d) => d.id.slice(3)), CLOUD = { Sunny: "sun", Mixed: "sun", Cloudy: "cloud", Rain: "cloud" } as const;
export default function Days() {
  const [at, setAt] = useState(DAYS.findIndex((d) => d.weather === "Rain"));
  const day = DAYS[at], extra = extraOf(day);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Made by day" tone="bright" padding="lg" className="lg:col-span-8" actions={<Badge>13 to 26 June</Badge>}>
        <BarChart fill height={260} valuePosition="bar" shape="capsule" rest="stripes" highlight={at} onSelect={setAt} labels={DATES} series={[{ name: "Made", values: DAYS.map((d) => d.made) }]} format={(n) => String(Math.round(n))} />
      </Panel>
      <Panel title={day.day} padding="lg" className="lg:col-span-4" actions={<Badge><Icon name={CLOUD[day.weather as keyof typeof CLOUD]} size={14} />{day.weather}</Badge>} bodyClassName="justify-between gap-4">
        <div className="flex items-end justify-between gap-3">
          <p className="text-display-xl leading-none font-medium text-ink tabular-nums">{one(day.made)}<span className="text-title"> kWh</span></p>
          <Delta tone={extra < 0 ? "down" : "up"}>{signed(extra)}</Delta>
        </div>
        <div>
          {[["Used", day.used], ["Bought", day.bought], ["Sold", day.sold]].map(([name, n]) => <MetricRow key={name} label={String(name)} value={one(Number(n))} progress={Number(n) / 41.2} progressLayout="under" />)}
          <MetricRow label="Saved" value={dollars(savedOf(day))} />
        </div>
      </Panel>

      <Panel title="Saved in two weeks" className="lg:col-span-5" actions={<Badge>{dollars(savedAll)}</Badge>}>
        <LineChart fill height={190} curve="smooth" points="hover" labels={DATES} series={[{ name: "Saved", color: "bright", values: DAYS.map((d) => Math.round(savedOf(d) * 100) / 100) }]} format={(n) => `$${n.toFixed(0)}`} />
      </Panel>
      <Panel title="A usual day" className="lg:col-span-4" actions={<Badge>kWh</Badge>}><BarList fill items={BY_WEATHER.map((w) => ({ label: `${w.name}, ${w.days} ${w.days === 1 ? "day" : "days"}`, value: w.value }))} format={one} /></Panel>
      <Panel title="Needed the grid" className="lg:col-span-3" actions={<Badge>{one(boughtAll)} kWh</Badge>} bodyClassName="justify-between">
        {[...DAYS].sort((a, b) => b.bought - a.bought).slice(0, 5).map((d) => <MetricRow key={d.id} icon={CLOUD[d.weather as keyof typeof CLOUD]} label={d.day.replace(" June", "")} value={one(d.bought)} />)}
      </Panel>
    </div>
  );
}
