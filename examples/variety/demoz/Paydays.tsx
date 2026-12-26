/* Brief
   Reader:   the office manager, asked what an earlier month cost
   Question: how much was paid, and how did it change?
   Action:   read one month
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import Panel from "@/formic/components/Panel";
import { Delta } from "@/formic/components/StatCard";
import { PAYDAYS } from "./data";

export default function Paydays() {
  const rows = PAYDAYS.map((p, i) => ({ ...p, change: i ? Math.round(((p.value - PAYDAYS[i - 1].value) / PAYDAYS[i - 1].value) * 1000) / 10 : 0 })).slice(-12).reverse();
  return (
    <Panel title="The last twelve paydays" bodyClassName="gap-1">
      {rows.map((r) => (
        <div key={r.label} className="flex min-h-12 items-center gap-4 rounded-md px-3 odd:bg-inset">
          <span className="flex-1 text-body font-medium text-ink">{r.label}</span>
          <Delta tone="flat">{Math.abs(r.change)}% {r.change < 0 ? "less" : "more"}</Delta>
          <span className="w-32 text-right text-lead font-medium text-ink tabular-nums">{r.value.toLocaleString("en-US")}</span>
        </div>
      ))}
    </Panel>
  );
}
