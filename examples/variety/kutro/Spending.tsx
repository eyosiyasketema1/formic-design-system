/* Brief
   Reader:   the accountant, asked what a day was for
   Question: are we spending faster than last month, and on what?
   Action:   find the day, see which plan is nearly used up
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import GlowArea from "@/formic/components/GlowArea";
import Money from "@/formic/components/Money";
import MoneyList from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import { Delta } from "@/formic/components/StatCard";
import { compact } from "@/formic/components/charts";
import { Progress, type IconName } from "@/formic/components/primitives";
import { DAYS, KINDS, PLANS, SO_FAR, SPEND, change, spentSoFar } from "./data";

const ICONS: IconName[] = ["users", "home", "adjustments", "map-pin"], TONES = ["tone-1", "tone-2", "tone-3", "tone-4"];
const WEEKS = [{ name: "This week", from: DAYS.length - 6 }, { name: "Last week", from: DAYS.length - 13 }].map((w) => {
  const kinds = KINDS.map((name, r) => ({ name, value: SPEND[r].slice(w.from, w.from + 6).reduce((a, b) => a + b, 0) }));
  const rows = DAYS.slice(w.from, w.from + 6).flatMap((d, c) => KINDS.map((name, r) => ({ id: `${r}-${c}`, name, detail: d.full, icon: ICONS[r], amount: -SPEND[r][w.from + c] }))).filter((r) => r.amount < 0).reverse();
  return { name: w.name, kinds, rows, total: kinds.reduce((n, k) => n + k.value, 0) };
});
const more = change(spentSoFar, SO_FAR[SO_FAR.length - 1].before);
export default function Spending() {
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Spent in December" icon="wallet" tone="deep" padding="lg" className="lg:col-span-8" bodyClassName="gap-5">
        <div className="flex flex-wrap items-end gap-3"><Money value={spentSoFar} size="xl" cents={false} /><Delta tone={more > 0 ? "down" : "up"} arrow={more > 0 ? "up" : "down"}>{Math.abs(more)}%</Delta></div>
        <GlowArea points={SO_FAR} height={210} label="Spent so far, by day" legend={["December", "November"]} full={(n) => n.toLocaleString("en-US")} ticks={[0, 7, 14, 21].map((index) => ({ index, label: SO_FAR[index].label.split(", ")[1] }))} />
      </Panel>
      <Panel title="Left in the plan" icon="target" className="lg:col-span-4" bodyClassName="justify-between gap-4">
        {PLANS.map((k) => (
          <div key={k.name} className="flex flex-col gap-2">
            <p className="flex items-baseline justify-between text-body"><span className="font-medium text-ink">{k.name}</span><span className={`tabular-nums ${k.spent > k.plan ? "font-medium text-red" : "text-ink-2"}`}>{k.spent > k.plan ? `${compact(k.spent - k.plan)} over` : k.spent === k.plan ? "All paid" : `${compact(k.plan - k.spent)} left`}</span></p>
            <Progress label={`${k.name}, used of the plan`} value={k.spent} max={k.plan} size="lg" tone="bright" rest="stripes" />
          </div>
        ))}
      </Panel>
      {WEEKS.map((w, n) => (
        <Panel key={w.name} title={w.name} icon={n ? "history" : "calendar"} className="lg:col-span-6" bodyClassName="gap-4">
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
