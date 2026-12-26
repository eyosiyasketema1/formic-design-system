/* Brief
   Reader:   the saver, on a Saturday morning
   Question: how did it move, and what holds it?
   Action:   read any day, then open a holding
   Size:     dashboard
   Register: editorial
*/
import { useState } from "react";
import BankCards from "@/formic/components/BankCards";
import Bubbles from "@/formic/components/Bubbles";
import Button from "@/formic/components/Button";
import DeckList from "@/formic/components/DeckList";
import GlowStage from "@/formic/components/GlowStage";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import Tabs from "@/formic/components/Tabs";
import { useToast } from "@/formic/components/Toast";
import { compact } from "@/formic/components/charts";
import { CARDS, EVENTS, HOLDINGS, KINDS, PLAN, RANGES, TOTAL, YEAR } from "./data";

export default function Dashboard({ onOpen }: { onOpen: (page: "holdings" | "coming") => void }) {
  const toast = useToast();
  const [range, setRange] = useState<keyof typeof RANGES>("3m");
  const days = YEAR.slice(-RANGES[range]);
  const every = range === "1m" ? [1, 8, 15, 22] : [1];
  const points = days.map((d, i) => ({ ...d, tick: every.includes(d.date) && i < days.length - 4 ? (d.date === 1 ? d.month : d.label) : undefined }));
  const from = days[0].value, percent = (n: number) => { const p = ((n - from) / from) * 100; return `${p < 0 ? "−" : "+"}${Math.abs(p).toFixed(1)}%`; };
  const best = [...HOLDINGS].sort((a, b) => b.change - a.change)[0];
  return (
    <div className="flex flex-col gap-3.5">
      <GlowStage
        key={range} points={points} note={(i) => percent(days[i].value)} label="Everything you own, by day"
        head={<div><p className="mb-3 text-lead text-ink-2">Everything you own</p><Money value={TOTAL} currency="ETB" size="xl" cents={false} /></div>}
        actions={<Tabs variant="subtle" value={range} onChange={(k) => setRange(k as keyof typeof RANGES)} tabs={[{ key: "1m", label: "1 month" }, { key: "3m", label: "3 months" }, { key: "6m", label: "6 months" }]} />}
        foot={
          <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {[["This range", percent(TOTAL)], ["Best", `${best.name} +${best.change}%`], ["Next in", `${compact(EVENTS[0].amount)} on ${EVENTS[0].when}`], ["Monthly plan", `${compact(PLAN.amount)} a month`]].map(([name, value]) => (
              <div key={name} className="min-w-0 rounded-md bg-inset px-4 py-3"><dt className="text-caption text-ink-2">{name}</dt><dd className="mt-0.5 truncate text-lead font-medium text-ink">{value}</dd></div>
            ))}
          </dl>
        }
      />
      <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-[5fr_4fr_4fr]">
        <Panel title="What you own" onOpen={() => onOpen("holdings")} className="md:row-span-2 xl:row-span-1">
          <DeckList label="Your largest holdings" onOpen={() => onOpen("holdings")} items={[...HOLDINGS].sort((a, b) => b.value - a.value).slice(0, 4).map((h) => ({ ...h, value: compact(h.value) }))} />
        </Panel>
        <Panel title="Where it sits"><Bubbles label="Your money by kind" parts={KINDS} height={270} /></Panel>
        <Panel title="Monthly plan" onOpen={() => onOpen("coming")} bodyClassName="justify-between gap-4">
          <BankCards cards={CARDS} bank="Tirfo" mark={<span className="flex size-6 items-center justify-center rounded-full bg-bright text-caption font-semibold text-on-bright">A</span>} />
          <div className="flex items-end justify-between gap-3">
            <p className="min-w-0"><Money value={PLAN.amount} size="md" cents={false} /><span className="mt-1.5 block truncate text-body text-ink-2">{PLAN.day}</span></p>
            <Button size="sm" variant="primary" onClick={() => toast({ title: "January is skipped" })}>Skip once</Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
