/* Brief
   Reader:   the saver, comparing what they hold
   Question: which one earns, which one loses, and what did it pay me?
   Action:   open one and read its year
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Money from "@/formic/components/Money";
import Panel from "@/formic/components/Panel";
import PickList from "@/formic/components/PickList";
import { Delta } from "@/formic/components/StatCard";
import { BarChart, DonutChart, LineChart, compact } from "@/formic/components/charts";
import { Badge, IconTile } from "@/formic/components/primitives";
import { HOLDINGS, KINDS, MONTHS, PAID_OUT, TOTAL, paidOut, storyOf } from "./data";

const LIST = [...HOLDINGS].sort((a, b) => b.value - a.value), RANK = [...HOLDINGS].sort((a, b) => b.change - a.change);
const COLORS = ["bright", "ink", 3, "rest"] as const;
export default function Holdings() {
  const [open, setOpen] = useState(LIST[1].id);
  const one = HOLDINGS.find((h) => h.id === open) ?? LIST[0], story = storyOf(one);
  return (
    <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      <Panel title="Six holdings" className="lg:col-span-5" actions={<Badge>{compact(TOTAL)}</Badge>}>
        <PickList className="flex-1" label="What you own, largest first" tone="ink" active={open} onPick={setOpen} items={LIST.map((h) => ({ key: h.id, title: h.name, detail: h.detail, leading: <IconTile icon={h.icon} />, value: compact(h.value) }))} />
      </Panel>
      <Panel title={one.name} tone="bright" padding="lg" className="max-lg:order-first lg:col-span-7" actions={<Badge>{one.kind}</Badge>} bodyClassName="gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3"><Money value={one.value} cents={false} size="xl" /><Delta tone={one.change < 0 ? "down" : "up"}>{Math.abs(one.change)}%</Delta></div>
        <LineChart key={one.id} fill height={170} curve="smooth" floor={false} points="hover" labels={MONTHS} series={[{ name: one.name, color: "bright", values: story.months }]} />
        <dl className="grid grid-cols-3 gap-2">
          {[["In January", compact(story.start)], [story.grew < 0 ? "Lost" : "Grew by", compact(Math.abs(story.grew))], ["Paid you", story.paid ? compact(story.paid) : "Nothing"]].map(([name, value]) => <div key={name} className="min-w-0 rounded-md bg-inset px-4 py-3"><dt className="truncate text-caption text-ink-2">{name}</dt><dd className="mt-0.5 truncate text-title font-medium text-ink tabular-nums">{value}</dd></div>)}
        </dl>
      </Panel>

      <Panel title="Change this year" className="lg:col-span-5"><BarChart fill height={220} valuePosition="bar" shape="capsule" rest="stripes" highlight={0} labels={RANK.map((h) => h.name.split(" ")[0])} series={[{ name: "Change", values: RANK.map((h) => h.change) }]} format={(n) => `${String(n).replace("-", "−")}%`} /></Panel>
      <Panel title="Kinds" className="lg:col-span-4" bodyClassName="justify-center"><DonutChart thick legend="list" size={150} label="Your money by kind" center={<><span className="text-heading font-medium text-ink">{compact(TOTAL)}</span><span className="text-caption text-ink-2">in all</span></>} segments={KINDS.map((k, i) => ({ ...k, color: COLORS[i] }))} /></Panel>
      <Panel title="Paid out" className="lg:col-span-3" actions={<Badge>{compact(paidOut)}</Badge>}><BarChart fill height={200} valuePosition="bar" rest="stripes" shape="capsule" highlight={1} labels={PAID_OUT.map((q) => q.label)} series={[{ name: "Paid out", values: PAID_OUT.map((q) => q.value) }]} /></Panel>
    </div>
  );
}
