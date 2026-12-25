/* Brief
   Reader:   the parent who opened "Biggest users"
   Question: what is using our power, now and since midnight?
   Action:   turn something off, or run it while the sun is out
   Size:     app (asked for: "a dashboard for Wattly")
   Register: analytical
*/
import { DataTable, StatusCell, type DataColumn } from "@/formic/components/DataTable";
import { devices, one, usedToday, type Device } from "./data";

const COLUMNS: DataColumn<Device>[] = [
  { key: "name", header: "Device", render: (d) => <span className="font-medium whitespace-nowrap text-ink">{d.name}</span> },
  { key: "room", header: "Room", width: "160px", muted: true },
  { key: "state", header: "State", width: "120px", render: (d) => <StatusCell tone={d.now > 0 ? "green" : "neutral"}>{d.now > 0 ? "On" : "Off"}</StatusCell> },
  { key: "now", header: "Now, kW", align: "end", width: "120px", render: (d) => <span className="tabular-nums">{one(d.now)}</span> },
  { key: "today", header: "Today, kWh", align: "end", width: "120px", render: (d) => <span className="tabular-nums">{one(d.today)}</span> },
  { key: "share", header: "Share", align: "end", width: "100px", render: (d) => <span className="tabular-nums">{Math.round((d.today / usedToday) * 100)}%</span> },
];

export default function Devices({ charging }: { charging: boolean }) {
  return <DataTable label="Devices and what they use" columns={COLUMNS} rows={devices(charging)} />;
}
