/* Brief
   Reader:   whoever runs the floor, looking for one table's order
   Question: where is this order, and how long has it been?
   Action:   open the order
   Size:     app (a list page of the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable, IconCell, RowActions, StatusCell, type DataColumn } from "@/formic/components/DataTable";
import EmptyState from "@/formic/components/EmptyState";
import FilterBar from "@/formic/components/FilterBar";
import Input from "@/formic/components/Input";
import Tabs from "@/formic/components/Tabs";
import { isLate, isOpen, orderTotal, stageName, summary, type Order } from "./data";
import { timing } from "./timing";

export type OrderFilter = "open" | "late" | "served" | "all";
const PAGE = 10;
const COLUMNS: DataColumn<Order>[] = [
  { key: "table", header: "Order", render: (o) => <IconCell name={`Table ${o.table}`} detail={summary(o)} /> },
  { key: "server", header: "Server", width: "140px" },
  { key: "sent", header: "Sent", width: "80px", align: "end", render: (o) => <span className="tabular-nums">{o.sent}</span> },
  { key: "stage", header: "Stage", width: "100px", render: (o) => stageName(o.stage) },
  { key: "time", header: "Time", width: "120px", render: (o) => <StatusCell tone={timing(o).tone}>{timing(o).label}</StatusCell> },
  { key: "total", header: "ETB", width: "90px", align: "end", render: (o) => <span className="tabular-nums">{orderTotal(o).toLocaleString("en-US")}</span> },
];

export default function Orders({ orders, filter, onFilter, onOpenOrder }: { orders: Order[]; filter: OrderFilter; onFilter: (f: OrderFilter) => void; onOpenOrder: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const by: Record<OrderFilter, Order[]> = { open: orders.filter(isOpen), late: orders.filter(isLate), served: orders.filter((o) => !isOpen(o)), all: orders };
  const words = query.trim().toLowerCase();
  const found = by[filter].filter((o) => `table ${o.table} ${o.server} ${summary(o)}`.toLowerCase().includes(words));
  /* what waits longest comes first; what is done, latest first */
  const sorted = [...found].sort((a, b) => (filter === "open" || filter === "late" ? a.sent.localeCompare(b.sent) : b.sent.localeCompare(a.sent)));
  const shown = Math.min(page, Math.max(1, Math.ceil(sorted.length / PAGE)));
  const clear = () => { setQuery(""); setPage(1); };
  return (
    <DataTable
      label="Tonight's orders"
      columns={COLUMNS}
      rows={sorted.slice((shown - 1) * PAGE, shown * PAGE)}
      pageSize={PAGE}
      total={sorted.length}
      page={shown}
      onPageChange={setPage}
      actions={(o) => <RowActions onView={() => onOpenOrder(o.id)} />}
      empty={words
        ? <EmptyState size="sm" kind="search" query={query.trim()} action={<Button variant="secondary" size="sm" onClick={clear}>Clear search</Button>} />
        : <EmptyState size="sm" icon="circle-check" title={filter === "late" ? "Nothing is late" : "No orders here"} description={filter === "late" ? "Every open order is inside its time." : "Pick another tab to see the rest of the evening."} />}
      toolbar={
        <FilterBar search={<Input width="w-56" leadingIcon="search" placeholder="Table, server or dish" aria-label="Search orders" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />}>
          <Tabs
            variant="subtle"
            value={filter}
            onChange={(key) => { onFilter(key as OrderFilter); setPage(1); }}
            tabs={[
              { key: "open", label: `Open ${by.open.length}` },
              { key: "late", label: `Late ${by.late.length}` },
              { key: "served", label: `Served ${by.served.length}` },
              { key: "all", label: `All ${by.all.length}` },
            ]}
          />
        </FilterBar>
      }
    />
  );
}
