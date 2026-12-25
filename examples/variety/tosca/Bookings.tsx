/* Brief
   Reader:   whoever runs the floor, before the next tables arrive
   Question: who is still to come tonight, when, and where do they sit?
   Action:   have the table ready
   Size:     app (a list page of the dashboard)
   Register: balanced
*/
import { DataTable, PersonCell, type DataColumn } from "@/formic/components/DataTable";
import { BOOKINGS, type Booking } from "./data";

const COLUMNS: DataColumn<Booking>[] = [
  { key: "name", header: "Name", render: (b) => <PersonCell name={b.name} detail={b.note} /> },
  { key: "time", header: "Time", width: "120px", align: "end", render: (b) => <span className="tabular-nums">{b.time}</span> },
  { key: "guests", header: "Guests", width: "120px", align: "end", render: (b) => <span className="tabular-nums">{b.guests}</span> },
  { key: "table", header: "Table", width: "120px", align: "end", render: (b) => <span className="tabular-nums">{b.table}</span> },
];

export default function Bookings() {
  return <DataTable label="Bookings still to come tonight" columns={COLUMNS} rows={BOOKINGS} />;
}
