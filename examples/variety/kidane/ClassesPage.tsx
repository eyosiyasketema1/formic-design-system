/* Brief
   Reader:   the head of the school, comparing the four evening classes
   Question: which class has the most pupils behind, and do they turn up?
   Action:   open that class's pupils
   Size:     page (the list behind the class tiles)
   Register: balanced
*/
import { DataTable, IconCell, ProgressCell, RowActions } from "@/formic/components/DataTable";
import { CLASSES, attendanceIn, onTrackIn, pupilsIn } from "./data";

export default function ClassesPage({ onOpen }: { onOpen: (classId: string) => void }) {
  return (
    <DataTable
      label="Classes"
      rows={CLASSES}
      onRowClick={(item) => onOpen(item.id)}
      actions={(item) => <RowActions onView={() => onOpen(item.id)} />}
      columns={[
        { key: "name", header: "Class", render: (item) => <IconCell name={item.name} detail={`${item.days}, ${item.time}`} /> },
        { key: "teacher", header: "Teacher", width: "170px" },
        { key: "room", header: "Room", width: "110px" },
        { key: "track", header: "On track", width: "230px", render: (item) => <ProgressCell label={`${item.name} pupils on track`} value={onTrackIn(item.id)} max={pupilsIn(item.id).length} /> },
        { key: "attendance", header: "Attendance", width: "130px", align: "end", render: (item) => <span className="tabular-nums">{attendanceIn(item.id)}%</span> },
      ]}
    />
  );
}
