/* Brief
   Reader:   the kitchen and the owner, mid-service
   Question: what do we make now, and what is late?
   Action:   move an order to its next stage, or open it to tick off dishes
   Size:     page (the app's first)
   Register: analytical
   Opening:  board (from pick_look: food, Pass)
*/
import Board, { type BoardColumn } from "@/formic/components/Board";
import EmptyState from "@/formic/components/EmptyState";
import Panel from "@/formic/components/Panel";
import { MetricRow, StatStrip } from "@/formic/components/StatCard";
import { BarList } from "@/formic/components/charts";
import { Avatar, Badge } from "@/formic/components/primitives";
import { GOAL, STAGES, count, holding, isOpen, names, oldestFirst, overdue, plates, standing, waited, type Order, type Stage } from "./data";

export default function Kitchen({ orders, onMove, onOpen }: { orders: Order[]; onMove: (id: string, to: Stage) => void; onOpen: (id: string) => void }) {
  const open = orders.filter(isOpen).sort(oldestFirst);
  const served = orders.filter((o) => !isOpen(o));
  const late = open.filter(overdue);
  const average = served.length ? Math.round(served.reduce((sum, o) => sum + waited(o), 0) / served.length) : 0;
  const latest = [...served].sort((a, b) => (b.served ?? 0) - (a.served ?? 0)).slice(0, 3);

  const columns: BoardColumn[] = STAGES.map(({ key, title }) => ({
    key,
    title,
    count: key === "served" ? served.length : undefined,
    cards: (key === "served" ? latest : open.filter((o) => o.stage === key)).map((o) => {
      /* a served order is history: its time stays, its colour goes */
      const { text, tone } = isOpen(o) ? standing(o) : { text: `${waited(o)} min`, tone: "neutral" as const };
      return {
        id: o.id,
        title: `Table ${o.table}`,
        detail: names(o.dishes),
        badge: text,
        badgeTone: tone,
        progress: key === "cooking" ? Math.round((plates(o.dishes.filter((d) => d.plated)) / plates(o.dishes)) * 100) : undefined,
        people: [{ name: o.waiter }],
        lead: o.id === open[0]?.id,
      };
    }),
  }));

  const toCook = new Map<string, number>();
  open.flatMap((o) => o.dishes).filter((d) => !d.plated).forEach((d) => toCook.set(d.name, (toCook.get(d.name) ?? 0) + d.qty));
  const dishes = [...toCook].map(([name, value]) => ({ label: name[0].toUpperCase() + name.slice(1), value })).sort((a, b) => b.value - a.value);
  const left = dishes.reduce((sum, d) => sum + d.value, 0);

  /* Below lg the board scrolls sideways, so the late list comes before it there */
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <StatStrip
        items={[
          { label: "Open orders", display: String(open.length) },
          { label: "Running late", display: String(late.length), tone: late.length ? "down" : "neutral" },
          { label: `Average tonight, goal ${GOAL}`, display: `${average} min` },
        ]}
      />
      <div className="order-2 min-w-0 lg:order-1">
        <Board columns={columns} onMove={(id, to) => onMove(id, to as Stage)} onOpen={onOpen} />
      </div>
      <div className="contents lg:order-2 lg:grid lg:grid-cols-[5fr_7fr] lg:gap-3.5">
        <div className="order-1 min-w-0 lg:order-none">
          <Panel title="Running late" caption={`Over ${GOAL} minutes since the order`}>
            {late.length ? late.map((o) => (
              <MetricRow key={o.id} leading={<Avatar name={o.waiter} size="lg" />} label={`Table ${o.table}`} detail={holding(o)} value={<Badge tone="red">{overdue(o)} min</Badge>} />
            )) : <EmptyState size="sm" icon="circle-check" title="Nothing is late" description={`Every open order is inside ${GOAL} minutes.`} />}
          </Panel>
        </div>
        <div className="order-3 min-w-0 lg:order-none">
          <Panel title="Still to cook" caption={`${count(left, "dish", "dishes")} on open orders`}>
            {dishes.length ? <BarList items={dishes.slice(0, 10)} fill /> : <EmptyState size="sm" icon="circle-check" title="All cooked" description="New orders show up here." />}
          </Panel>
        </div>
      </div>
    </div>
  );
}
