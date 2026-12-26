/* Brief
   Reader:   the saver, comparing what they hold
   Question: which one earns, which one loses?
   Action:   read one line
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { DataTable } from "@/formic/components/DataTable";
import { Delta } from "@/formic/components/StatCard";
import { IconTile, Progress } from "@/formic/components/primitives";
import { HOLDINGS, TOTAL } from "./data";

export default function Holdings() {
  return (
    <DataTable
      label="What you own" rows={[...HOLDINGS].sort((a, b) => b.value - a.value)}
      columns={[
        { key: "name", header: "Name", render: (h) => <span className="flex items-center gap-3"><IconTile icon={h.icon} /><span className="min-w-0"><span className="block truncate font-medium text-ink">{h.name}</span><span className="block truncate text-caption text-ink-2">{h.detail}</span></span></span> },
        { key: "kind", header: "Kind", width: "120px" },
        { key: "share", header: "Share", width: "220px", render: (h) => <span className="flex items-center gap-3"><Progress label={`${h.name}, share of everything`} value={h.value} max={TOTAL} tone="ink" /><span className="w-10 text-right tabular-nums">{Math.round((h.value / TOTAL) * 100)}%</span></span> },
        { key: "change", header: "This year", width: "120px", render: (h) => <Delta tone={h.change < 0 ? "down" : "up"}>{Math.abs(h.change)}%</Delta> },
        { key: "value", header: "Value", width: "130px", align: "end", render: (h) => <span className="font-medium text-ink tabular-nums">{h.value.toLocaleString("en-US")}</span> },
      ]}
    />
  );
}
