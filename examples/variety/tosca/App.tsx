/* Brief
   Reader:   whoever runs the floor at Tosca during dinner
   Question: which orders are open, which are late, and how is the evening going?
   Action:   open an order and move it on
   Size:     app (asked for: "the dashboard for our restaurant")
   Register: analytical
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import type { AppSidebarSection } from "@/formic/components/AppSidebar";
import { useToast } from "@/formic/components/Toast";
import Bookings from "./Bookings";
import Dashboard from "./Dashboard";
import OrderDrawer from "./OrderDrawer";
import Orders, { type OrderFilter } from "./Orders";
import { NOW, ORDERS, type OpenStage, type Order } from "./data";

type Page = "dashboard" | "orders" | "bookings";
const NAV: AppSidebarSection[] = [{ items: [
  { key: "dashboard", label: "Dashboard", icon: "dashboard" },
  { key: "orders", label: "Orders", icon: "receipt" },
  { key: "bookings", label: "Bookings", icon: "calendar" },
] }];
const TITLES: Record<Page, string> = { dashboard: `Friday dinner, ${NOW}`, orders: "Orders", bookings: "Bookings" };

export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("dashboard");
  const [orders, setOrders] = useState<Order[]>(ORDERS);
  const [filter, setFilter] = useState<OrderFilter>("open");
  const [seated, setSeated] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  const change = (id: string, patch: Partial<Order>) => setOrders((all) => all.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  const move = (id: string, stage: OpenStage) => change(id, { stage });
  const serve = (id: string) => {
    const order = orders.find((o) => o.id === id);
    if (!order) return;
    change(id, { stage: "served", served: NOW });
    setOpenId(null);
    toast({ tone: "success", title: `Table ${order.table} served`, action: { label: "Undo", onClick: () => change(id, { stage: order.stage, served: undefined }) } });
  };
  const seat = (id: string, name: string) => {
    setSeated((all) => [...all, id]);
    toast({ tone: "success", title: `${name} is seated`, action: { label: "Undo", onClick: () => setSeated((all) => all.filter((x) => x !== id)) } });
  };
  const showOrders = (next: OrderFilter) => { setFilter(next); setPage("orders"); };

  return (
    <AppShell workspace={{ name: "Tosca" }} sections={NAV} active={page} onSelect={(key) => setPage(key as Page)} title={TITLES[page]}>
      {page === "dashboard" && (
        <Dashboard orders={orders} onOpenOrder={setOpenId} onMove={move} onServe={serve} onLate={() => showOrders("late")} onOrders={() => showOrders("all")} onBookings={() => setPage("bookings")} />
      )}
      {page === "orders" && <Orders orders={orders} filter={filter} onFilter={setFilter} onOpenOrder={setOpenId} />}
      {page === "bookings" && <Bookings seated={seated} onSeat={seat} />}
      <OrderDrawer order={orders.find((o) => o.id === openId)} onClose={() => setOpenId(null)} onMove={move} onServe={serve} />
    </AppShell>
  );
}
