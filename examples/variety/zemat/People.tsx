/* Brief
   Reader:   the office manager, looking for one person or one team
   Question: what do they get, and is anything missing?
   Action:   pick a team, clear whoever is held up
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable } from "@/formic/components/DataTable";
import EmptyState from "@/formic/components/EmptyState";
import Input from "@/formic/components/Input";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { compact } from "@/formic/components/charts";
import { Avatar, Badge, IconTile } from "@/formic/components/primitives";
import { PEOPLE, TEAM_LIST, type Person } from "./data";

const amount = (n: number) => <span className="tabular-nums">{n.toLocaleString("en-US")}</span>;
const SIZE = 10;
export default function People({ people, onReady }: { people: Person[]; onReady: (id: string) => void }) {
  const [team, setTeam] = useState("all"), [words, setWords] = useState(""), [page, setPage] = useState(1);
  const held = people.filter((p) => p.state !== "Ready");
  const rows = people.filter((p) => (team === "all" || p.team === team) && `${p.name} ${p.role}`.toLowerCase().includes(words.trim().toLowerCase()));
  const everyone = Math.round(TEAM_LIST.reduce((n, t) => n + t.cost, 0) / PEOPLE.length);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-[4fr_8fr] lg:items-start">
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panel title="Teams" actions={<Badge>Average pay</Badge>}>
          <PickList
            label="Teams" active={team} tone="ink" onPick={(key) => { setTeam(key); setPage(1); }}
            items={[{ key: "all", title: "Everyone", detail: `${people.length} people`, leading: <IconTile icon="users" />, value: compact(everyone) }, ...TEAM_LIST.map((t) => ({ key: t.name, title: t.name, detail: `${t.people} people`, leading: <IconTile icon="layers" />, value: compact(t.average) }))]}
          />
        </Panel>
        <Panel title="Held up" tone="bright" actions={<Badge>{held.length}</Badge>} bodyClassName="gap-3">
          {held.length ? held.slice(0, 5).map((p) => (
            <div key={p.id} className="flex items-center gap-3">
              <Avatar name={p.name} size="lg" />
              <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{p.name}</span><span className="block truncate text-caption text-ink-2">{p.state}</span></span>
              <Button size="sm" variant="secondary" aria-label={`${p.name} is ready`} onClick={() => onReady(p.id)}>Ready</Button>
            </div>
          )) : <EmptyState size="sm" icon="circle-check" title="Everyone is ready" />}
        </Panel>
      </div>
      <Panel title={team === "all" ? "Everyone" : team} bodyClassName="panel-flush" actions={<><Badge>{rows.length}</Badge><Input type="search" size="sm" width="w-40 sm:w-52" leadingIcon="search" aria-label="Search people" placeholder="Name or job" value={words} onChange={(e) => { setWords(e.target.value); setPage(1); }} /></>}>
        <DataTable
          label="People" rows={rows.slice((page - 1) * SIZE, page * SIZE)} total={rows.length} pageSize={SIZE} page={page} onPageChange={setPage}
          empty={<EmptyState size="sm" kind="search" query={words.trim()} />}
          columns={[
            { key: "name", header: "Name", render: (p) => <span className="flex min-w-0 items-center gap-3"><Avatar name={p.name} size="lg" /><span className="min-w-0"><span className="block truncate font-medium text-ink">{p.name}</span><span className="block truncate text-caption text-ink-2">{p.role}</span></span></span> },
            { key: "base", header: "Base", width: "100px", align: "end", render: (p) => amount(p.base) },
            { key: "extra", header: "Overtime", width: "100px", align: "end", render: (p) => (p.extra ? amount(p.extra) : <span className="text-ink-3">None</span>) },
            { key: "net", header: "Net pay", width: "110px", align: "end", render: (p) => <span className="font-medium text-ink">{amount(p.net)}</span> },
            { key: "state", header: "State", width: "150px", render: (p) => <Badge tone={p.state === "Ready" ? "green" : "orange"}>{p.state === "No bank account" ? "No account" : p.state}</Badge> },
          ]}
        />
      </Panel>
    </div>
  );
}
