import { useState } from "react";
import Button from "@/formic/components/Button";
import { Field } from "@/formic/components/Input";
import Modal from "@/formic/components/Modal";
import Select from "@/formic/components/Select";
import { SKILLS, classOf, type CatchUp, type Pupil, type Skill } from "./data";

/* One extra lesson with the pupil's own teacher: when, and on what. The skill
   the teacher marks lowest is chosen already. */
export default function BookCatchUp({ pupil, current, onSave, onRemove, onClose }: {
  pupil: Pupil;
  current?: CatchUp;
  onSave: (catchUp: CatchUp) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const { teacher, slots } = classOf(pupil.classId);
  const [slot, setSlot] = useState(current?.slot ?? slots[0]);
  const [skill, setSkill] = useState<Skill>(current?.skill ?? pupil.weakest);
  return (
    <Modal
      open
      onClose={onClose}
      title={`Catch-up for ${pupil.name}`}
      footer={
        <>
          {current
            ? <Button variant="destructive-soft" onClick={onRemove}>Remove</Button>
            : <Button variant="ghost" onClick={onClose}>Cancel</Button>}
          <Button variant="accent" onClick={() => onSave({ slot, skill })}>{current ? "Save" : "Book"}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label={`When ${teacher} is free`}>
          <Select value={slot} onChange={setSlot} options={slots.map((s) => ({ value: s, label: s }))} />
        </Field>
        <Field label="Work on">
          <Select value={skill} onChange={(value) => setSkill(value as Skill)} options={SKILLS.map((s) => ({ value: s, label: s }))} />
        </Field>
      </div>
    </Modal>
  );
}
