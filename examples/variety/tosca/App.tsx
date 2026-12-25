/* Brief
   Reader:   the kitchen on a tablet beside the pass, and the owner on a laptop or a phone, during Friday dinner
   Question: which orders are open right now, and which are running late?
   Action:   move an order on, starting with the one that has waited longest
   Size:     app (asked for: "the dashboard for our restaurant"): Kitchen for what is open, All orders for the whole night
   Register: analytical
   Opening:  board (from pick_look: food, Pass)
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import { useToast } from "@/formic/components/Toast";
import AllOrders from "./AllOrders";
import Kitchen from "./Kitchen";
import OrderDrawer from "./OrderDrawer";
import { NOW, ORDERS, STAGES, clock, count, isOpen, moved, overdue, type Stage } from "./data";

export default function App() {
  const toast = useToast();
  const [page, setPage] = useState("kitchen");
  const [orders, setOrders] = useState(ORDERS);
  const [picked, setPicked] = useState<string | null>(null);

  const move = (id: string, to: Stage) => {
    const before = orders.find((o) => o.id === id);
    if (!before) return;
    setOrders((all) => all.map((o) => (o.id === id ? moved(o, to) : o)));
    toast({
      tone: "success",
      title: to === "served" ? `Table ${before.table} served` : `Table ${before.table}: ${STAGES.find((s) => s.key === to)?.title.toLowerCase()}`,
      action: { label: "Undo", onClick: () => setOrders((all) => all.map((o) => (o.id === id ? before : o))) },
    });
  };
  const plate = (id: string, dish: string, plated: boolean) =>
    setOrders((all) => all.map((o) => (o.id === id ? { ...o, dishes: o.dishes.map((d) => (d.name === dish ? { ...d, plated } : d)) } : o)));

  const openCount = orders.filter(isOpen).length;
  const lateCount = orders.filter(overdue).length;
  const kitchen = page === "kitchen";
  return (
    <AppShell
      workspace={{ name: "Tosca", monogram: "T" }}
      user={{ name: "Lucia Ferri", detail: "Owner" }}
      sections={[{ items: [
        { key: "kitchen", label: "Kitchen", icon: "clipboard", count: String(openCount) },
        { key: "orders", label: "All orders", icon: "receipt", count: String(orders.length) },
      ] }]}
      active={page}
      onSelect={setPage}
      title={kitchen ? "Kitchen" : "All orders"}
      caption={kitchen ? `Friday dinner, ${clock(NOW)}` : `${count(orders.length, "order")} tonight, ${lateCount} late`}
    >
      {kitchen ? <Kitchen orders={orders} onMove={move} onOpen={setPicked} /> : <AllOrders orders={orders} onOpen={setPicked} />}
      <OrderDrawer order={orders.find((o) => o.id === picked)} onClose={() => setPicked(null)} onMove={move} onPlate={plate} />
    </AppShell>
  );
}
