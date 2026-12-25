import Button from "@/formic/components/Button";
import { DataTable } from "@/formic/components/DataTable";
import { LevelTile } from "@/formic/components/LevelTile";
import Panel from "@/formic/components/Panel";
import { MetricRow } from "@/formic/components/StatCard";
import { useToast } from "@/formic/components/Toast";
import { BarChart } from "@/formic/components/charts";
import { Progress } from "@/formic/components/primitives";
import type { PupilFilter } from "./Pupils";
import { pupilColumns } from "./columns";
import { BEHIND, CAME, CLASSES, LEAD, LESSONS, PUPILS } from "./school";

/* Brief
   Reader:   the head of Kidane Language School, before the evening classes
   Question: how are the pupils doing, and which class and which pupils need me first?
   Action:   open the class that is behind, and message the pupils who are falling behind
   Size:     app
   Register: analytical
   Opening:  tiles (from pick_look: education, Course shelf)
*/
export default function Overview({ onShow }: { onShow: (next: Partial<PupilFilter>) => void }) {
  const toast = useToast();
  const onTrack = PUPILS.length - BEHIND.length;
  const low = CAME.indexOf(Math.min(...CAME));
  const [first, second, last] = CLASSES.filter((c) => c.key !== LEAD.key);
  const tile = (c: (typeof CLASSES)[number]) => (
    <LevelTile label={c.name} value={c.onTrack} max={c.size} caption={`${c.onTrack} of ${c.size}, ${c.room}`} onPress={() => onShow({ course: c.key })} className="min-h-56" />
  );
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <LevelTile
        label={LEAD.name}
        value={LEAD.onTrack}
        max={LEAD.size}
        tone="bright"
        caption={`${LEAD.onTrack} of ${LEAD.size} on track, ${LEAD.room} at ${LEAD.starts}`}
        onPress={() => onShow({ course: LEAD.key })}
        className="min-h-80 sm:col-span-2 lg:row-span-2"
      />
      <Panel title="On track" className="sm:col-span-2" bodyClassName="justify-between gap-5">
        <div>
          <p className="text-display-xl leading-none font-medium text-ink tabular-nums">{onTrack} of {PUPILS.length}</p>
          <p className="mt-3 text-body text-ink-2">Missed two lessons at most, and 60% or more in the last test</p>
        </div>
        <Progress value={onTrack} max={PUPILS.length} label="Pupils on track" size="lg" tone="ink" rest="stripes" />
      </Panel>
      {tile(first)}
      {tile(second)}
      {tile(last)}
      <Panel
        title="Falling behind"
        caption={`5 of ${BEHIND.length}, furthest first`}
        onOpen={() => onShow({ state: "behind" })}
        openLabel={`Open all ${BEHIND.length} pupils who are behind`}
        actions={
          <Button variant="accent" size="sm" icon="mail" onClick={() => toast({ title: "Message started", description: `To the ${BEHIND.length} pupils who are behind` })}>
            Message all
          </Button>
        }
        className="sm:col-span-2 lg:col-span-3"
      >
        <DataTable label="Pupils falling behind" columns={pupilColumns} rows={BEHIND.slice(0, 5)} />
      </Panel>
      <Panel title="Who came" caption={`Pupils at each October lesson, out of ${PUPILS.length}`} className="sm:col-span-2 lg:col-span-4 xl:col-span-3">
        <BarChart labels={LESSONS} series={[{ name: "Came", values: CAME }]} shape="capsule" highlight={low} callout={`${CAME[low]} came`} height={200} fill />
      </Panel>
      <Panel title="Last test" caption="Average, points since the first" className="sm:col-span-2 lg:col-span-4 xl:col-span-1" bodyClassName="justify-between">
        {CLASSES.map((c) => (
          <MetricRow key={c.key} label={c.name} value={`${c.test}%`} delta={String(Math.abs(c.change))} deltaTone={c.change < 0 ? "down" : c.change > 0 ? "up" : "flat"} />
        ))}
      </Panel>
    </div>
  );
}
