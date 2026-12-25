/* Brief
   Reader:   the owner, on a laptop or a phone
   Question: how did each order of tonight go, and which took too long?
   Action:   open an order
   Size:     page (tonight's orders, served ones included)
   Register: analytical
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable, RowActions, StatusCell } from "@/formic/components/DataTable";
import EmptyState from "@/formic/components/EmptyState";
import FilterBar from "@/formic/components/FilterBar";
import Input from "@/formic/components/Input";
import Tabs from "@/formic/components/Tabs";
import { STAGES, clock, isOpen, names, oldestFirst, overdue, standing, waited, type Order } from "./data";

const PAGE = 10;
const VIEWS: { key: string; label: string; test: (o: Order) => boolean }[] = [
  { key: "all", label: "All", test: () => true },
  { key: "open", label: "Open", test: isOpen },
  { key: "late", label: "Late", test: (o) => overdue(o) > 0 },
  { key: "served", label: "Served", test: (o) => !isOpen(o) },
];
const stageName = (o: Order) => (isOpen(o) ? STAGES.find((s) => s.key === o.stage)?.title : `Served ${clock(o.served ?? o.placed)}`);

export default function AllOrders({ orders, onOpen }: { orders: Order[]; onOpen: (id: string) => void }) {
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const words = query.trim().toLowerCase();
  const test = VIEWS.find((v) => v.key === view)?.test ?? (() => true);
  const found = orders
    .filter((o) => test(o) && (!words || `table ${o.table} ${o.waiter} ${names(o.dishes)}`.toLowerCase().includes(words)))
    .sort((a, b) => oldestFirst(b, a));
  const clear = () => { setQuery(""); setView("all"); setPage(1); };

  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <FilterBar search={<Input aria-label="Search orders" type="search" leadingIcon="search" placeholder="Table, dish or waiter" width="w-56" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />}>
        <Tabs variant="subtle" tabs={VIEWS.map((v) => ({ key: v.key, label: `${v.label} ${orders.filter(v.test).length}` }))} value={view} onChange={(key) => { setView(key); setPage(1); }} />
      </FilterBar>
      <DataTable
        label="Tonight's orders"
        rows={found.slice((page - 1) * PAGE, page * PAGE)}
        total={found.length}
        pageSize={PAGE}
        page={page}
        onPageChange={setPage}
        onRowClick={(o) => onOpen(o.id)}
        actions={(o) => <RowActions onView={() => onOpen(o.id)} />}
        empty={<EmptyState size="sm" kind={words ? "search" : "filter"} query={query} action={<Button variant="secondary" onClick={clear}>Show all</Button>} />}
        columns={[
          { key: "table", header: "Table", width: "7rem", render: (o) => <span className="font-medium">Table {o.table}</span> },
          { key: "dishes", header: "Dishes", render: (o) => names(o.dishes) },
          { key: "waiter", header: "Waiter", width: "9rem" },
          { key: "stage", header: "Stage", width: "9rem", render: stageName },
          { key: "placed", header: "Ordered", width: "6rem", align: "end", render: (o) => <span className="tabular-nums">{clock(o.placed)}</span> },
          { key: "waited", header: "Wait", width: "6rem", align: "end", render: (o) => <span className="tabular-nums">{waited(o)} min</span> },
          { key: "standing", header: "Goal", width: "8rem", render: (o) => { const s = standing(o); return overdue(o) || isOpen(o) ? <StatusCell tone={s.tone}>{s.text}</StatusCell> : <StatusCell tone="green">On time</StatusCell>; } },
        ]}
      />
    </div>
  );
}
