/* Brief
   Reader:   the accountant, asked what a day was for
   Question: what was paid, and when?
   Action:   find the day
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import MoneyList from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import { DAYS, KINDS, SPEND } from "./data";

const ROWS = DAYS.flatMap((d, c) => KINDS.map((name, r) => ({ id: `${r}-${c}`, name, detail: d.full, amount: -SPEND[r][c] }))).filter((r) => r.amount < 0).reverse();
export default function Spending() {
  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
      <Panel title="Last two weeks"><MoneyList label="Latest spending" cents={false} rows={ROWS.slice(0, 9)} /></Panel>
      <Panel title="Before that"><MoneyList label="Earlier spending" cents={false} rows={ROWS.slice(9, 18)} /></Panel>
    </div>
  );
}
