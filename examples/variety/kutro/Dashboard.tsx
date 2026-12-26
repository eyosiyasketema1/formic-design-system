/* Brief
   Reader:   the accountant, closing the year
   Question: what is left after spending, and what is late?
   Action:   remind whoever is late
   Size:     dashboard
   Register: analytical
*/
import { useState } from "react";
import BandChart from "@/formic/components/BandChart";
import BlockBars from "@/formic/components/BlockBars";
import Button from "@/formic/components/Button";
import DotGrid from "@/formic/components/DotGrid";
import FanGauge from "@/formic/components/FanGauge";
import GlowArea from "@/formic/components/GlowArea";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import Tabs from "@/formic/components/Tabs";
import { compact } from "@/formic/components/charts";
import { Delta } from "@/formic/components/StatCard";
import { Badge, Icon, IconButton } from "@/formic/components/primitives";
import type { Page } from "./App";
import Entries from "./Entries";
import Mark from "./Mark";
import { AGES, CASH, CLIENTS, DAYS, INVOICES, KINDS, MONTHS, NOW, RUNWAY, SPEND, THEN, type Range, cashFor, change, late, owed, spent } from "./data";

const FLOWS = [
  { name: "In", now: NOW.high, then: THEN.high, bars: MONTHS.map((m) => m.high) },
  { name: "Out", now: NOW.low, then: THEN.low, bars: MONTHS.map((m) => m.low) },
  { name: "Kept", now: NOW.high - NOW.low, then: THEN.high - THEN.low, bars: MONTHS.map((m) => m.high - m.low) },
];
const AGE_TONES = ["tone-3", "tone-1", "tone-2"];
const DOTS = ["tone-1", "tone-2", "tone-3", "tone-4"];

