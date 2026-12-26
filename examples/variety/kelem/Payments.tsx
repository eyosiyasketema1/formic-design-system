/* Brief
   Reader:   the owner, looking for one payment
   Question: did it come in, or go out?
   Action:   find it by name
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import EmptyState from "@/formic/components/EmptyState";
import Input from "@/formic/components/Input";
import MoneyList, { type MoneyRow } from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import Tabs from "@/formic/components/Tabs";

export default function Payments({ moves, bills, onPay, onLater }: { moves: MoneyRow[]; bills: MoneyRow[]; onPay: (id: string) => void; onLater: (id: string) => void }) {
  const [side, setSide] = useState("all");
  const [words, setWords] = useState("");
  const rows = moves.filter((m) => (side === "all" || (side === "in" ? m.amount > 0 : m.amount < 0)) && m.name.toLowerCase().includes(words.trim().toLowerCase()));
  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[7fr_4fr] lg:items-start">
      <Panel
        title={<Tabs variant="subtle" value={side} onChange={setSide} tabs={[{ key: "all", label: "All" }, { key: "in", label: "In" }, { key: "out", label: "Out" }]} />}
        actions={<Input type="search" width="w-44 sm:w-56" leadingIcon="search" aria-label="Search payments" placeholder="Search" value={words} onChange={(e) => setWords(e.target.value)} />}
      >
        {rows.length ? <MoneyList label="Payments" rows={rows} /> : <EmptyState size="sm" kind="search" query={words.trim()} />}
      </Panel>
      <Panel title="Pay next">{bills.length ? <MoneyList className="justify-start!" label="Bills to pay" rows={bills} cents={false} onApprove={onPay} onSkip={onLater} /> : <EmptyState size="sm" title="Nothing to pay" />}</Panel>
    </div>
  );
}
