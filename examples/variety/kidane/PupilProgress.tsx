/* Brief
   Reader:   the head of the school, looking at one pupil
   Question: is this pupil slipping, and since when?
   Action:   book a talk with them after their next lesson
   Size:     piece (part of the dashboard card and of the pupil drawer)
   Register: balanced
*/
import Button, { type ButtonSize } from "@/formic/components/Button";
import { Badge } from "@/formic/components/primitives";
import { LineChart } from "@/formic/components/charts";
import { WEEKS, LESSONS_SO_FAR, classQuizAverages, firstName, missedOf, type Pupil } from "./data";

export function PupilProgress({ pupil }: { pupil: Pupil }) {
  const latest = pupil.quizzes[pupil.quizzes.length - 1];
  const change = latest - pupil.quizzes[0];
  const moved = change === 0 ? "Same as September" : `${change < 0 ? "Down" : "Up"} ${Math.abs(change)} since September`;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Badge tone={change < -5 ? "red" : change > 5 ? "green" : "neutral"}>{moved}</Badge>
        <Badge>Missed {missedOf(pupil)} of {LESSONS_SO_FAR}</Badge>
      </div>
      <LineChart
        fill
        axis
        curve="smooth"
        height={200}
        labels={WEEKS}
        format={(value) => `${Math.round(value)}%`}
        callout={{ index: WEEKS.length - 1, label: `Quiz ${latest}%` }}
        series={[
          { name: firstName(pupil), color: "bright", values: pupil.quizzes },
          { name: "Class average", style: "dashed", values: classQuizAverages(pupil.classId) },
        ]}
      />
    </div>
  );
}

export function TalkButton({ booked, onToggle, size = "md" }: { booked: boolean; onToggle: () => void; size?: ButtonSize }) {
  return (
    <Button size={size} variant={booked ? "secondary" : "accent"} icon={booked ? "close" : "calendar"} onClick={onToggle}>
      {booked ? "Cancel talk" : "Book talk"}
    </Button>
  );
}
