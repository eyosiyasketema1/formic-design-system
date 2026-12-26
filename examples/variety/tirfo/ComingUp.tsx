/* Brief
   Reader:   the saver, planning the next months
   Question: what comes in, what goes out, and where does the plan lead?
   Action:   change the monthly amount
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import Slider from "@/formic/components/Slider";
import { useToast } from "@/formic/components/Toast";
import { BarList, LineChart, compact } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import { EVENTS, NEXT_YEAR, PLAN, grown } from "./data";

const YEARS = 5, LABELS = ["Now", ...Array.from({ length: YEARS }, (_, i) => String(2027 + i))];
export default function ComingUp() {
  const toast = useToast();
  const [amount, setAmount] = useState(PLAN.amount), [saved, setSaved] = useState(PLAN.amount);
  const line = grown(amount, YEARS);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="In five years" tone="bright" padding="lg" className="lg:col-span-8" actions={<Badge>8% a year</Badge>} bodyClassName="gap-5">
        <Money value={line[YEARS]} size="xl" cents={false} />
        <LineChart fill height={220} curve="smooth" axis points="hover" tooltip="shared" labels={LABELS} series={[{ name: "With the plan", color: "bright", values: line }, { name: "Without it", style: "dashed", values: grown(0, YEARS) }]} />
      </Panel>
      <Panel title="Monthly plan" padding="lg" className="lg:col-span-4" bodyClassName="justify-between gap-6">
        <div><Money value={amount} cents={false} /><p className="mt-3 flex flex-wrap gap-2"><Badge>On the 1st</Badge><Badge>{PLAN.into}</Badge></p></div>
        <Slider label="Amount a month" min={5000} max={80000} step={1000} value={amount} onChange={setAmount} thickness="thick" formatValue={compact} />
        <dl className="flex flex-col gap-3 text-body">
          {[["You put in", amount * 12 * YEARS], ["It earns", line[YEARS] - line[0] - amount * 12 * YEARS]].map(([name, n]) => <div key={name} className="flex justify-between gap-3"><dt className="text-ink-2">{name}</dt><dd className="font-medium text-ink tabular-nums">{Number(n).toLocaleString("en-US")}</dd></div>)}
        </dl>
        <Button variant="primary" fullWidth disabled={amount === saved} onClick={() => { setSaved(amount); toast({ title: `Plan set to ${compact(amount)} a month` }); }}>Save the plan</Button>
      </Panel>

      <Panel title="Next dates" className="lg:col-span-7" bodyClassName="gap-2">
        {EVENTS.map((e) => {
          const [month, day] = e.when.split(" ");
          return (
            <div key={e.id} className="flex items-center gap-4 rounded-md bg-inset p-2.5 pr-4">
              <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-control bg-surface leading-none"><span className="text-caption text-ink-2">{month}</span><span className="mt-1 text-lead font-medium text-ink">{day}</span></span>
              <span className="min-w-0 flex-1 truncate text-body font-medium text-ink">{e.name}</span>
              <Money value={e.id === "e2" ? -saved : e.amount} size="row" cents={false} signed={e.amount > 0} />
            </div>
          );
        })}
      </Panel>
      <Panel title="Pays out in 2027" className="lg:col-span-5" actions={<Badge>{compact(NEXT_YEAR.reduce((n, h) => n + h.value, 0))}</Badge>}><BarList fill items={NEXT_YEAR} format={compact} /></Panel>
    </div>
  );
}
