/* Brief
   Reader:   the accountant, asked what a day was for
   Question: what was paid, and when?
   Action:   find the day
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { compact } from "@/formic/components/charts";
import Money from "@/formic/components/Money";
import MoneyList from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import type { IconName } from "@/formic/components/primitives";
import { DAYS, KINDS, SPEND } from "./data";

const ICONS: IconName[] = ["users", "home", "adjustments", "map-pin"], TONES = ["tone-1", "tone-2", "tone-3", "tone-4"];
const WEEKS = [{ name: "This week", from: DAYS.length - 6 }, { name: "Last week", from: DAYS.length - 13 }].map((w) => {
  const kinds = KINDS.map((name, r) => ({ name, value: SPEND[r].slice(w.from, w.from + 6).reduce((a, b) => a + b, 0) }));
  const rows = DAYS.slice(w.from, w.from + 6).flatMap((d, c) => KINDS.map((name, r) => ({ id: `${r}-${c}`, name, detail: d.full, icon: ICONS[r], amount: -SPEND[r][w.from + c] }))).filter((r) => r.amount < 0).reverse();
  return { name: w.name, kinds, rows, total: kinds.reduce((n, k) => n + k.value, 0) };
});
export default function Spending() {
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-2">
      {WEEKS.map((w, n) => (
        <Panel key={w.name} title={w.name} icon={n ? "history" : "wallet"} bodyClassName="gap-4">
          <Money value={w.total} size="lg" cents={false} />
          <div>
            <div aria-hidden className="flex h-9 gap-1">{w.kinds.map((k, i) => k.value > 0 && <span key={k.name} className={`shine-lines min-w-3 rounded-sm ${TONES[i]}`} style={{ flexGrow: k.value, flexBasis: 0 }} />)}</div>
            <div className="mt-2 flex flex-wrap justify-between gap-2">{w.kinds.map((k, i) => <span key={k.name} className="flex items-center gap-1.5 text-caption text-ink-2"><span className={`size-2 rounded-full ${TONES[i]}`} />{k.name}<span className="font-medium text-ink tabular-nums">{compact(k.value)}</span></span>)}</div>
          </div>
          <MoneyList label={w.name} cents={false} rows={w.rows} />
        </Panel>
      ))}
    </div>
  );
}
