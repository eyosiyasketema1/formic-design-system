/* Brief
   Reader:   the office manager, looking for one person
   Question: what do they get, and is anything missing?
   Action:   find them, mark them ready
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import { DataTable } from "@/formic/components/DataTable";
import Input from "@/formic/components/Input";
import Button from "@/formic/components/Button";
import { Avatar, Badge } from "@/formic/components/primitives";
import type { Person } from "./data";

const amount = (n: number) => <span className="tabular-nums">{n.toLocaleString("en-US")}</span>;
export default function People({ people, onReady }: { people: Person[]; onReady: (id: string) => void }) {
  const [words, setWords] = useState("");
  const [page, setPage] = useState(1);
  const rows = people.filter((p) => `${p.name} ${p.role}`.toLowerCase().includes(words.trim().toLowerCase()));
  return (
    <div className="flex flex-col gap-3.5">
      <Input type="search" width="w-full sm:w-72" leadingIcon="search" aria-label="Search people" placeholder="Name or job" value={words} onChange={(e) => { setWords(e.target.value); setPage(1); }} />
      <DataTable
        label="People" rows={rows.slice((page - 1) * 12, page * 12)} total={rows.length} pageSize={12} page={page} onPageChange={setPage}
        columns={[
          { key: "name", header: "Name", render: (p) => <span className="flex items-center gap-3"><Avatar name={p.name} size="md" /><span className="truncate font-medium text-ink">{p.name}</span></span> },
          { key: "role", header: "Job", width: "140px" },
          { key: "base", header: "Base", width: "110px", align: "end", render: (p) => amount(p.base) },
          { key: "tax", header: "Tax", width: "100px", align: "end", render: (p) => amount(p.tax) },
          { key: "net", header: "Net pay", width: "120px", align: "end", render: (p) => amount(p.net) },
          { key: "state", header: "State", width: "190px", render: (p) => (p.state === "Ready" ? <Badge tone="green">Ready</Badge> : <Button size="sm" variant="secondary" onClick={() => onReady(p.id)}>{p.state}</Button>) },
        ]}
      />
    </div>
  );
}
