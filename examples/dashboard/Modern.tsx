/* Brief
   Reader:   the studio lead, Monday morning, on a laptop or a phone
   Question: did we collect enough this month, and who still owes us?
   Action:   open the late invoice, or send the reminder that is ready
   Size:     app (asked for: "a dashboard for the studio")
   Register: analytical (four figures, the trend, when visitors come, who to chase)
*/
import { useRef, useState } from "react";
import AppShell from "../../components/AppShell";
import Button from "../../components/Button";
import Panel from "../../components/Panel";
import Tabs from "../../components/Tabs";
import { BarChart, DonutChart, HeatGrid } from "../../components/charts";
import { StatCard } from "../../components/StatCard";
import { useMorph } from "../../components/hooks";
import { Avatar, Badge, Progress } from "../../components/primitives";
import { DUE, MONTH_NAMES, PERIODS, SOURCES, WEEKS, birr, money, weeksOf, type PeriodKey } from "./data";

const NAV = [
  { items: [
    { key: "overview", label: "Overview", icon: "home" as const },
    { key: "invoices", label: "Invoices", icon: "receipt" as const, count: "5" },
    { key: "proposals", label: "Proposals", icon: "file" as const, count: "2" },
    { key: "clients", label: "Clients", icon: "users" as const },
    { key: "traffic", label: "Site traffic", icon: "chart-line" as const },
    { key: "settings", label: "Settings", icon: "gear" as const },
  ] },
];

