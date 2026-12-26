/* Brief
   Reader:   whoever runs the floor, before the next tables arrive
   Question: who comes next, is their table free in time, and what must we know?
   Action:   seat them
   Size:     app (a list page of the dashboard)
   Register: balanced
*/
import Button from "@/formic/components/Button";
import DayPlan from "@/formic/components/DayPlan";
import EmptyState from "@/formic/components/EmptyState";
import Panel from "@/formic/components/Panel";
import { BarChart } from "@/formic/components/charts";
import { Avatar, Badge } from "@/formic/components/primitives";
import { ARRIVALS, BOOKINGS, TABLES, guestsOf, minutesTo, nowHour } from "./data";

export default function Bookings({ seated, onSeat }: { seated: string[]; onSeat: (id: string, name: string) => void }) {
  const coming = BOOKINGS.filter((b) => !seated.includes(b.id)), next = coming[0], notes = coming.filter((b) => b.note);
  const peak = ARRIVALS.reduce((best, a, i) => (a.guests > ARRIVALS[best].guests ? i : best), 0);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-[4fr_4fr_4fr]">
      <Panel title="Next to arrive" icon="clock" tone="deep" padding="lg" bodyClassName="justify-between gap-6" actions={next && <Badge>Table {next.table}</Badge>}>
        {next ? (
          <>
            <p className="text-display-xl leading-none text-ink tabular-nums">{minutesTo(next.time)}<span className="text-title"> min</span></p>
            <div className="fill-pane flex items-center gap-3 rounded-md p-3">
              <Avatar name={next.name} size="lg" />
              <span className="min-w-0 flex-1"><span className="block truncate text-lead font-medium">{next.name}</span><span className="block truncate text-body text-ink-2">{next.guests} guests at {next.time}</span></span>
              <Button variant="accent" size="sm" onClick={() => onSeat(next.id, next.name)}>Seat</Button>
            </div>
          </>
        ) : <EmptyState size="sm" icon="circle-check" title="Everyone is here" />}
      </Panel>
      <Panel title="Guests to come" icon="users" actions={<Badge>{guestsOf(coming)}</Badge>}>
        <BarChart fill height={180} shape="capsule" rest="stripes" highlight={peak} valuePosition="bar" labels={ARRIVALS.map((a) => a.time)} series={[{ name: "Guests", values: ARRIVALS.map((a) => a.guests) }]} />
      </Panel>
      <Panel title="Good to know" icon="bell" className="md:col-span-2 xl:col-span-1" bodyClassName="gap-2">
        {notes.length ? notes.map((b) => (
          <div key={b.id} className="flex flex-1 items-center gap-3 rounded-md bg-inset px-4 py-2.5">
            <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{b.note}</span><span className="block truncate text-caption text-ink-2">{b.name}, table {b.table}</span></span>
            <span className="text-body font-medium text-ink tabular-nums">{b.time}</span>
          </div>
        )) : <EmptyState size="sm" title="No notes left" />}
      </Panel>
      <Panel title="Tables tonight" icon="calendar" className="md:col-span-2 xl:col-span-3" actions={<Badge>{coming.length} bookings</Badge>}>
        <DayPlan
          label="Tables tonight, who sits now and who comes next" from={19} to={23} now={nowHour} hour12={false}
          rows={TABLES.map((t) => ({
            key: String(t.booking.table), name: `Table ${t.booking.table}`, detail: `${t.booking.guests} ${seated.includes(t.booking.id) ? "seated" : "to come"}`,
            blocks: [
              ...(t.now ? [{ id: `${t.booking.id}-now`, title: `${t.now.guests} at dinner`, start: t.now.from, end: t.now.to }] : []),
              { id: t.booking.id, title: t.booking.name, detail: t.booking.note, start: t.from, end: t.to, tone: seated.includes(t.booking.id) ? "ink" as const : t.booking.id === next?.id ? "bright" as const : "rest" as const },
            ],
          }))}
        />
      </Panel>
    </div>
  );
}
