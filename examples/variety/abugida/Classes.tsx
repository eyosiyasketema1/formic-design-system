/* Brief
   Reader:   the head of the school, before talking to a teacher
   Question: which class is struggling, and who teaches it?
   Action:   open that class's pupils
   Size:     app (the list page behind the dashboard's classes)
   Register: balanced
*/
import { DataTable, IconCell, RowActions, StatusCell, type DataColumn } from "@/formic/components/DataTable";
import { Progress } from "@/formic/components/primitives";
import { CLASS_SUMMARIES, type ClassSummary } from "./data";

const COLUMNS: DataColumn<ClassSummary>[] = [
  { key: "name", header: "Class", render: (c) => <IconCell name={c.name} detail={c.days} /> },
  { key: "teacher", header: "Teacher", width: "200px" },
  { key: "pupils", header: "Pupils", width: "100px", align: "end", render: (c) => <span className="tabular-nums">{c.pupils.length}</span> },
  { key: "average", header: "Last three quizzes", width: "160px", align: "end", render: (c) => <span className="tabular-nums">{c.average}%</span> },
  {
    key: "attendance", header: "Attendance", width: "200px", render: (c) => (
      <span className="flex items-center gap-2.5">
        <span className="w-9 shrink-0 text-right tabular-nums">{c.attendance}%</span>
        <Progress value={c.attendance} label={`${c.name} attendance`} tone="ink" className="min-w-16 flex-1" />
      </span>
    ),
  },
  { key: "behind", header: "Behind", width: "120px", render: (c) => <StatusCell tone={c.behind ? "red" : "neutral"}>{c.behind ? `${c.behind} behind` : "None"}</StatusCell> },
];

export default function Classes({ onOpen }: { onOpen: (classId: string) => void }) {
  return (
    <DataTable
      label="Classes"
      columns={COLUMNS}
      rows={CLASS_SUMMARIES}
      onRowClick={(c) => onOpen(c.id)}
      actions={(c) => <RowActions onView={() => onOpen(c.id)} />}
    />
  );
}
