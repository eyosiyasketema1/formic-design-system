/* Brief
   Reader:   the parent who opened "Last 7 days" or "Saved today"
   Question: which days did we make more than we used, and what did it save?
   Action:   spot the days that needed the grid
   Size:     app (asked for: "a dashboard for Wattly")
   Register: analytical
*/
import { DataTable, type DataColumn } from "@/formic/components/DataTable";
import { Delta } from "@/formic/components/StatCard";
import { DAYS, dollars, extraOf, one, savedOf, signed, type Day } from "./data";

const number = (key: "made" | "used" | "bought" | "sold", header: string): DataColumn<Day> => ({
  key, header, align: "end", width: "120px", render: (d) => <span className="tabular-nums">{one(d[key])}</span>,
});
const COLUMNS: DataColumn<Day>[] = [
  { key: "day", header: "Day", render: (d) => <span className="font-medium whitespace-nowrap text-ink">{d.day}</span> },
  { key: "weather", header: "Weather", width: "120px", muted: true },
  number("made", "Made, kWh"),
  number("used", "Used, kWh"),
  { key: "extra", header: "Extra, kWh", align: "end", width: "130px", render: (d) => <Delta tone={extraOf(d) < 0 ? "down" : "up"}>{signed(extraOf(d))}</Delta> },
  number("bought", "Bought, kWh"),
  number("sold", "Sold, kWh"),
  { key: "saved", header: "Saved", align: "end", width: "100px", render: (d) => <span className="tabular-nums">{dollars(savedOf(d))}</span> },
];
const NEWEST_FIRST = [...DAYS].reverse();

export default function Days() {
  return <DataTable label="Power by day" columns={COLUMNS} rows={NEWEST_FIRST} />;
}