export default function Dashboard({ onRemind, onOpen }: { onRemind: (id: string) => void; onOpen: (page: Page) => void }) {
  const [range, setRange] = useState<Range>("3m"), [span, setSpan] = useState("8");
  const { days, ticks } = cashFor(range), [first, ...others] = late, next = INVOICES.find((i) => i.days > 0)!;
  const byKind = KINDS.map((name, i) => ({ name, value: SPEND[i].reduce((a, b) => a + b, 0) }));
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-12">
      {/* the lead: the balance as light on a deep card, its three sources on glass */}
      <Panel
        title="In the bank" icon="building" tone="deep" padding="lg" className="md:col-span-2 xl:col-span-7" bodyClassName="gap-4"
        actions={<><Tabs variant="subtle" value={range} onChange={(k) => setRange(k as Range)} tabs={[{ key: "1m", label: "1 month" }, { key: "3m", label: "3 months" }, { key: "6m", label: "6 months" }]} /><IconButton label="Download" className="glass text-ink"><Icon name="download" size={16} strokeWidth={1.8} /></IconButton></>}
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Money value={CASH} size="xl" />
          <span className="flex items-center gap-4 text-caption text-ink-2"><span className="flex items-center gap-2"><span className="h-0.5 w-4 rounded-full bg-ink" />Now</span><span className="flex items-center gap-2"><span className="w-4 border-t-2 border-dotted border-ink-3" />Before</span></span>
        </div>
        <GlowArea label="Bank balance by day" points={days} ticks={ticks} height={196} full={(n) => n.toLocaleString("en-US")} />
        <div className="grid grid-cols-3 gap-2">
          {FLOWS.map((f) => (
            <div key={f.name} className="glass flex min-w-0 items-end justify-between gap-3 rounded-md px-3.5 py-3">
              <span className="min-w-0"><span className="block text-caption text-ink-2">{f.name}</span><span className="mt-1 flex items-center gap-2 text-title leading-none font-medium tabular-nums">{compact(f.now)}<span className="text-caption text-ink-2 max-sm:hidden">+{change(f.now, f.then)}%</span></span></span>
              <span aria-hidden className="flex h-9 items-end gap-1 max-sm:hidden">{f.bars.map((v, i) => <span key={i} className={`w-1.5 rounded-full ${i === f.bars.length - 1 ? "bg-ink" : "bg-hover-2"}`} style={{ height: `${(v / Math.max(...f.bars)) * 100}%` }} />)}</span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Still to come in" icon="receipt" caption={`${INVOICES.length} invoices`} className="md:col-span-2 xl:col-span-5" onOpen={() => onOpen("invoices")} bodyClassName="justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><Money value={owed} size="lg" cents={false} /><Badge tone="red"><Icon name="clock" size={13} strokeWidth={2} />{Math.round((AGES[0].value / owed) * 100)}% late</Badge></div>
        <div>
          <div role="img" aria-label={AGES.map((a) => `${a.name} ${compact(a.value)}`).join(", ")} className="flex h-9 gap-1">{AGES.map((a, i) => <span key={a.name} className={`shine-lines rounded-sm ${AGE_TONES[i]}`} style={{ width: `${(a.value / owed) * 100}%` }} />)}</div>
          <div className="mt-2 flex justify-between gap-2">{AGES.map((a, i) => <span key={a.name} className="flex items-center gap-1.5 text-caption text-ink-2"><span className={`size-2 rounded-full ${AGE_TONES[i]}`} />{a.name}<span className="font-medium text-ink tabular-nums">{compact(a.value)}</span></span>)}</div>
        </div>
        <div className="stacked slip rounded-md p-4">
          <div className="flex items-center gap-3">
            <Mark name={first.client} size="lg" />
            <span className="min-w-0 flex-1"><span className="block truncate text-lead font-medium text-ink">{first.client}</span><span className="block truncate text-caption text-ink-2">{first.what}, {first.id}</span></span>
            <span className="text-right"><span className="block text-title leading-tight font-medium text-ink tabular-nums">{first.amount.toLocaleString("en-US")}</span><span className="text-caption font-medium text-red">{-first.days} days late</span></span>
          </div>
          <div className="mt-3 flex gap-2"><Button size="sm" variant="primary" icon="send" className="flex-1" onClick={() => onRemind(first.id)}>Remind</Button><Button size="sm" variant="secondary" icon="phone" className="flex-1" onClick={() => onOpen("clients")}>Call</Button></div>
        </div>
        <ul aria-label="Next invoices" className="flex flex-col gap-3">
          {[...others, next].map((i) => (
            <li key={i.id} className="flex items-center gap-3"><Mark name={i.client} /><span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{i.client}</span><span className={`block text-caption ${i.days < 0 ? "text-red" : "text-ink-2"}`}>{i.days < 0 ? `${-i.days} days late` : `Due ${i.due}`}</span></span><Money value={i.amount} size="row" cents={false} /></li>
          ))}
        </ul>
      </Panel>

      <Panel title="In and out" icon="chart-line" className="md:col-span-2 xl:col-span-5" actions={<Tabs variant="subtle" value={span} onChange={setSpan} tabs={[{ key: "4", label: "4 months" }, { key: "8", label: "8 months" }]} />} bodyClassName="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Money value={FLOWS[2].now} size="md" cents={false} /><Delta tone="up">{change(FLOWS[2].now, FLOWS[2].then)}%</Delta></span>
          <span className="flex items-center gap-3 text-caption text-ink-2"><span className="flex items-center gap-1.5"><span className="tone-1 size-2 rounded-full" />In</span><span className="flex items-center gap-1.5"><span className="tone-2 size-2 rounded-full" />Out</span></span>
        </div>
        <BandChart axis points={MONTHS.slice(-Number(span))} height={230} />
      </Panel>

      <Panel title="Income by client" icon="users" className="xl:col-span-4" onOpen={() => onOpen("clients")} bodyClassName="gap-5">
        <div className="flex items-center gap-2"><Money value={NOW.high} size="md" cents={false} /><Delta tone="up">{change(NOW.high, THEN.high)}%</Delta></div>
        <BlockBars axis label="December income by client" bars={CLIENTS} height={236} />
      </Panel>

      <Panel title="Money to last" icon="target" className="xl:col-span-3" bodyClassName="justify-between gap-4">
        <FanGauge percent={(RUNWAY.months / RUNWAY.goal) * 100} label="of three months of spending" center={<><span className="text-display-lg leading-none text-ink">{RUNWAY.months.toFixed(1)}</span><span className="mt-1 text-caption text-ink-2">of {RUNWAY.goal} months</span></>} />
        <ul className="flex flex-col gap-2">
          {[{ name: "Cash", value: CASH, tone: "tone-1" }, { name: "Costs a month", value: NOW.low, tone: "tone-2" }, { name: "Goal", value: NOW.low * RUNWAY.goal, tone: "tone-4" }].map((r) => <li key={r.name} className="flex items-center gap-2 text-body text-ink-2"><span className={`h-4 w-1.5 rounded-full ${r.tone}`} />{r.name}<span className="ml-auto font-medium text-ink tabular-nums">{compact(r.value)}</span></li>)}
        </ul>
      </Panel>

      <Panel title="Spending by day" icon="wallet" className="md:col-span-2 xl:col-span-5" actions={<Badge>{compact(spent)}</Badge>} onOpen={() => onOpen("spending")} bodyClassName="gap-4">
        <DotGrid label="Spending by day" columns={DAYS.slice(-14).map((d) => d.short)} names={DAYS.slice(-14).map((d) => d.full)} rows={KINDS} values={SPEND.map((r) => r.slice(-14))} start={12} />
        <div className="grid grid-cols-4 gap-2">{byKind.map((k, i) => <span key={k.name} className="min-w-0"><span className={`shine block h-1.5 rounded-full ${DOTS[i]}`} /><span className="mt-2 block truncate text-caption text-ink-2">{k.name}</span><span className="block text-body font-medium text-ink tabular-nums">{Math.round((k.value / spent) * 100)}%</span></span>)}</div>
      </Panel>
      <Entries className="md:col-span-2 xl:col-span-7" onOpen={() => onOpen("spending")} />
    </div>
  );
}
