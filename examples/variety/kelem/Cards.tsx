/* Brief
   Reader:   the owner, after someone lost a card or spent too much
   Question: what did this card pay for, and is it still on?
   Action:   pick a card, freeze it
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import BankCards from "@/formic/components/BankCards";
import Money from "@/formic/components/Money";
import MoneyList from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import Tabs from "@/formic/components/Tabs";
import { BarChart, BarList, compact } from "@/formic/components/charts";
import { Badge, Progress, Switch } from "@/formic/components/primitives";
import { CARDS, CARD_DAYS, CARD_USE } from "./data";

const RULES = ["Freeze", "Pay online", "Take out cash"];
export default function Cards() {
  const [picked, setPicked] = useState(CARDS[0].id);
  const [on, setOn] = useState<string[]>(CARDS.map((c) => `${c.id} Pay online`));
  const has = (rule: string, id = picked) => on.includes(`${id} ${rule}`);
  const flip = (rule: string) => setOn((all) => (has(rule) ? all.filter((r) => r !== `${picked} ${rule}`) : [...all, `${picked} ${rule}`]));
  const card = CARDS.find((c) => c.id === picked) ?? CARDS[0], use = CARD_USE[card.id];
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-[4fr_7fr] xl:grid-cols-[4fr_8fr]">
      <Panel title={`${card.name} card`} tone="bright" padding="lg" actions={<Badge>{has("Freeze") ? "Frozen" : "On"}</Badge>} bodyClassName="justify-between gap-6">
        <BankCards cards={CARDS.map((c) => ({ ...c, frozen: has("Freeze", c.id) }))} active={picked} onPick={setPicked} bank="Kelem Pay" mark={<span className="flex size-6 items-center justify-center rounded-sm bg-bright text-caption font-semibold text-on-bright">K</span>} />
        <div className="flex flex-col gap-2.5">
          <p className="flex justify-between text-body text-ink-2"><span>This month</span><span className="font-medium text-ink tabular-nums">{compact(use.spent)} of {compact(use.limit)}</span></p>
          <Progress label={`${card.name} card, spent this month`} value={use.spent} max={use.limit} size="lg" tone="ink" rest="stripes" />
        </div>
        <div className="flex flex-col gap-4">
          {RULES.map((rule) => <div key={rule} className="flex items-center justify-between"><span className="text-body font-medium text-ink">{rule}</span><Switch label={`${rule}, ${card.name} card`} on={has(rule)} onToggle={() => flip(rule)} /></div>)}
        </div>
      </Panel>
      <div className="grid min-w-0 grid-cols-1 gap-3.5 md:grid-cols-2 md:grid-rows-[1fr_auto]">
        <Panel title="Spent by day" padding="lg" className="md:col-span-2" actions={<Tabs variant="subtle" value={picked} onChange={setPicked} tabs={CARDS.map((c) => ({ key: c.id, label: c.name }))} />} bodyClassName="gap-4">
          <Money value={use.days.reduce((n, d) => n + d, 0)} cents={false} />
          <BarChart key={picked} fill axis height={200} showValues={false} shape="capsule" rest="stripes" highlight={use.days.lastIndexOf(Math.max(...use.days))} labels={CARD_DAYS} series={[{ name: "Spent", values: use.days }]} />
        </Panel>
        <Panel title="What it pays for"><BarList key={picked} fill items={use.places} format={compact} /></Panel>
        <Panel title="Last payments"><MoneyList label={`Last payments with the ${card.name} card`} rows={use.moves} cents={false} /></Panel>
      </div>
    </div>
  );
}
