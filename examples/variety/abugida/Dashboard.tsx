/* Brief
   Reader:   the head of Abugida Academy, in the middle of the term, on a laptop
   Question: how are the pupils doing, and who is falling behind?
   Action:   open a pupil who is behind and book them a catch-up lesson
   Size:     app (asked for: "Make a dashboard for Abugida Academy, my language school")
   Register: analytical
   Opening:  list
*/
import Button from "@/formic/components/Button";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { BarChart, DonutChart, HeatGrid, Sparkline } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import PupilRecord from "./PupilRecord";
import { CLASS_SUMMARIES, PUPILS, RECENT_WEEKS, WEEK, behindIn, countOf, type CatchUps, type Status } from "./data";

const LOWEST = PUPILS.slice(0, 5);
const BEHIND = countOf("Behind");
const BY_WEEK = RECENT_WEEKS.map((week) => behindIn(week));
const CHANGE = BEHIND - behindIn(WEEK - 1);
const WEEK_LABELS = RECENT_WEEKS.map((week) => `W${week}`);
const BY_CLASS = CLASS_SUMMARIES.map((c) => RECENT_WEEKS.map((week) => behindIn(week, c.pupils)));

export default function Dashboard({ chosen, onChoose, catchUps, onBook, onPupils, onClasses }: {
  chosen: string | null;
  onChoose: (id: string) => void;
  catchUps: CatchUps;
  onBook: (id: string) => void;
  onPupils: (status: Status | "all") => void;
  onClasses: () => void;
}) {
  const pupil = LOWEST.find((p) => p.id === chosen) ?? LOWEST[0];
  const booked = catchUps[pupil.id];
  return (
    /* one grid of twelve: 5 and 7, then 4, 3 and 5; the painted card moves to
       the top while the page is a single column */
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-5">
        <Panel title="Help first" onOpen={() => onPupils("Behind")} openLabel="Open every pupil who is behind">
          <PickList
            className="flex-1"
            label="Pupils with the lowest quiz averages"
            tone="ink"
            active={pupil.id}
            onPick={onChoose}
            items={LOWEST.map((p) => ({
              key: p.id,
              title: p.name,
              detail: catchUps[p.id] ? `Catch-up ${catchUps[p.id].slot}` : p.className,
              extra: <span className="block w-16"><Sparkline values={p.quizzes} area={false} smooth /></span>,
              value: `${p.average}%`,
            }))}
          />
        </Panel>
      </div>

      <div className="min-w-0 lg:col-span-7">
        <Panel
          title={pupil.name}
          actions={
            <Button variant={booked ? "secondary" : "accent"} size="sm" onClick={() => onBook(pupil.id)}>
              {booked ? "Change catch-up" : "Book catch-up"}
            </Button>
          }
        >
          <PupilRecord pupil={pupil} catchUp={booked} />
        </Panel>
      </div>

      <div className="min-w-0 max-lg:order-first lg:col-span-6 xl:col-span-4">
        <Panel tone="bright" title="Falling behind" onOpen={() => onPupils("Behind")} openLabel="Open every pupil who is behind">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <span className="text-display-xl leading-none font-medium text-ink tabular-nums">
              {BEHIND}<span className="text-title"> of {PUPILS.length}</span>
            </span>
            <Badge>{CHANGE} more than last week</Badge>
          </div>
          <div className="mt-4 flex min-h-0 flex-1 flex-col">
            <BarChart
              fill
              height={140}
              labels={WEEK_LABELS}
              series={[{ name: "Pupils behind", values: BY_WEEK }]}
              shape="capsule"
              rest="stripes"
              highlight={BY_WEEK.length - 1}
              valuePosition="bar"
            />
          </div>
        </Panel>
      </div>

      <div className="min-w-0 lg:col-span-6 xl:col-span-3">
        <Panel title="All pupils" onOpen={() => onPupils("all")} bodyClassName="justify-center">
          <DonutChart
            thick
            size={136}
            legend="list"
            label="Pupils by how they are doing"
            center={<><span className="text-display leading-none font-medium text-ink tabular-nums">{PUPILS.length}</span><span className="text-caption text-ink-2">pupils</span></>}
            segments={[
              { name: "On track", value: countOf("On track"), color: "rest" },
              { name: "Watch", value: countOf("Watch"), color: "ink" },
              { name: "Behind", value: BEHIND, color: "bright" },
            ]}
          />
        </Panel>
      </div>

      <div className="min-w-0 lg:col-span-12 xl:col-span-5">
        <Panel title="Behind by class" onOpen={onClasses} openLabel="Open the classes">
          <HeatGrid fill rows={CLASS_SUMMARIES.map((c) => c.name)} columns={WEEK_LABELS} values={BY_CLASS} label="Pupils behind, by class and week" />
        </Panel>
      </div>
    </div>
  );
}
