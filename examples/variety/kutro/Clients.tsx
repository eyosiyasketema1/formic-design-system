/* Brief
   Reader:   the accountant, before a call with a client
   Question: what did they bring, and how long do they take to pay?
   Action:   read one client
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { BarList, compact } from "@/formic/components/charts";
import { DataTable } from "@/formic/components/DataTable";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import { PEOPLE } from "./data";
import Mark from "./Mark";

const year = PEOPLE.reduce((n, c) => n + c.year, 0);
export default function Clients() {
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Income this year" icon="users" tone="deep" padding="lg" className="lg:col-span-7" bodyClassName="justify-between gap-6">
        <Money value={year} size="xl" cents={false} />
        <ul aria-label="Income this year by client" className="flex h-32 items-end gap-2">{PEOPLE.map((c) => <li key={c.id} className="fill-pane flex min-w-0 flex-col justify-between rounded-md p-2.5" style={{ flexGrow: c.year, flexBasis: 0, height: `${45 + (c.year / PEOPLE[0].year) * 55}%` }}><span className="truncate text-body font-medium">{c.name}</span><span className="truncate text-caption tabular-nums text-ink-2">{compact(c.year)}</span></li>)}</ul>
      </Panel>
      <Panel title="Days until they pay" icon="clock" className="lg:col-span-5"><BarList fill items={[...PEOPLE].sort((a, b) => b.wait - a.wait).map((c) => ({ label: c.name, value: c.wait }))} format={(n) => `${n} days`} /></Panel>
      <Panel title="All clients" icon="users" className="lg:col-span-12" bodyClassName="panel-flush">
        <DataTable
          label="Clients" rows={PEOPLE}
          columns={[
            { key: "name", header: "Client", render: (c) => <span className="flex min-w-0 items-center gap-3"><Mark name={c.name} /><span className="min-w-0"><span className="block truncate font-medium text-ink">{c.name}</span><span className="block truncate text-caption text-ink-2">{c.what}</span></span></span> },
            { key: "wait", header: "Pays in", width: "130px", render: (c) => `${c.wait} days` },
            { key: "open", header: "Open", width: "130px", align: "end", render: (c) => <Money value={c.open} size="row" cents={false} /> },
            { key: "year", header: "This year", width: "150px", align: "end", render: (c) => <Money value={c.year} size="row" cents={false} /> },
          ]}
        />
      </Panel>
    </div>
  );
}
