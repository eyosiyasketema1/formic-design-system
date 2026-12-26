/* Brief
   Reader:   the accountant, checking what was written last
   Question: is each entry paid, and is a receipt missing?
   Action:   find an entry
   Size:     section (the last row of the dashboard)
   Register: balanced
*/
import { useState } from "react";
import { DataTable } from "@/formic/components/DataTable";
import Input from "@/formic/components/Input";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import Tabs from "@/formic/components/Tabs";
import { Badge, Icon } from "@/formic/components/primitives";
import { ENTRIES } from "./data";

const STATES = { Paid: "green", Late: "red", "No receipt": "orange" } as const;
/** the last things written in the books, with a search and in or out */
export default function Entries({ className = "", onOpen }: { className?: string; onOpen: () => void }) {
  const [side, setSide] = useState("all"), [find, setFind] = useState("");
  const rows = ENTRIES.filter((e) => (side === "all" || e.kind === side) && `${e.name} ${e.what} ${e.number}`.toLowerCase().includes(find.toLowerCase()));
  return (
    <Panel
      title="Latest entries" icon="history" className={className} bodyClassName="panel-flush" onOpen={onOpen}
      actions={<><Input size="sm" leadingIcon="search" placeholder="Search" aria-label="Search entries" width="w-32 max-sm:hidden" value={find} onChange={(e) => setFind(e.target.value)} /><Tabs variant="subtle" value={side} onChange={setSide} tabs={[{ key: "all", label: "All" }, { key: "in", label: "In" }, { key: "out", label: "Out" }]} /></>}
    >
      <DataTable
        label="Latest entries" rows={rows} empty="Nothing matches"
        columns={[
          { key: "name", header: "Entry", render: (e) => <span className="flex min-w-0 items-center gap-3"><span aria-hidden className={`shine flex size-9 shrink-0 items-center justify-center rounded-control ${e.kind === "in" ? "tone-1" : "tone-4"}`}><Icon name={e.icon} size={17} strokeWidth={1.8} /></span><span className="min-w-0"><span className="block truncate font-medium text-ink">{e.name}</span><span className="block truncate text-caption text-ink-2">{e.what}</span></span></span> },
          { key: "number", header: "Number", width: "90px", muted: true },
          { key: "state", header: "State", width: "130px", render: (e) => <Badge tone={STATES[e.state]}><span className="size-1.5 rounded-full bg-current" />{e.state}</Badge> },
          { key: "date", header: "Date", width: "80px" },
          { key: "amount", header: "Amount", width: "120px", align: "end", render: (e) => <Money value={e.amount} size="row" cents={false} signed={e.kind === "in"} /> },
        ]}
      />
    </Panel>
  );
}
