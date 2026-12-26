/* Brief
   Reader:   the owner of a small bakery, at the counter, a minute before opening
   Question: how much money do I have, and what has to be paid next?
   Action:   pay the bill that waits
   Size:     app (asked for: "one finance dashboard that shows the direction")
   Register: analytical
   Opening:  split
*/
import { useState } from "react";
import BankCards from "@/formic/components/BankCards";
import FlowBars from "@/formic/components/FlowBars";
import HalfGauge from "@/formic/components/HalfGauge";
import Money from "@/formic/components/Money";
import MoneyList, { type MoneyRow } from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import QuickActions from "@/formic/components/QuickActions";
import RulerBar from "@/formic/components/RulerBar";
import { Delta } from "@/formic/components/StatCard";
import Tabs from "@/formic/components/Tabs";
import { ChartLegend, DonutChart, Sparkline, compact } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import { CARDS, DAYS, GOAL, POTS, SPENT, TAX, TICKS, WEEK_FROM, inChange, outChange, profit, spentTotal, weekIn, weekOut } from "./data";

const COLORS = ["bright", "ink", "rest"] as const;
const MARK = <span className="flex size-6 items-center justify-center rounded-sm bg-bright text-caption font-semibold text-on-bright">K</span>;

export default function Dashboard({ balance, bills, moves, onPay, onLater, onAction, onOpen }: {
  balance: number;
  bills: MoneyRow[];
  moves: MoneyRow[];
  onPay: (id: string) => void;
  onLater: (id: string) => void;
  onAction: (key: string) => void;
  onOpen: (page: "payments" | "cards") => void;
}) {
  const [side, setSide] = useState("all");
  const due = bills.reduce((n, b) => n - b.amount, 0);
  const shown = moves.filter((m) => side === "all" || (side === "in" ? m.amount > 0 : m.amount < 0)).slice(0, 5);
  return (
    <div className="flex flex-col gap-3.5">
      <div className="motion-cards grid grid-cols-1 gap-3.5 xl:grid-cols-[4fr_9fr]">
        <Panel title="Main account" tone="bright" padding="lg" actions={<Badge>ETB</Badge>} bodyClassName="justify-between gap-6 sm:max-xl:grid sm:max-xl:grid-cols-2 sm:max-xl:items-end">
          <div className="flex flex-col gap-6">
            <div>
              <Money value={balance} currency="" size="xl" />
              <p className="mt-3 flex items-center gap-2 text-body text-ink-2"><Badge>{Math.round(balance - due).toLocaleString("en-US")}</Badge>free after bills</p>
            </div>
            <QuickActions onAction={onAction} />
          </div>
          <BankCards cards={CARDS} bank="Kelem Pay" mark={MARK} />
        </Panel>

        <div className="grid min-w-0 grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-[5fr_4fr_4fr] xl:grid-rows-[1fr_auto]">
          <Panel title="In and out" padding="lg" className="md:col-span-2 lg:col-span-3" actions={<ChartLegend series={[{ name: "In", color: "bright", values: [] }, { name: "Out", color: "ink", values: [] }]} />} bodyClassName="gap-6 lg:flex-row!">
            <div className="flex shrink-0 gap-8 lg:w-40 lg:flex-col lg:justify-between lg:gap-4 lg:pb-7">
              <div className="flex flex-col items-start gap-2">
                <span className="text-body text-ink-2">In this week</span>
                <Money value={weekIn} currency="" cents={false} />
                <Delta tone={inChange < 0 ? "down" : "up"}>{Math.abs(inChange)}%</Delta>
              </div>
              <div className="flex flex-col items-start gap-2">
                <span className="text-body text-ink-2">Out this week</span>
                <Money value={weekOut} currency="" cents={false} />
                <Delta tone={outChange > 0 ? "down" : "up"} arrow={outChange > 0 ? "up" : "down"}>{Math.abs(outChange)}%</Delta>
              </div>
            </div>
            <FlowBars days={DAYS} from={WEEK_FROM} ticks={TICKS} height={236} format={compact} />
          </Panel>

          <Panel title="Pay next" onOpen={() => onOpen("payments")}>
            <MoneyList label="Bills to pay" rows={bills} cents={false} onApprove={onPay} onSkip={onLater} className={bills.length < 3 ? "justify-start!" : ""} />
          </Panel>

          <Panel title="Set aside for tax" bodyClassName="justify-between gap-5">
            <Money value={TAX.value} cents={false} />
            <RulerBar label="Set aside for tax" {...TAX} />
          </Panel>

          <Panel title="December goal" className="md:col-span-2 lg:col-span-1" bodyClassName="justify-end gap-3">
            <HalfGauge percent={(profit / GOAL) * 100} center={<><span className="text-display-lg leading-none text-ink">{Math.round((profit / GOAL) * 100)}%</span><span className="mt-1 text-caption text-ink-2">of {compact(GOAL)} profit</span></>} />
          </Panel>
        </div>
      </div>

      <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-[5fr_4fr_4fr]">
        <Panel title="Latest" className="md:row-span-2 xl:row-span-1" actions={<Tabs variant="subtle" value={side} onChange={setSide} tabs={[{ key: "all", label: "All" }, { key: "in", label: "In" }, { key: "out", label: "Out" }]} />} onOpen={() => onOpen("payments")}>
          <MoneyList label="Latest payments" rows={shown} className={shown.length < 5 ? "justify-start!" : ""} />
        </Panel>

        <Panel title="Where it went">
          <DonutChart
            thick legend="list" size={184} label="Spent in December" className="flex-1 content-between justify-center" format={compact}
            center={<><span className="text-heading font-medium text-ink">{compact(spentTotal)}</span><span className="text-caption text-ink-2">December</span></>}
            segments={SPENT.map((s, i) => ({ ...s, color: COLORS[i] }))}
          />
        </Panel>

        <Panel title="Other money" bodyClassName="gap-2">
          {POTS.map((pot) => (
            <div key={pot.code} className="grid min-h-16 flex-1 grid-cols-[1fr_72px] items-center gap-4 rounded-md bg-inset px-4 py-2.5">
              <span className="min-w-0"><span className="block truncate text-caption text-ink-2">{pot.name}</span><Money value={pot.value} currency={pot.code} size="md" cents={pot.value < 10000} /></span>
              <Sparkline values={pot.rates} area={false} smooth />
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
