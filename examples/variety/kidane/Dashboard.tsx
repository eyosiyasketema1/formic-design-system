/* Brief
   Reader:   the head of the school, Monday afternoon, before the evening classes
   Question: how are the pupils doing, and who is falling behind?
   Action:   pick a pupil who is behind and book a talk after their next lesson
   Size:     app (asked for: "a dashboard for Kidane Language School")
   Register: analytical
   Opening:  tiles
*/
import { useState } from "react";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { BarChart, DonutChart } from "@/formic/components/charts";
import { LevelTile } from "@/formic/components/LevelTile";
import { Badge } from "@/formic/components/primitives";
import { BEHIND, BEHIND_BY_WEEK, CLASSES, PASS_MARK, PUPILS, SCHOOL_AVERAGE, WEEKS, averageOf, classOf, countOf, onTrackIn, pupilsIn, type Pupil } from "./data";
import { PupilProgress, TalkButton } from "./PupilProgress";
import type { PupilFilter } from "./PupilsPage";

const LAST = WEEKS.length - 1;
const MORE = BEHIND_BY_WEEK[LAST] - BEHIND_BY_WEEK[LAST - 1];

export default function Dashboard({ talks, onTalk, onPupils }: { talks: string[]; onTalk: (pupil: Pupil) => void; onPupils: (filter: Partial<PupilFilter>) => void }) {
  const [pickedId, setPickedId] = useState(BEHIND[0].id);
  const picked = BEHIND.find((pupil) => pupil.id === pickedId) ?? BEHIND[0];
  return (
    <div className="flex flex-col gap-3.5">
      <div className="motion-cards grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Panel tone="bright" title="Falling behind" className="col-span-2 lg:row-span-2" bodyClassName="gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-display-xl leading-none text-ink tabular-nums">
              {BEHIND.length}<span className="text-title"> of {PUPILS.length} pupils</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge>Under {PASS_MARK}%</Badge>
              <Badge>{MORE} more than last week</Badge>
            </div>
          </div>
          <BarChart
            fill
            height={150}
            shape="capsule"
            rest="stripes"
            highlight={LAST}
            valuePosition="bar"
            labels={WEEKS}
            series={[{ name: "Pupils behind", values: BEHIND_BY_WEEK }]}
          />
        </Panel>
        {CLASSES.map((item) => (
          <LevelTile
            key={item.id}
            label={item.name}
            value={onTrackIn(item.id)}
            max={pupilsIn(item.id).length}
            display={`${onTrackIn(item.id)} of ${pupilsIn(item.id).length}`}
            caption="on track"
            onPress={() => onPupils({ classId: item.id })}
          />
        ))}
      </div>
      <div className="motion-cards grid gap-3.5 lg:grid-cols-2 xl:grid-cols-[4fr_4fr_3fr]">
        <Panel title="Needs help" actions={<Badge>4-week average</Badge>} onOpen={() => onPupils({ status: "behind" })} openLabel={`Open all ${BEHIND.length} pupils who are behind`}>
          <PickList
            tone="ink"
            label="Pupils who need help first"
            className="flex-1"
            active={picked.id}
            onPick={setPickedId}
            items={BEHIND.slice(0, 5).map((pupil) => ({
              key: pupil.id,
              title: pupil.name,
              detail: talks.includes(pupil.id) ? `Talk booked, ${classOf(pupil).next}` : `${classOf(pupil).name}, ${classOf(pupil).next}`,
              value: `${averageOf(pupil)}%`,
            }))}
          />
        </Panel>
        <Panel title={picked.name} actions={<TalkButton size="sm" booked={talks.includes(picked.id)} onToggle={() => onTalk(picked)} />}>
          <PupilProgress key={picked.id} pupil={picked} />
        </Panel>
        <Panel title="All pupils" className="lg:col-span-2 xl:col-span-1" bodyClassName="justify-center" onOpen={() => onPupils({})}>
          <DonutChart
            thick
            legend="list"
            size={184}
            label="Pupils by how they are doing"
            center={<><span className="text-display-lg leading-none text-ink tabular-nums">{SCHOOL_AVERAGE}%</span><span className="mt-1 text-caption text-ink-2">average</span></>}
            segments={[
              { name: "Doing well", value: countOf("well"), color: "bright" },
              { name: "Steady", value: countOf("steady"), color: "ink" },
              { name: "Behind", value: countOf("behind"), color: "rest" },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
