/* Brief
   Reader:   the owner, on a quiet Saturday with the bills
   Question: who paid me this month, and is there enough for what leaves next?
   Action:   pay a bill, find a payment by name
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import EmptyState from "@/formic/components/EmptyState";
import Input from "@/formic/components/Input";
import Money from "@/formic/components/Money";
import MoneyList, { type MoneyRow } from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import { MetricRow } from "@/formic/components/StatCard";
import Tabs from "@/formic/components/Tabs";
import { BarList, LineChart, compact } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import { LEAVES, NEXT_DAYS, PAYERS, REGULAR, monthIn } from "./data";

export default function Payments({ balance, moves, bills, onPay, onLater }: { balance: number; moves: MoneyRow[]; bills: MoneyRow[]; onPay: (id: string) => void; onLater: (id: string) => void }) {
  const [side, setSide] = useState("all");
  const [words, setWords] = useState("");
  const rows = moves.filter((m) => (side === "all" || (side === "in" ? m.amount > 0 : m.amount < 0)) && m.name.toLowerCase().includes(words.trim().toLowerCase()));
  const left = NEXT_DAYS.map((_, day) => bills.reduce((n, b) => (LEAVES[b.id] <= day ? n + b.amount : n), balance));
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Left after the bills" tone="bright" padding="lg" className="lg:col-span-7" actions={<Badge>Next 10 days</Badge>} bodyClassName="gap-4">
        <Money value={left[left.length - 1]} cents={false} />
        <LineChart fill height={170} curve="step" floor={false} points="hover" labels={NEXT_DAYS} series={[{ name: "In the account", color: "bright", values: left }]} />
      </Panel>
      <Panel title="Who paid in December" padding="lg" className="lg:col-span-5" bodyClassName="gap-5">
        <Money value={monthIn} cents={false} />
        <BarList fill items={PAYERS} format={compact} />
      </Panel>

      <Panel
        title="All payments" className="lg:col-span-7"
        actions={<><Input type="search" size="sm" width="w-36 max-sm:hidden" leadingIcon="search" aria-label="Search payments" placeholder="Search" value={words} onChange={(e) => setWords(e.target.value)} /><Tabs variant="subtle" value={side} onChange={setSide} tabs={[{ key: "all", label: "All" }, { key: "in", label: "In" }, { key: "out", label: "Out" }]} /></>}
      >
        {rows.length ? <MoneyList label="Payments" rows={rows} className="justify-start!" /> : <EmptyState size="sm" kind="search" query={words.trim()} />}
      </Panel>
      <div className="flex min-w-0 flex-col gap-3.5 lg:col-span-5">
        <Panel title="Pay next" actions={<Badge>{bills.length}</Badge>}>{bills.length ? <MoneyList className="justify-start!" label="Bills to pay" rows={bills} cents={false} onApprove={onPay} onSkip={onLater} /> : <EmptyState size="sm" title="Nothing to pay" />}</Panel>
        <Panel title="Goes out by itself" className="flex-1" bodyClassName="justify-between">
          {REGULAR.map((r) => <MetricRow key={r.name} icon={r.icon} label={r.name} value={r.amount.toLocaleString("en-US")} meta={r.when} />)}
        </Panel>
      </div>
    </div>
  );
}
