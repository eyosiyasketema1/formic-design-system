/* Brief
   Reader:   the head of the school, with one pupil's name in mind
   Question: how far has this pupil slipped, since when, and in what?
   Action:   book a catch-up lesson
   Size:     page (the record shown beside the list and in the pupils page's drawer)
   Register: balanced
*/
import { LineChart } from "@/formic/components/charts";
import { MetricRow } from "@/formic/components/StatCard";
import { Badge } from "@/formic/components/primitives";
import { BEHIND_UNDER, LESSONS_HELD, WEEK, behindSince, classWeekly, summaryOf, type CatchUp, type Pupil } from "./data";

const LABELS = Array.from({ length: WEEK }, (_, i) => `W${i + 1}`);
const percent = (n: number) => `${Math.round(n)}%`;

export default function PupilRecord({ pupil, catchUp }: { pupil: Pupil; catchUp?: CatchUp }) {
  const gap = summaryOf(pupil.classId).average - pupil.average;
  const since = behindSince(pupil);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex items-end gap-2.5">
          <span className="text-display-lg leading-none font-medium text-ink tabular-nums">
            {pupil.average}<span className="text-title">%</span>
          </span>
          <span className="text-body text-ink-2">last three quizzes</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge>{pupil.className}</Badge>
          {gap > 0 && <Badge tone={pupil.status === "Behind" ? "red" : "neutral"}>{gap} under class</Badge>}
          <Badge>{pupil.weakest} is weakest</Badge>
          {catchUp && <Badge tone="green">Catch-up {catchUp.slot}</Badge>}
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <LineChart
          key={pupil.id}
          fill
          height={160}
          labels={LABELS}
          series={[
            { name: pupil.name, color: "bright", values: pupil.quizzes },
            { name: "Class average", style: "dashed", values: classWeekly(pupil.classId) },
          ]}
          curve="smooth"
          floor={false}
          points="hover"
          tooltip="shared"
          format={percent}
          callout={since === null ? undefined : { index: since - 1, label: `Under ${BEHIND_UNDER}% since week ${since}` }}
        />
      </div>
      <div className="grid grid-cols-2 gap-x-6">
        <div><MetricRow label="Attended" value={`${pupil.attended} of ${LESSONS_HELD}`} progress={pupil.attended / LESSONS_HELD} progressLayout="under" /></div>
        <div><MetricRow label="Homework" value={`${pupil.homework} of ${WEEK}`} progress={pupil.homework / WEEK} progressLayout="under" /></div>
      </div>
    </div>
  );
}
