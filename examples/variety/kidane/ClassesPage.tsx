/* Brief
   Reader:   the head of the school, comparing the four evening classes
   Question: which class has the most pupils behind, and do they turn up?
   Action:   open that class's pupils
   Size:     page (the list behind the class tiles)
   Register: balanced
*/
import Button from "@/formic/components/Button";
import DayPlan from "@/formic/components/DayPlan";
import Panel from "@/formic/components/Panel";
import { HeatGrid, Sparkline } from "@/formic/components/charts";
import { Avatar, Badge, Progress } from "@/formic/components/primitives";
import { CLASSES, EVENINGS, WEEKS, attendanceByWeek, attendanceIn, classQuizAverages, onTrackIn, pupilsIn } from "./data";

const CARDS = CLASSES.map((c) => { const marks = classQuizAverages(c.id), all = pupilsIn(c.id).length, on = onTrackIn(c.id); return { ...c, marks, all, on, behind: all - on, last: marks[marks.length - 1] }; });
const WORST = [...CARDS].sort((a, b) => b.behind / b.all - a.behind / a.all)[0];
export default function ClassesPage({ onOpen }: { onOpen: (classId: string) => void }) {
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
      {CARDS.map((c) => (
        <Panel key={c.id} title={c.name} tone={c.id === WORST.id ? "bright" : "plain"} actions={<Badge>{c.room}</Badge>} bodyClassName="justify-between gap-5">
          <div className="grid grid-cols-[auto_1fr] items-end gap-5">
            <p className="text-display-lg leading-none text-ink tabular-nums">{c.last}<span className="text-title">%</span></p>
            <Sparkline values={c.marks} area={false} smooth />
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="flex justify-between text-body"><span className="text-ink-2">On track</span><span className="font-medium text-ink tabular-nums">{c.on} of {c.all}</span></p>
            <Progress label={`${c.name}, pupils on track`} value={c.on} max={c.all} segments={c.all} tone="ink" />
          </div>
          <div className="flex items-center gap-3">
            <Avatar name={c.teacher} size="lg" />
            <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{c.teacher}</span><span className="block truncate text-caption text-ink-2">{c.days}</span></span>
          </div>
          <Button variant="secondary" fullWidth aria-label={`Open the pupils of ${c.name}`} onClick={() => onOpen(c.id)}>Open pupils</Button>
        </Panel>
      ))}
      <Panel title="Who turned up" className="md:col-span-2" actions={<Badge>Percent of lessons</Badge>}>
        <HeatGrid fill height={230} rows={CLASSES.map((c) => `${c.name}, ${attendanceIn(c.id)}%`)} columns={WEEKS} values={CLASSES.map((c) => attendanceByWeek(c.id))} label="Attendance by class and week" format={(n) => `${Math.round(n)}%`} />
      </Panel>
      <Panel title="Evenings this week" className="md:col-span-2">
        <DayPlan label="Evening lessons this week" from={18} to={21} onPick={(block) => onOpen(block.id.slice(4))} rows={EVENINGS.map((d) => ({ key: d.day, name: d.day, detail: d.day === "Mon" ? "Tonight" : `${d.lessons.length} lessons`, blocks: d.lessons.map((l) => ({ id: `${d.day}-${l.id}`, title: l.name, detail: l.room, start: l.start, end: l.start + 1.25, tone: d.day === "Mon" ? "bright" as const : "plain" as const })) }))} />
      </Panel>
    </div>
  );
}
