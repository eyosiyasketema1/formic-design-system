/* Brief
   Reader:   the accountant, going down the list
   Question: who is late, by how long, and is that usual for them?
   Action:   send a reminder
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable } from "@/formic/components/DataTable";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import Tabs from "@/formic/components/Tabs";
import { BarList, ScatterChart, compact } from "@/formic/components/charts";
import { Badge, type IconName } from "@/formic/components/primitives";
import { AGES, INVOICES, PAID, PEOPLE, SETTLED } from "./data";
import Mark from "./Mark";

const ICONS: IconName[] = ["clock", "receipt", "calendar"];
type Row = { id: string; client: string; what: string; due: string; amount: number; days?: number; took?: number };
const ALL: Row[] = [...INVOICES, ...SETTLED];
export default function Invoices({ onRemind }: { onRemind: (id: string) => void }) {
  const [view, setView] = useState("open");
  const rows = ALL.filter((i) => view === "all" || (view === "open") === (i.days !== undefined));
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-6">
      {AGES.map((a, i) => (
        <Panel key={a.name} title={a.name} icon={ICONS[i]} tone={i ? "plain" : "deep"} className="md:col-span-2" actions={<Badge>{a.rows.length}</Badge>} bodyClassName="justify-between gap-4">
          <Money value={a.value} size="lg" cents={false} />
          <ul className="flex flex-wrap gap-2">{a.rows.map((r) => <li key={r.id} className={`flex h-10 items-center gap-2 rounded-control pr-3 pl-1.5 text-body text-ink-2 ${i ? "bg-inset" : "fill-pane"}`}><Mark name={r.client} size="sm" />{r.client}</li>)}</ul>
        </Panel>
      ))}
      <Panel title="Larger ones take longer" icon="chart" className="md:col-span-4" actions={<Badge>30 paid</Badge>}>
        <ScatterChart height={230} legend={false} points={PAID.map((p) => ({ ...p, x: p.y, y: p.x }))} xLabel="Amount" yLabel="Days to pay" formatX={(n) => compact(n)} formatY={(n) => `${n} days`} />
      </Panel>
      <Panel title="Usual wait" icon="clock" className="md:col-span-2"><BarList fill items={[...PEOPLE].sort((a, b) => b.wait - a.wait).map((c) => ({ label: c.name, value: c.wait }))} format={(n) => `${n} days`} /></Panel>
      <Panel title="Invoices" icon="receipt" className="md:col-span-6" bodyClassName="panel-flush" actions={<Tabs variant="subtle" value={view} onChange={setView} tabs={[{ key: "open", label: `Open ${INVOICES.length}` }, { key: "paid", label: `Paid ${SETTLED.length}` }, { key: "all", label: "All" }]} />}>
        <DataTable
          label="Invoices" rows={rows}
          actions={(i) => (i.days !== undefined && i.days < 0 ? <Button size="sm" variant="secondary" icon="send" onClick={() => onRemind(i.id)}>Remind</Button> : null)}
          columns={[
            { key: "client", header: "Client", render: (i) => <span className="flex min-w-0 items-center gap-3"><Mark name={i.client} /><span className="min-w-0"><span className="block truncate font-medium text-ink">{i.client}</span><span className="block truncate text-caption text-ink-2">{i.what}</span></span></span> },
            { key: "id", header: "Number", width: "110px", muted: true },
            { key: "due", header: "Due", width: "110px" },
            { key: "days", header: "State", width: "160px", render: (i) => <Badge tone={i.days === undefined ? "green" : i.days < 0 ? "red" : undefined}><span className="size-1.5 rounded-full bg-current" />{i.days === undefined ? `Paid in ${i.took} days` : i.days < 0 ? `${-i.days} days late` : `In ${i.days} days`}</Badge> },
            { key: "amount", header: "Amount", width: "130px", align: "end", render: (i) => <Money value={i.amount} size="row" cents={false} /> },
          ]}
        />
      </Panel>
    </div>
  );
}
