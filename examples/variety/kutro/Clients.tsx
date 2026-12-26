/* Brief
   Reader:   the accountant, before a call with a client
   Question: what did they bring, and how long do they take to pay?
   Action:   read one client
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { DataTable } from "@/formic/components/DataTable";
import { PEOPLE } from "./data";
import Mark from "./Mark";

export default function Clients() {
  return (
    <DataTable
      label="Clients" rows={PEOPLE}
      columns={[
        { key: "name", header: "Client", render: (c) => <span className="flex min-w-0 items-center gap-3"><Mark name={c.name} /><span className="min-w-0"><span className="block truncate font-medium text-ink">{c.name}</span><span className="block truncate text-caption text-ink-2">{c.what}</span></span></span> },
        { key: "wait", header: "Pays in", width: "130px", render: (c) => `${c.wait} days` },
        { key: "open", header: "Open", width: "130px", align: "end", render: (c) => c.open.toLocaleString("en-US") },
        { key: "year", header: "This year", width: "150px", align: "end", render: (c) => <span className="font-medium tabular-nums">{c.year.toLocaleString("en-US")}</span> },
      ]}
    />
  );
}
