/* Brief
   Reader:   the parent who wants more about one of the three things
   Question: is this one doing its job, and what can I set on it?
   Action:   set how much the battery keeps back and how full the car gets
   Size:     app (asked for: "the solar panels, battery and car charger at their house")
   Register: balanced
   Opening:  split (one tall chart or table, the facts beside it)
*/
import { useState } from "react";
import { DataTable } from "@/formic/components/DataTable";
import { Field } from "@/formic/components/Input";
import Panel from "@/formic/components/Panel";
import Slider from "@/formic/components/Slider";
import { MetricRow } from "@/formic/components/StatCard";
import { BarList, LineChart } from "@/formic/components/charts";
import { BATTERY, CAR, CHARGES, LEVEL, LEVEL_LABELS, ROOF, batteryPercent, carAfter, carExtraKm, carKm, inBattery, kw, kwh, later, made, now, saved, sold, usd, type Charge } from "./data";

const SPLIT = "grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]";

export function PanelsPage() {
  return (
    <div className={SPLIT}>
      <Panel title="Today">
        <MetricRow label="Made" value={kwh(made)} />
        <MetricRow label="Still to come" value={kwh(later.sun)} />
        <MetricRow label="Sold to the grid" value={kwh(sold)} />
        <MetricRow label="Earned by selling" value={usd(saved.soldFor)} />
        <MetricRow label="Not spent on power" value={usd(saved.notBought)} />
        <MetricRow label="Panels working" value="18 of 18" />
      </Panel>
      <Panel title="Which side did the work" caption="kWh since sunrise">
        <BarList fill items={ROOF} format={(n) => n.toFixed(1)} />
      </Panel>
    </div>
  );
}

export function BatteryPage() {
  const [keep, setKeep] = useState(20);
  return (
    <div className={SPLIT}>
      <Panel title="Inside" bodyClassName="justify-between gap-6">
        <div>
          <MetricRow label="Stored" value={`${inBattery.toFixed(1)} of ${kwh(BATTERY.size)}`} />
          <MetricRow label="Filling at" value={kw(now.battery)} />
          <MetricRow label="Free to use" value={kwh(inBattery - (BATTERY.size * keep) / 100)} />
        </div>
        <Field label="Keep for a power cut" hint="The house stops using the battery at this level.">
          <Slider value={keep} onChange={setKeep} min={0} max={60} step={5} showValue formatValue={(v) => `${v}%`} />
        </Field>
      </Panel>
      <Panel title="How full, since midnight">
        <LineChart
          fill
          height={280}
          axis
          curve="smooth"
          points="hover"
          labels={LEVEL_LABELS}
          series={[{ name: "Battery", values: LEVEL.map((v) => Math.round((v / BATTERY.size) * 100)) }]}
          format={(n) => `${Math.round(n)}%`}
          callout={{ index: LEVEL.length - 1, label: `${batteryPercent}% now` }}
        />
      </Panel>
    </div>
  );
}

export function CarPage({ charging }: { charging: boolean }) {
  const [stopAt, setStopAt] = useState(80);
  return (
    <div className={SPLIT}>
      <Panel title="This afternoon" bodyClassName="justify-between gap-6">
        <div>
          <MetricRow label="In the car" value={`${CAR.percent}%, ${carKm} km`} />
          <MetricRow label="Charging at" value={charging ? kw(now.spare) : "Not charging"} />
          <MetricRow label="Spare sun until 6 pm" value={kwh(later.forCar)} />
          <MetricRow label={charging ? "At 6 pm" : "If you charge now"} value={`${carAfter}%, ${carExtraKm} km more`} />
        </div>
        <Field label="Stop at" hint="80% is kinder to the car's battery than 100%.">
          <Slider value={stopAt} onChange={setStopAt} min={60} max={100} step={5} showValue formatValue={(v) => `${v}%`} />
        </Field>
      </Panel>
      <Panel title="Charges this week">
        <DataTable<Charge>
          label="Charges this week"
          columns={[
            { key: "when", header: "Day" },
            { key: "added", header: "Added", align: "end", width: "110px", render: (r) => kwh(r.added) },
            { key: "sun", header: "From the sun", align: "end", width: "130px", render: (r) => `${r.sun}%` },
            { key: "cost", header: "Cost", align: "end", width: "90px", render: (r) => usd(r.cost) },
          ]}
          rows={CHARGES}
        />
      </Panel>
    </div>
  );
}
