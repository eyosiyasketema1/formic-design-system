"use client";
import { LineChart } from "@/formic/components/charts";
import { MetricRow } from "@/formic/components/StatCard";
import { courseQuiz, HELD, WEEK, WEEKS, type Pupil } from "./data";

/* Brief
   Reader:   the head of the school, with one pupil open (beside the list, or in a drawer)
   Question: how far behind is this pupil, and since when?
   Action:   plan a catch-up lesson, or call home with the facts at hand
   Size:     page (one part of the overview and the pupils page)
   Register: balanced
*/
/** one pupil's term: how far behind, the quiz marks against the course, and the facts to raise with the family */
export default function PupilRecord({ pupil, planned }: { pupil: Pupil; planned?: string }) {
  const late = Math.max(0, pupil.behind);
  const caughtUp = pupil.missed.length - late;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <div className="flex items-end gap-3">
        <span className="text-display-xl leading-none font-medium text-ink tabular-nums">{Math.abs(pupil.behind)}</span>
        <span className="text-lead text-ink-2">{Math.abs(pupil.behind) === 1 ? "lesson" : "lessons"} {pupil.behind < 0 ? "ahead" : "behind"}</span>
      </div>
      <LineChart
        fill
        axis
        height={170}
        points="hover"
        labels={WEEKS.map(String)}
        series={[
          { name: "Weekly quiz", color: "bright", values: pupil.quiz },
          { name: `${pupil.course} average`, style: "dashed", values: courseQuiz(pupil.course) },
        ]}
        format={(n) => `${n}%`}
        callout={{ index: WEEK - 1, label: `${pupil.quiz[WEEK - 1]}%` }}
        className="flex-1"
      />
      <div>
        <MetricRow label="Lessons missed" value={`${pupil.missed.length} of ${HELD}`} />
        <MetricRow label="Caught up since" value={`${caughtUp} of ${pupil.missed.length}`} />
        <MetricRow label="Homework handed in" value={`${pupil.homework} of ${WEEK}`} />
        {planned && <MetricRow label="Catch-up lesson" value={planned} />}
      </div>
    </div>
  );
}
