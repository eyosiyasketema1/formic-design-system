/* Brief
   Reader:   whoever runs the floor, looking for one table's order
   Question: where is this order, how long has it been, and is the kitchen slowing down?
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
import Panel from "@/formic/components/Panel";
import { BarList, LineChart } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import { PLATES, PROMISED, TOOK, usualTime, isLate, isOpen, orderTotal, stageName, summary, type Order } from "./data";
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
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Minutes in the kitchen" icon="clock" tone="deep" padding="lg" className="lg:col-span-7" actions={<Badge>{PROMISED} promised</Badge>} bodyClassName="gap-4">
        <p className="text-display-lg leading-none font-medium text-ink tabular-nums">{usualTime}<span className="text-title"> min</span></p>
        <LineChart fill height={150} curve="smooth" floor={false} points="hover" tooltip="shared" legend={false} labels={TOOK.map((t) => t.label)} series={[{ name: "Took", color: "bright", values: TOOK.map((t) => t.value) }, { name: "Promised", style: "dashed", values: TOOK.map(() => PROMISED) }]} format={(n) => `${Math.round(n)} min`} />
      </Panel>
      <Panel title="Plates tonight" icon="star" className="lg:col-span-5" actions={<Badge>{PLATES.reduce((n, p) => n + p.value, 0)}</Badge>}><BarList fill items={PLATES.slice(0, 6)} /></Panel>
      <div className="min-w-0 lg:col-span-12">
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
      </div>
    </div>
  );
}
