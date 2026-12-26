/* Brief
   Reader:   the accountant, closing the year
   Question: what is left after spending, and what is late?
   Action:   remind whoever is late
   Size:     dashboard
   Register: analytical
*/
import BandChart from "@/formic/components/BandChart";
import BlockBars from "@/formic/components/BlockBars";
import Button from "@/formic/components/Button";
import DotGrid from "@/formic/components/DotGrid";
import HalfGauge from "@/formic/components/HalfGauge";
import Money from "@/formic/components/Money";
import MoneyList from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import { ChartLegend, ScatterChart, compact } from "@/formic/components/charts";
import { Delta } from "@/formic/components/StatCard";
import { Badge } from "@/formic/components/primitives";
import { CLIENTS, DAYS, INVOICES, KINDS, MONTHS, NOW, PAID, RUNWAY, SPEND, THEN, change, late, owed, spent } from "./data";

export default function Dashboard({ onRemind, onOpen }: { onRemind: (id: string) => void; onOpen: (page: "invoices" | "spending") => void }) {
  const kept = change(NOW.high - NOW.low, THEN.high - THEN.low), first = late[0];
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-12">
      <Panel title="In and out" padding="lg" className="md:col-span-2 xl:col-span-7" actions={<ChartLegend series={[{ name: "In", color: "bright", values: [] }, { name: "Out", color: "ink", values: [] }]} />} bodyClassName="gap-4">
        <div className="flex items-center gap-3"><Money value={NOW.high - NOW.low} cents={false} /><span className="text-body text-ink-2">left</span><Delta tone={kept < 0 ? "down" : "up"}>{Math.abs(kept)}%</Delta></div>
        <BandChart points={MONTHS} height={250} />
      </Panel>
      <Panel title="Still to come in" tone="bright" padding="lg" className="xl:col-span-5" onOpen={() => onOpen("invoices")} bodyClassName="justify-between gap-5">
        <Money value={owed} size="xl" cents={false} />
        <div className="flex flex-col gap-2">
          {late.map((i) => (
            <div key={i.id} className="flex min-h-14 items-center gap-3 rounded-md bg-inset px-4 py-2">
              <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{i.client}</span><span className="block truncate text-caption text-ink-2">{-i.days} days late</span></span>
              <span className="text-lead font-medium text-ink tabular-nums">{compact(i.amount)}</span>
              <Button size="sm" variant="primary" onClick={() => onRemind(i.id)}>Remind</Button>
            </div>
          ))}
        </div>
        <p className="flex items-center gap-2 text-body text-ink-2"><Badge>{first.client}</Badge>has waited longest</p>
      </Panel>
      <Panel title="Income by client" padding="lg" className="md:col-span-2 xl:col-span-5" bodyClassName="gap-5">
        <div className="flex items-center gap-3"><Money value={NOW.high} cents={false} /><Delta tone="up">{change(NOW.high, THEN.high)}%</Delta></div>
        <BlockBars label="December income by client" bars={CLIENTS} height={230} />
      </Panel>
      <Panel title="Spending by day" padding="lg" className="md:col-span-2 xl:col-span-7" actions={<Badge>{compact(spent)} in 3 weeks</Badge>} onOpen={() => onOpen("spending")}>
        <DotGrid label="Spending by day" columns={DAYS.map((d) => d.short)} names={DAYS.map((d) => d.full)} rows={KINDS} values={SPEND} start={DAYS.length - 2} />
      </Panel>
      <Panel title="Months covered" padding="lg" className="xl:col-span-4" bodyClassName="justify-center gap-3">
        <HalfGauge percent={(RUNWAY.months / RUNWAY.goal) * 100} label="of three months of spending" center={<><span className="text-display-lg leading-none text-ink">{RUNWAY.months.toFixed(1)}</span><span className="mt-1 text-caption text-ink-2">of {RUNWAY.goal} months</span></>} />
      </Panel>
      <Panel title="Size and wait" padding="lg" className="xl:col-span-4"><ScatterChart points={PAID} xLabel="Days to pay" yLabel="Amount" sizeLabel="Thousand" formatX={(n) => `${n}d`} formatY={compact} legend={false} height={210} /></Panel>
      <Panel title="Next in" padding="lg" className="md:col-span-2 xl:col-span-4" onOpen={() => onOpen("invoices")}>
        <MoneyList label="Invoices not yet due" cents={false} rows={INVOICES.filter((i) => i.days > 0).map((i) => ({ id: i.id, name: i.client, detail: i.due, amount: i.amount }))} />
      </Panel>
    </div>
  );
}
