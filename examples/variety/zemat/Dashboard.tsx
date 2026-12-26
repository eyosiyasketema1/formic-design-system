/* Brief
   Reader:   the office manager, four days before payday
   Question: who can be paid, and who is still held up?
   Action:   look at one payslip, clear a person, tick a step
   Size:     dashboard
   Register: analytical
*/
import { useState } from "react";
import BlockShare from "@/formic/components/BlockShare";
import Button from "@/formic/components/Button";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import Receipt from "@/formic/components/Receipt";
import RulerBar from "@/formic/components/RulerBar";
import SpikeLine from "@/formic/components/SpikeLine";
import { Avatar, Badge, Checkbox } from "@/formic/components/primitives";
import { compact } from "@/formic/components/charts";
import { COST, NET, PAYDAYS, PENSION, STEPS, TAX, type Person } from "./data";

export default function Dashboard({ people, onReady, onOpen }: { people: Person[]; onReady: (id: string) => void; onOpen: (page: "people" | "paydays") => void }) {
  const held = people.filter((p) => p.state !== "Ready"), ready = people.length - held.length;
  const hours = held.filter((p) => p.state === "Check hours").length;
  const shown = [...held, ...people.filter((p) => p.state === "Ready")].slice(0, 6);
  const [open, setOpen] = useState(shown[0].id);
  const [done, setDone] = useState(STEPS.filter((s) => s.done).map((s) => s.id));
  const one = people.find((p) => p.id === open) ?? people[0];
  return (
    <div className="flex flex-col gap-3.5">
      <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-[5fr_4fr_4fr]">
        <Panel title="Pay by month" padding="lg" onOpen={() => onOpen("paydays")} bodyClassName="gap-4" className="md:col-span-2 xl:col-span-1">
          <Money value={COST} cents={false} />
          <SpikeLine items={PAYDAYS} height={176} label="Total pay by month" />
        </Panel>
        <Panel title="Ready to pay" padding="lg" bodyClassName="justify-between gap-5">
          <p className="flex items-baseline gap-2 text-display-lg leading-none text-ink tabular-nums">{ready}<span className="text-lead text-ink-2">of {people.length} people</span></p>
          <RulerBar label="People ready to pay" value={ready} coming={hours} max={people.length} steps={4} format={String} />
          <dl className="grid grid-cols-3 gap-2">
            {[["Ready", ready], ["Hours", hours], ["No account", held.length - hours]].map(([name, n]) => <div key={name} className="flex flex-col-reverse gap-1"><dt className="truncate text-caption text-ink-2">{name}</dt><dd className="text-title font-medium text-ink tabular-nums">{n}</dd></div>)}
          </dl>
        </Panel>
        <Panel title="Where it goes" padding="lg">
          <BlockShare label="December pay by where it goes" parts={[{ name: "People", value: NET }, { name: "Income tax", value: TAX }, { name: "Pension", value: PENSION }]} />
        </Panel>
      </div>

      <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-[4fr_5fr_4fr]">
        <Panel title="Payslip" actions={one.state === "Ready" ? <Badge tone="green">Ready</Badge> : <Button size="sm" variant="primary" onClick={() => onReady(one.id)}>Mark ready</Button>} bodyClassName="gap-3">
          <Receipt
            head={<span className="flex items-center gap-3"><Avatar name={one.name} size="lg" /><span className="min-w-0"><span className="block truncate text-lead font-medium text-ink">{one.name}</span><span className="block text-body text-ink-2">{one.role}</span></span></span>}
            lines={[{ name: "Base pay", value: one.base }, { name: "Overtime", value: one.extra }, { name: "Income tax", value: -one.tax }, { name: "Pension", value: -one.pension }]}
          />
        </Panel>
        <Panel title="Waiting first" onOpen={() => onOpen("people")}>
          <PickList label="People, waiting first" active={open} onPick={setOpen} tone="ink" className="flex-1" items={shown.map((p) => ({ key: p.id, title: p.name, detail: p.state === "Ready" ? p.role : p.state, value: compact(p.net) }))} />
        </Panel>
        <Panel title="Before Wednesday" actions={<Badge>{done.length} of {STEPS.length}</Badge>} bodyClassName="justify-between gap-1" className="md:col-span-2 xl:col-span-1">
          {STEPS.map((s) => (
            <div key={s.id} className="flex min-h-12 items-center justify-between gap-3 rounded-md bg-inset px-3.5">
              <Checkbox label={s.label} checked={done.includes(s.id)} onChange={(on) => setDone((all) => (on ? [...all, s.id] : all.filter((d) => d !== s.id)))} className="flex-1" />
              <span className="shrink-0 text-caption text-ink-2">{s.by}</span>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
