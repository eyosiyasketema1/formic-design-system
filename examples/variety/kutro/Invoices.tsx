/* Brief
   Reader:   the accountant, going down the list
   Question: who is late, and by how long?
   Action:   send a reminder
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import Button from "@/formic/components/Button";
import { DataTable } from "@/formic/components/DataTable";
import { Badge } from "@/formic/components/primitives";
import { INVOICES } from "./data";

export default function Invoices({ onRemind }: { onRemind: (id: string) => void }) {
  return (
    <DataTable
      label="Invoices" rows={INVOICES}
      actions={(i) => (i.days < 0 ? <Button size="sm" variant="secondary" onClick={() => onRemind(i.id)}>Remind</Button> : null)}
      columns={[
        { key: "client", header: "Client", render: (i) => <span className="min-w-0"><span className="block truncate font-medium text-ink">{i.client}</span><span className="block truncate text-caption text-ink-2">{i.what}</span></span> },
        { key: "id", header: "Number", width: "110px" },
        { key: "due", header: "Due", width: "110px" },
        { key: "days", header: "State", width: "140px", render: (i) => (i.days < 0 ? <Badge tone="red">{-i.days} days late</Badge> : <Badge>In {i.days} days</Badge>) },
        { key: "amount", header: "Amount", width: "130px", align: "end", render: (i) => <span className="font-medium text-ink tabular-nums">{i.amount.toLocaleString("en-US")}</span> },
      ]}
    />
  );
}
