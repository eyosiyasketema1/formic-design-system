import { PersonCell, StatusCell, type DataColumn } from "@/formic/components/DataTable";
import { LESSONS, courseOf, isBehind, type Pupil } from "./school";

/* one set of columns for both pages, so a pupil reads the same on each */
export const pupilColumns: DataColumn<Pupil>[] = [
  { key: "name", header: "Pupil", render: (p) => <PersonCell name={p.name} detail={`${courseOf(p.course).name}, ${courseOf(p.course).room}`} /> },
  { key: "absent", header: "Lessons missed", width: "140px", align: "end", render: (p) => <span className="tabular-nums">{p.absent.length} of {LESSONS.length}</span> },
  { key: "before", header: "First test", width: "110px", align: "end", render: (p) => <span className="text-ink-2 tabular-nums">{p.before}%</span> },
  { key: "test", header: "Last test", width: "110px", align: "end", render: (p) => <span className="font-medium tabular-nums">{p.test}%</span> },
];

export const stateColumn: DataColumn<Pupil> = {
  key: "state", header: "Progress", width: "120px",
  render: (p) => (isBehind(p) ? <StatusCell tone="orange">Behind</StatusCell> : <StatusCell tone="green">On track</StatusCell>),
};
