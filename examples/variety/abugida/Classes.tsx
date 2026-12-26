/* Brief
   Reader:   the head of the school, before talking to a teacher
   Question: which class is struggling, since when, and with what?
   Action:   pick a class, open its pupils
   Size:     app (the list page behind the dashboard's classes)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import DayPlan from "@/formic/components/DayPlan";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { BarList, LineChart } from "@/formic/components/charts";
import { Avatar, Badge, IconTile } from "@/formic/components/primitives";
import { CLASS_SUMMARIES, SCHOOL_WEEKLY, TIMETABLE, WEEK, classWeekly, weakIn } from "./data";

const WEEKS = Array.from({ length: WEEK }, (_, i) => `W${i + 1}`);
const LOWEST_FIRST = [...CLASS_SUMMARIES].sort((a, b) => a.average - b.average);
export default function Classes({ onOpen }: { onOpen: (classId: string) => void }) {
  const [picked, setPicked] = useState(LOWEST_FIRST[0].id);
  const one = CLASS_SUMMARIES.find((c) => c.id === picked) ?? LOWEST_FIRST[0];
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Classes" icon="language" className="lg:col-span-5 xl:col-span-4" actions={<Badge>Lowest first</Badge>}>
        <PickList className="flex-1" label="Classes, lowest average first" tone="ink" active={picked} onPick={setPicked} items={LOWEST_FIRST.map((c) => ({ key: c.id, title: c.name, detail: c.behind ? `${c.behind} of ${c.pupils.length} behind` : `${c.pupils.length} pupils`, leading: <IconTile icon="users" />, value: `${c.average}%` }))} />
      </Panel>
      <Panel title={one.name} icon="chart-line" tone="deep" padding="lg" className="max-lg:order-first lg:col-span-7 xl:col-span-8" actions={<Button variant="accent" size="sm" onClick={() => onOpen(one.id)}>Open pupils</Button>} bodyClassName="gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="text-display-xl leading-none text-ink tabular-nums">{one.average}<span className="text-title">%</span></p>
          <span className="flex items-center gap-2.5"><Avatar name={one.teacher} size="md" /><span className="text-body font-medium text-ink">{one.teacher}</span><Badge>{one.days}</Badge></span>
        </div>
        <LineChart key={one.id} fill height={190} curve="smooth" floor={false} points="hover" tooltip="shared" labels={WEEKS} series={[{ name: one.name, color: "bright", values: classWeekly(one.id) }, { name: "Whole school", style: "dashed", values: SCHOOL_WEEKLY }]} format={(n) => `${Math.round(n)}%`} />
        <dl className="grid grid-cols-3 gap-2">
          {[["Pupils", one.pupils.length], ["Attendance", `${one.attendance}%`], ["Behind", one.behind]].map(([name, value]) => <div key={name} className="fill-pane min-w-0 rounded-md px-4 py-3"><dt className="truncate text-caption text-ink-2">{name}</dt><dd className="mt-0.5 text-title font-medium tabular-nums">{value}</dd></div>)}
        </dl>
      </Panel>

      <Panel title="Hardest skill" icon="target" className="lg:col-span-4" actions={<Badge>{one.name}</Badge>}><BarList key={one.id} fill items={weakIn(one.pupils)} format={(n) => `${n} ${n === 1 ? "pupil" : "pupils"}`} /></Panel>
      <Panel title="Lessons this week" icon="calendar" className="lg:col-span-8">
        <DayPlan label="Lessons this week" from={16} to={20} rows={TIMETABLE.map((d) => ({ key: d.day, name: d.day, detail: `${d.lessons.length} lessons`, blocks: d.lessons.map((l) => ({ id: l.id, title: l.name, detail: l.teacher.split(" ")[0], start: l.start, end: l.end, tone: l.classId === one.id ? "bright" as const : "plain" as const })) }))} onPick={(block) => setPicked(block.id.split("-")[0])} />
      </Panel>
    </div>
  );
}
