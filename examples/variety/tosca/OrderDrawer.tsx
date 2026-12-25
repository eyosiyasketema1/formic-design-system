import Button from "@/formic/components/Button";
import Drawer from "@/formic/components/Drawer";
import { MetricRow } from "@/formic/components/StatCard";
import { Badge } from "@/formic/components/primitives";
import { dueAt, isOpen, lines, orderTotal, stageName, type OpenStage, type Order } from "./data";
import { timing } from "./timing";

const NEXT: Record<OpenStage, { label: string; to?: OpenStage }> = {
  new: { label: "Start cooking", to: "cooking" },
  cooking: { label: "Start plating", to: "plating" },
  plating: { label: "Mark ready", to: "ready" },
  ready: { label: "Mark served" },
};
const money = (n: number) => `ETB ${n.toLocaleString("en-US")}`;

/** one order in full, with the step that moves it on */
export default function OrderDrawer({ order, onClose, onMove, onServe }: { order?: Order; onClose: () => void; onMove: (id: string, stage: OpenStage) => void; onServe: (id: string) => void }) {
  if (!order) return null;
  const next = order.stage === "served" ? undefined : NEXT[order.stage];
  const { label, tone } = timing(order);
  const go = () => (next?.to ? onMove(order.id, next.to) : onServe(order.id));
  return (
    <Drawer open onClose={onClose} title={`Table ${order.table}`} footer={next && <Button variant="accent" onClick={go}>{next.label}</Button>}>
      <div className="flex flex-col gap-6">
        <div>
          <MetricRow label="Stage" value={stageName(order.stage)} />
          <MetricRow label={isOpen(order) ? "Time" : "Took"} value={<Badge tone={tone}>{label}</Badge>} />
          <MetricRow label="Sent" value={order.sent} />
          <MetricRow label={isOpen(order) ? "Due" : "Served"} value={order.served ?? dueAt(order)} />
          <MetricRow label="Guests" value={order.guests} />
          <MetricRow label="Server" value={order.server} />
        </div>
        <div>
          <h3 className="mb-1 text-lead font-medium text-ink">Dishes</h3>
          {lines(order).map((l) => <MetricRow key={l.key} label={`${l.count} × ${l.name}`} value={money(l.amount)} />)}
          <MetricRow label="Total" value={money(orderTotal(order))} />
        </div>
      </div>
    </Drawer>
  );
}
