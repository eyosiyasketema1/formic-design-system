/* Brief
   Reader:   the front desk, when a doctor finishes a visit
   Question: which room is free, and when is the next one?
   Action:   mark a room free, or fill a free one
   Size:     page (the list behind "which rooms are free")
   Register: analytical
*/
import Button from "@/formic/components/Button";
import DayPlan from "@/formic/components/DayPlan";
import Panel from "@/formic/components/Panel";
import { Badge } from "@/formic/components/primitives";
import { DONE, STARTED, isFree, nextFree, seenToday, timeOf, type Room } from "./clinic";

const KINDS = ["Consulting", "Treatment", "Ultrasound"] as const;
export default function RoomsPage({ now, rooms, onRelease, onSend }: { now: number; rooms: Room[]; onRelease: (room: Room) => void; onSend: () => void }) {
  const free = rooms.filter(isFree), next = nextFree(rooms);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <Panel title="Free now" tone="bright" padding="lg" actions={<Badge>{seenToday} seen today</Badge>} bodyClassName="justify-between gap-6">
        <p className="text-display-xl leading-none font-medium text-ink tabular-nums">{free.length}<span className="text-title"> of {rooms.length}</span></p>
        <div className="flex flex-col gap-2.5">
          {KINDS.map((kind) => <p key={kind} className="flex justify-between text-body"><span className="text-ink-2">{kind}</span><span className="font-medium text-ink">{free.filter((r) => r.kind === kind).map((r) => r.name).join(", ") || "None"}</span></p>)}
        </div>
      </Panel>
      {rooms.map((r) => (
        <Panel key={r.id} title={r.name} actions={<Badge tone={r.use ? (r.id === next?.id ? "orange" : "neutral") : "green"}>{r.use ? (r.use.until === undefined ? "Just sent" : `Until ${timeOf(r.use.until)}`) : "Free"}</Badge>} bodyClassName="justify-between gap-5">
          <div className="min-w-0"><p className="truncate text-title text-ink">{r.use?.patient ?? r.kind}</p><p className="truncate text-body text-ink-2">{r.use?.doctor ?? r.floor}</p></div>
          {r.use ? <Button variant="secondary" fullWidth onClick={() => onRelease(r)}>Mark free</Button> : <Button variant="primary" fullWidth onClick={onSend}>Send someone in</Button>}
        </Panel>
      ))}
      <Panel title="This morning" className="sm:col-span-2 lg:col-span-4">
        <DayPlan
          label="Rooms this morning" from={8} to={12} now={now / 60}
          rows={rooms.map((r) => ({
            key: r.id, name: r.name, detail: r.kind,
            blocks: [
              ...DONE[r.id].map((v, i) => ({ id: `${r.id}-${i}`, title: v.patient, start: v.from / 60, end: v.to / 60 })),
              ...(r.use ? [{ id: `${r.id}-now`, title: r.use.patient, start: (STARTED[r.id] ?? now) / 60, end: (r.use.until ?? now + 30) / 60, tone: "bright" as const }] : []),
            ],
          }))}
        />
      </Panel>
    </div>
  );
}
