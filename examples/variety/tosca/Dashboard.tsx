/* Brief
   Reader:   whoever runs the floor at Tosca during dinner, on a laptop by the pass or a phone
   Question: which orders are open right now, which are late, and how is the evening going?
   Action:   open the late order, move it on, or mark it served
   Size:     app (asked for: "the dashboard for our restaurant")
   Register: analytical
   Opening:  board
*/
import Board, { type BoardCard } from "@/formic/components/Board";
import Button from "@/formic/components/Button";
import Panel from "@/formic/components/Panel";
import { Delta } from "@/formic/components/StatCard";
import { BarChart, DonutChart, LineChart, compact } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import {
  BOOKINGS, NOW, NOW_INDEX, PROMISED, QUARTERS, SALES_LAST_FRIDAY, SALES_TONIGHT, STAGES,
  guestsOf, isLate, isOpen, minutesOver, summary, type OpenStage, type Order,
} from "./data";
import { timing } from "./timing";

export default function Dashboard({ orders, onOpenOrder, onMove, onServe, onLate, onOrders, onBookings }: {
  orders: Order[];
  onOpenOrder: (id: string) => void;
  onMove: (id: string, stage: OpenStage) => void;
  onServe: (id: string) => void;
  onLate: () => void;
  onOrders: () => void;
  onBookings: () => void;
}) {
  const open = orders.filter(isOpen).sort((a, b) => a.sent.localeCompare(b.sent));
  const late = open.filter(isLate);
  const served = guestsOf(orders.filter((o) => !isOpen(o)));
  const waiting = guestsOf(open);
  const toCome = guestsOf(BOOKINGS);
  const sales = SALES_TONIGHT[NOW_INDEX];
  const lastFriday = SALES_LAST_FRIDAY[NOW_INDEX];
  const change = Math.round((sales / lastFriday - 1) * 100);

  const card = (o: Order): BoardCard => {
    const { label, tone } = timing(o);
    return {
      id: o.id,
      title: `Table ${o.table}`,
      detail: summary(o),
      badge: label,
      badgeTone: tone,
      people: [{ name: o.server }],
      action: o.stage === "ready" ? <Button variant="secondary" size="sm" icon="check" className="self-start" onClick={() => onServe(o.id)}>Mark served</Button> : undefined,
    };
  };

  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <div className="motion-cards grid gap-3.5 lg:grid-cols-2 xl:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(16rem,3fr)]">
        <Panel title="Running late" tone="bright" onOpen={onLate} openLabel="Open late orders" className="lg:col-span-2 xl:col-span-1" bodyClassName="gap-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <p className="flex items-baseline gap-2 whitespace-nowrap text-ink">
              <span className="text-display-xl leading-none font-medium tabular-nums">{late.length}</span>
              <span className="text-title">of {open.length} open</span>
            </p>
            <Badge>{PROMISED} min promised</Badge>
          </div>
          {late.length > 0 && (
            <div className="flex min-h-0 flex-1 flex-col">
              <BarChart
                fill
                height={150}
                shape="capsule"
                rest="stripes"
                highlight={0}
                valuePosition="bar"
                labels={late.map((o) => `Table ${o.table}`)}
                series={[{ name: "Late by", values: late.map(minutesOver) }]}
                format={(n) => `${n} min`}
              />
            </div>
          )}
        </Panel>

        <Panel title="Sales tonight" onOpen={onOrders} openLabel="Open tonight's orders" bodyClassName="gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-display-lg leading-none font-medium whitespace-nowrap text-ink tabular-nums"><span className="text-title">ETB </span>{compact(sales)}</p>
            <span className="flex items-center gap-2 text-body text-ink-2">
              <Delta tone={change >= 0 ? "up" : "down"}>{Math.abs(change)}%</Delta>
              vs last Friday
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            <LineChart
              fill
              height={150}
              axis
              curve="smooth"
              points="hover"
              tooltip="shared"
              labels={QUARTERS}
              series={[{ name: "Tonight", color: "bright", values: SALES_TONIGHT }, { name: "Last Friday", style: "dashed", values: SALES_LAST_FRIDAY }]}
              callout={{ index: NOW_INDEX, label: NOW }}
            />
          </div>
        </Panel>

        <Panel title="Guests" onOpen={onBookings} openLabel="Open bookings to come" bodyClassName="justify-center">
          <DonutChart
            thick
            size={140}
            legend="list"
            label="Guests tonight"
            segments={[{ name: "Served", value: served, color: "ink" }, { name: "Waiting", value: waiting, color: "bright" }, { name: "To come", value: toCome, color: "rest" }]}
            center={<><span className="text-display leading-tight font-medium text-ink tabular-nums">{served + waiting + toCome}</span><span className="text-caption text-ink-2">tonight</span></>}
          />
        </Panel>
      </div>

      <Board
        columns={STAGES.map((s) => ({ key: s.key, title: s.title, cards: open.filter((o) => o.stage === s.key).map(card) }))}
        onMove={(id, to) => onMove(id, to as OpenStage)}
        onOpen={onOpenOrder}
      />
    </div>
  );
}
