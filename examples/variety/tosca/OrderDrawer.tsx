import Button from "@/formic/components/Button";
import Drawer from "@/formic/components/Drawer";
import { MetricRow } from "@/formic/components/StatCard";
import { Badge, Checkbox } from "@/formic/components/primitives";
import { clock, holding, isOpen, standing, waited, type Order, type Stage } from "./data";

/* the one step forward from each stage, in the kitchen's words */
const NEXT: Record<Stage, { to: Stage; label: string } | null> = {
  new: { to: "cooking", label: "Start cooking" },
  cooking: { to: "pass", label: "Plate up" },
  pass: { to: "served", label: "Serve" },
  served: null,
};

export default function OrderDrawer({ order, onClose, onMove, onPlate }: {
  order?: Order;
  onClose: () => void;
  onMove: (id: string, to: Stage) => void;
  onPlate: (id: string, dish: string, plated: boolean) => void;
}) {
  if (!order) return null;
  const next = NEXT[order.stage];
  const { text, tone } = standing(order);
  return (
    <Drawer
      open
      onClose={onClose}
      title={`Table ${order.table}`}
      footer={next && <Button variant="accent" onClick={() => { onMove(order.id, next.to); onClose(); }}>{next.label}</Button>}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-3">
          <Badge tone={tone}>{text}</Badge>
          <p className="text-lead text-ink">{isOpen(order) ? holding(order) : `Served at ${clock(order.served ?? order.placed)}`}</p>
        </div>
        <section aria-label="Dishes" className="flex flex-col gap-3">
          <h3 className="text-body font-medium text-ink">{order.stage === "cooking" ? "Tick what is plated" : "Dishes"}</h3>
          {order.dishes.map((d) => order.stage === "cooking"
            ? <Checkbox key={d.name} checked={d.plated} onChange={(on) => onPlate(order.id, d.name, on)} label={`${d.qty} ${d.name}`} />
            : <p key={d.name} className="text-ink">{d.qty} {d.name}</p>)}
        </section>
        <div>
          <MetricRow label="Ordered" value={clock(order.placed)} />
          <MetricRow label="Wait" value={`${waited(order)} min`} />
          <MetricRow label="Waiter" value={order.waiter} />
        </div>
      </div>
    </Drawer>
  );
}