export default function Modern({ theme, onTheme, open }: { theme: "light" | "dark"; onTheme: () => void; open: (what: string) => void }) {
  const [period, setPeriod] = useState<PeriodKey>("month");
  const p = PERIODS[period];
  const last = p.collected.length - 1;
  const peak = period === "week" ? 3 : last;
  /* the cards arrive once; a new period only redraws its charts */
  const [touched, setTouched] = useState(false);
  const arrive = touched ? "" : "motion-cards";
  /* press a month and the chart zooms into its weeks */
  const [month, setMonth] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);
  const morph = useMorph();
  const spot = (i: number) => (i + 0.5) / p.months.length;
  const zoomIn = async (i: number) => {
    await morph({ from: plot.current, to: () => plot.current, update: () => { setTouched(true); setMonth(i); }, kind: "zoom-in", originX: spot(i) });
    plot.current?.closest("section, div.rounded-card")?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
  };
  const zoomOut = async () => {
    if (month === null) return;
    await morph({ from: plot.current, to: () => plot.current, update: () => setMonth(null), kind: "zoom-out", originX: spot(month) });
    plot.current?.querySelectorAll("button")[month]?.focus({ preventScroll: true });
  };
  const weeks = month === null ? [] : weeksOf(p.collected[month]);
  const best = weeks.indexOf(Math.max(...weeks));
  return (
    <AppShell
      user={{ name: "Eyosiyas Ketema", detail: "Admin" }}
      sections={NAV} active="overview" onSelect={open} theme={theme} onTheme={onTheme}
      title="Good morning, Eyosiyas"
      actions={<>
        <Tabs variant="pill" value={period} onChange={(k) => { setTouched(true); setMonth(null); setPeriod(k as PeriodKey); }} tabs={[{ key: "week", label: "Week" }, { key: "month", label: "Month" }, { key: "year", label: "Year" }]} />
        <Button variant="accent" icon="plus" onClick={() => open("New invoice")}>New invoice</Button>
      </>}
    >
      <div className={`grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4 ${arrive}`} key={period}>
        <StatCard layout="figure" tone="bright" label="Collected" display={<><span className="text-title">ETB </span>{p.total}</>} delta={p.delta} caption={p.vs} trend={p.collected} trendKind="bars" highlight={peak} onOpen={() => open("Invoices")} />
        <StatCard layout="figure" label="Still owed" display={<><span className="text-title">ETB </span>{p.due}</>} delta={p.dueDelta} deltaTone={p.dueDelta.startsWith("-") ? "up" : "down"} deltaArrow={p.dueDelta.startsWith("-") ? "down" : "up"} caption="5 clients" onOpen={() => open("Invoices")} />
        <StatCard layout="figure" label="Proposals won" display={p.win} delta={p.winDelta} caption="points" trend={p.spark} trendSmooth onOpen={() => open("Proposals")} />
        <StatCard layout="figure" label="Hours worked" display={p.hours} caption={p.hoursDelta} onOpen={() => open("Hours")} />
      </div>

      <div className={`grid grid-cols-1 gap-3.5 lg:grid-cols-5 ${arrive}`}>
        <Panel title={month === null ? "Money collected" : `${MONTH_NAMES[month]} by week`} className="lg:col-span-3" onOpen={month === null ? () => open("Money collected") : undefined}
          actions={month !== null && <Button size="sm" variant="secondary" icon="chevron-left" onClick={zoomOut}>All months</Button>}>
          <div ref={plot} className="flex min-h-0 flex-1 flex-col" onKeyDown={(e) => { if (e.key === "Escape") zoomOut(); }}>
            {month === null
              ? <BarChart key={period} animate={!touched || period !== "month"} fill height={260} axis shape="capsule" rest="stripes" highlight={peak} callout={birr(p.collected[peak])} format={money} labels={p.months} series={[{ name: "Collected", values: p.collected }]} onSelect={period === "month" ? zoomIn : undefined} />
              : <BarChart key={`m${month}`} animate={false} fill height={260} axis shape="capsule" rest="stripes" highlight={best} callout={birr(weeks[best])} format={money} labels={WEEKS} series={[{ name: "Collected", values: weeks }]} />}
          </div>
        </Panel>
        <Panel title="When people visit" className="lg:col-span-2" onOpen={() => open("Site traffic")}>
          <HeatGrid fill height={230} />
        </Panel>
      </div>

      <div className={`grid grid-cols-1 gap-3.5 lg:grid-cols-3 ${arrive}`}>
        <Panel title="Where it came from" onOpen={() => open("Income by service")}>
          <DonutChart thick size={190} label="Income by service" legend="list" format={money}
            segments={[{ ...SOURCES[0], color: "bright" }, { ...SOURCES[1], color: "ink" }, { ...SOURCES[2], color: 3 }, { ...SOURCES[3], color: "rest" }]}
            center={<><span className="text-heading font-medium text-ink tabular-nums">432K</span><span className="text-caption text-ink-2">December</span></>} />
        </Panel>
        <Panel title="Who to chase" onOpen={() => open("Invoices")}>
          <ul className="flex flex-1 flex-col justify-between">
            {DUE.map((d) => (
              <li key={d.id} className="flex items-center gap-3 border-t border-line-soft py-2.5 first:border-t-0">
                <Avatar name={d.client} size="lg" />
                <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{d.client}</span><span className="block truncate text-body text-ink-2 tabular-nums">{d.amount}</span></span>
                <Badge tone={d.tone}>{d.days}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="flex min-w-0 flex-col gap-3.5">
          <Panel title="December target">
            <div className="flex flex-1 flex-col justify-between gap-4">
              <p className="text-body text-ink-2"><span className="text-display-lg leading-none font-medium text-ink tabular-nums">72%</span> of ETB 600K</p>
              <Progress size="lg" tone="bright" rest="stripes" value={72} label="December target" />
            </div>
          </Panel>
          <Panel title="Northwind reminder, ready to send" tone="ink">
            <div className="flex flex-1 items-end justify-between gap-3">
              <p className="text-body text-ink-2"><span className="mb-1.5 block text-display-lg leading-none font-medium whitespace-nowrap text-ink tabular-nums"><span className="text-title">ETB </span>289K</span>12 days late</p>
              <Button variant="secondary" onClick={() => open("Reminder")}>Review</Button>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
