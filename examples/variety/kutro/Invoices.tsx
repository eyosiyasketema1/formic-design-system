/* Brief
   Reader:   the accountant, going down the list
   Question: who is late, and by how long?
   Action:   send a reminder
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import Button from "@/formic/components/Button";
import { DataTable } from "@/formic/components/DataTable";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import { Badge, type IconName } from "@/formic/components/primitives";
import { AGES, INVOICES } from "./data";
import Mark from "./Mark";

const ICONS: IconName[] = ["clock", "receipt", "calendar"];
export default function Invoices({ onRemind }: { onRemind: (id: string) => void }) {
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-3">
      {AGES.map((a, i) => (
        <Panel key={a.name} title={a.name} icon={ICONS[i]} tone={i ? "plain" : "deep"} actions={<Badge>{a.rows.length}</Badge>} bodyClassName="justify-between gap-4">
          <Money value={a.value} size="lg" cents={false} />
          <ul className="flex flex-wrap gap-2">{a.rows.map((r) => <li key={r.id} className={`flex h-10 items-center gap-2 rounded-control pr-3 pl-1.5 text-body text-ink-2 ${i ? "bg-inset" : "fill-pane"}`}><Mark name={r.client} size="sm" />{r.client}</li>)}</ul>
        </Panel>
      ))}
      <Panel title="All invoices" icon="receipt" className="md:col-span-3" bodyClassName="panel-flush" actions={<Badge>{INVOICES.length}</Badge>}>
        <DataTable
          label="Invoices" rows={INVOICES}
          actions={(i) => (i.days < 0 ? <Button size="sm" variant="secondary" icon="send" onClick={() => onRemind(i.id)}>Remind</Button> : null)}
          columns={[
            { key: "client", header: "Client", render: (i) => <span className="flex min-w-0 items-center gap-3"><Mark name={i.client} /><span className="min-w-0"><span className="block truncate font-medium text-ink">{i.client}</span><span className="block truncate text-caption text-ink-2">{i.what}</span></span></span> },
            { key: "id", header: "Number", width: "110px", muted: true },
            { key: "due", header: "Due", width: "110px" },
            { key: "days", header: "State", width: "140px", render: (i) => <Badge tone={i.days < 0 ? "red" : undefined}><span className="size-1.5 rounded-full bg-current" />{i.days < 0 ? `${-i.days} days late` : `In ${i.days} days`}</Badge> },
            { key: "amount", header: "Amount", width: "130px", align: "end", render: (i) => <Money value={i.amount} size="row" cents={false} /> },
          ]}
        />
      </Panel>
    </div>
  );
}
