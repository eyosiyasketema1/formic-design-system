"use client";
import { useRef, useState } from "react";
import Button from "@/formic/components/Button";
import { BarChart, HeatGrid } from "@/formic/components/charts";
import { Field } from "@/formic/components/Input";
import Modal from "@/formic/components/Modal";
import Panel from "@/formic/components/Panel";
import Select from "@/formic/components/Select";
import { useToast } from "@/formic/components/Toast";
import { COURSES, farBehind, FAR_BEHIND, missedByCourse, PUPILS, spread, WEEKS } from "./data";
import PupilList from "./PupilList";
import PupilRecord from "./PupilRecord";
/* Brief
   Reader:   the head of Abugida Academy, between lessons, on a laptop or a phone
   Question: how are the pupils doing, and who is falling behind?
   Action:   open the pupil furthest behind and plan a catch-up lesson
   Size:     app (asked for: "a dashboard for Abugida Academy, my language school")
   Register: analytical
   Opening:  list (from pick_look: education, Class list)
*/
const TIMES = ["Saturday, 10 am", "Saturday, 11 am", "Monday, 4 pm", "Wednesday, 4 pm"].map((time) => ({ value: time, label: time }));

export default function Overview({ onCourse }: { onCourse: (course: string) => void }) {
  const toast = useToast();
  const record = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(farBehind[0].id);
  const [planned, setPlanned] = useState<Record<string, string>>({});
  const [planning, setPlanning] = useState(false);
  const [time, setTime] = useState(TIMES[0].value);
  const pupil = farBehind.find((p) => p.id === open) ?? farBehind[0];

  /* on a phone the record sits under the list: bring it up when a row is picked */
  const pick = (id: string) => {
    setOpen(id);
    const box = record.current?.getBoundingClientRect();
    if (box && box.top > window.innerHeight * 0.6) record.current?.scrollIntoView({ block: "start" });
  };
  const save = () => {
    setPlanned((all) => ({ ...all, [pupil.id]: time }));
    setPlanning(false);
    toast({ title: "Catch-up planned", description: `${pupil.name}, ${time}`, tone: "success" });
  };

  return (
    <>
      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Panel title="Falling behind" caption={`${FAR_BEHIND} or more lessons behind, with attendance by week`}>
          <PupilList pupils={farBehind} open={pupil.id} planned={planned} onOpen={pick} className="flex-1" />
        </Panel>
        <div ref={record} className="min-w-0 scroll-mt-16">
          <Panel tone="ink" padding="lg" title={pupil.name} caption={pupil.course} bodyClassName="gap-5">
            <PupilRecord pupil={pupil} planned={planned[pupil.id]} />
            <div className="flex flex-wrap gap-2">
              <Button variant="accent" onClick={() => { setTime(planned[pupil.id] ?? TIMES[0].value); setPlanning(true); }}>{planned[pupil.id] ? "Change time" : "Plan catch-up"}</Button>
              <Button variant="secondary" onClick={() => onCourse(pupil.course)}>See class</Button>
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <Panel title="Lessons behind" caption={`All ${PUPILS.length} pupils`}>
          <BarChart
            fill
            axis
            height={240}
            shape="capsule"
            rest="stripes"
            labels={["Ahead", "None", "1", "2", "3+"]}
            series={[{ name: "Pupils", values: spread }]}
            highlight={4}
            callout={`${spread[4]} pupils`}
          />
        </Panel>
        <Panel title="Lessons missed" caption={`By class, weeks 1 to ${WEEKS.length}`}>
          <HeatGrid fill height={240} rows={COURSES.map((c) => c.name)} columns={WEEKS.map(String)} values={missedByCourse} label="Lessons missed by class and week" />
        </Panel>
      </div>

      <Modal
        open={planning}
        onClose={() => setPlanning(false)}
        title={`Catch-up for ${pupil.name}`}
        footer={<><Button variant="ghost" onClick={() => setPlanning(false)}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}
      >
        <Field label="Time" hint={`First lesson to cover: lesson ${pupil.missed[pupil.missed.length - pupil.behind]}`}>
          <Select options={TIMES} value={time} onChange={setTime} />
        </Field>
      </Modal>
    </>
  );
}
