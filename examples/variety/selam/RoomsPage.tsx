/* Brief
   Reader:   the front desk, when a doctor finishes a visit
   Question: who is in each room, and when is it free again?
   Action:   mark a room free
   Size:     page (the list behind "which rooms are free")
   Register: analytical
*/
import Button from "@/formic/components/Button";
import { DataTable, IconCell, StatusCell } from "@/formic/components/DataTable";
import { timeOf, type Room } from "./clinic";

export default function RoomsPage({ rooms, onRelease }: { rooms: Room[]; onRelease: (room: Room) => void }) {
  return (
    <DataTable
      label="Rooms"
      rows={rooms}
      columns={[
        { key: "name", header: "Room", render: (r) => <IconCell name={r.name} detail={`${r.kind}, ${r.floor.toLowerCase()}`} /> },
        { key: "status", header: "Status", width: "120px", render: (r) => <StatusCell tone={r.use ? "neutral" : "green"}>{r.use ? "In use" : "Free"}</StatusCell> },
        { key: "patient", header: "Patient", width: "190px", render: (r) => r.use?.patient },
        { key: "doctor", header: "Doctor", width: "190px", render: (r) => r.use?.doctor },
        { key: "until", header: "Free at about", width: "140px", align: "end", render: (r) => <span className="tabular-nums">{r.use && (r.use.until === undefined ? "Just sent" : timeOf(r.use.until))}</span> },
      ]}
      actions={(r) => (r.use ? <Button variant="secondary" size="sm" onClick={() => onRelease(r)}>Mark free</Button> : null)}
    />
  );
}
