/* Brief
   Reader:   the office manager, asked what an earlier month cost
   Question: how much was paid, to how many, and what pushed it up?
   Action:   pick a month, take its papers
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import Receipt from "@/formic/components/Receipt";
import { Delta, MetricRow } from "@/formic/components/StatCard";
import { useToast } from "@/formic/components/Toast";
import { BarChart, BarList, LineChart, compact } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import { OVERTIME, PAYDAYS, TEAM_LIST, paydayOf } from "./data";

const FROM = PAYDAYS.length - 12, YEAR = PAYDAYS.slice(FROM), MONTHS = YEAR.map((p) => p.label.slice(0, 3));
const PAPERS = [{ name: "Payslips", kind: "PDF" }, { name: "Bank list", kind: "Excel" }, { name: "Tax form", kind: "PDF" }];
export default function Paydays() {
  const toast = useToast();
  const [at, setAt] = useState(11);
  const one = paydayOf(FROM + at);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Paid in 2026" tone="bright" padding="lg" className="lg:col-span-8" actions={<Badge>Thousand birr</Badge>} bodyClassName="gap-4">
        <Money value={YEAR.reduce((n, p) => n + p.value, 0)} cents={false} />
        <BarChart fill height={230} shape="capsule" rest="stripes" valuePosition="bar" highlight={at} onSelect={setAt} labels={MONTHS} series={[{ name: "Total pay", values: YEAR.map((p) => p.value) }]} format={(n) => String(Math.round(n / 1000))} />
      </Panel>
      <Panel title={one.label} padding="lg" className="lg:col-span-4" actions={<Delta tone={one.change < 0 ? "down" : "up"}>{Math.abs(one.change)}%</Delta>}>
        <Receipt
          total="Total"
          head={<span className="flex items-baseline justify-between gap-3"><span className="text-display-lg leading-none text-ink tabular-nums">{one.people}<span className="ml-1.5 text-lead text-ink-2">people</span></span><span className="text-body text-ink-2 tabular-nums">{compact(one.average)} each</span></span>}
          lines={[{ name: "To the people", value: one.net }, { name: "Income tax", value: one.tax }, { name: "Pension", value: one.pension }]}
        />
      </Panel>

      <Panel title="By team in December" className="md:max-lg:col-span-1 lg:col-span-4"><BarList fill items={TEAM_LIST.map((t) => ({ label: t.name, value: t.cost }))} format={compact} /></Panel>
      <Panel title="Overtime" className="lg:col-span-5" actions={<Badge>Busiest in Sep</Badge>}><LineChart fill height={190} curve="smooth" points="hover" labels={MONTHS} series={[{ name: "Overtime", color: "bright", values: OVERTIME }]} callout={{ index: 8, label: compact(OVERTIME[8]) }} /></Panel>
      <Panel title={`Papers, ${one.label.slice(0, 3)}`} className="lg:col-span-3" bodyClassName="justify-between gap-2">
        {PAPERS.map((p) => <MetricRow key={p.name} icon="receipt" label={p.name} meta={p.kind} value={<Button size="sm" variant="secondary" icon="download" aria-label={`Download the ${p.name.toLowerCase()} for ${one.label}`} onClick={() => toast({ title: `${p.name} for ${one.label} saved` })}>Save</Button>} />)}
      </Panel>
    </div>
  );
}
