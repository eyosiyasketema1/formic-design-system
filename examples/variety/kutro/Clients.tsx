/* Brief
   Reader:   the accountant, before a call with a client
   Question: what did they bring, how long do they take to pay, and what is open?
   Action:   pick a client, call them
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { useToast } from "@/formic/components/Toast";
import { BarChart, compact } from "@/formic/components/charts";
import { Badge } from "@/formic/components/primitives";
import { INVOICES, PEOPLE, SETTLED, clientMonths } from "./data";
import Mark from "./Mark";

const year = PEOPLE.reduce((n, c) => n + c.year, 0);
export default function Clients() {
  const toast = useToast();
  const [open, setOpen] = useState(PEOPLE[0].id);
  const one = PEOPLE.find((c) => c.id === open) ?? PEOPLE[0], months = clientMonths(one);
  const work = [...INVOICES, ...SETTLED].filter((i) => i.client === one.name).slice(0, 3);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Income this year" icon="chart-line" tone="deep" padding="lg" className="lg:col-span-12" bodyClassName="gap-6 lg:flex-row! lg:items-end">
        <div className="shrink-0 lg:w-72"><Money value={year} size="xl" cents={false} /></div>
        <ul aria-label="Income this year by client" className="flex h-36 min-w-0 flex-1 items-end gap-2 overflow-x-auto max-sm:h-44">{PEOPLE.map((c) => <li key={c.id} className="fill-pane flex min-w-24 flex-col justify-between rounded-md p-3" style={{ flexGrow: c.year, flexBasis: 0, height: `${45 + (c.year / PEOPLE[0].year) * 55}%` }}><span className="truncate text-body font-medium">{c.name}</span><span className="truncate text-caption tabular-nums text-ink-2">{compact(c.year)}</span></li>)}</ul>
      </Panel>
      <Panel title="Clients" icon="users" className="lg:col-span-5" actions={<Badge>Days to pay</Badge>}>
        <PickList className="flex-1" label="Clients" tone="ink" active={open} onPick={setOpen} items={PEOPLE.map((c) => ({ key: c.id, title: c.name, detail: c.what, leading: <Mark name={c.name} />, value: c.wait }))} />
      </Panel>
      <Panel title={one.name} icon="folder" className="lg:col-span-7" actions={<Button size="sm" variant="secondary" icon="phone" onClick={() => toast({ title: `Calling ${one.name}` })}>Call</Button>} bodyClassName="gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Money value={months[5].value} cents={false} />
          <span className="flex gap-2"><Badge>December</Badge><Badge tone={one.wait > 25 ? "orange" : "green"}>{one.wait} days to pay</Badge></span>
        </div>
        <BarChart key={one.id} fill height={150} valuePosition="bar" shape="capsule" rest="stripes" highlight={5} labels={months.map((m) => m.month)} series={[{ name: "Income", values: months.map((m) => m.value) }]} />
        <ul aria-label={`Work for ${one.name}`} className="flex flex-col gap-2">
          {work.map((i) => (
            <li key={i.id} className="flex min-h-12 items-center gap-3 rounded-md bg-inset px-4">
              <span className="min-w-0 flex-1 truncate text-body font-medium text-ink">{i.what}</span>
              <Badge tone={"took" in i ? "green" : i.days < 0 ? "red" : undefined}>{"took" in i ? "Paid" : i.days < 0 ? `${-i.days} days late` : `Due ${i.due}`}</Badge>
              <Money value={i.amount} size="row" cents={false} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
