/* Brief
   Reader:   the studio lead, Monday morning, on a laptop
   Question: did we collect enough this month, and who still owes us?
   Action:   open the late invoice
   Size:     app (asked for: "a dashboard for the studio")
   Register: analytical (four figures, the trend, who to chase)

   The same numbers on Formic 0.6.0, built the way AGENTS.md says to today: the
   "before" side of the comparison. Nothing here uses the new pieces.
*/
import AppShell from "../../components/AppShell";
import Button from "../../components/Button";
import Panel from "../../components/Panel";
import { BarChart, BarList, DonutChart, LineChart } from "../../components/charts";
import { MetricRow, StatCard } from "../../components/StatCard";
import { DUE, PERIODS, SOURCES, money } from "./data";

export default function Classic({ theme, onTheme, open }: { theme: "light" | "dark"; onTheme: () => void; open: (what: string) => void }) {
  const p = PERIODS.month;
  return (
    <AppShell theme={theme} onTheme={onTheme} onSelect={open} title="Overview" caption="How the studio is doing this month compared with last month" actions={<><Button variant="secondary" icon="download">Export</Button><Button variant="accent" icon="plus">New invoice</Button></>}>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="receipt" iconTone="accent" label="Collected" caption="This month, all clients" display="ETB 432K" delta="+31%" trend={p.collected} />
        <StatCard icon="clock" label="Still owed" caption="Invoices not paid yet" display="ETB 612K" delta="-8%" deltaTone="up" />
        <StatCard icon="file" label="Proposals won" caption="Share of proposals sent" display="64%" delta="+4" trend={p.spark} trendTone={2} />
        <StatCard icon="users" label="Hours worked" caption="Everyone, this month" display="146h" delta="9h" deltaTone="flat" />
      </div>
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-5">
        <Panel title="Money collected" caption="By month, last six months" className="lg:col-span-3"><BarChart fill height={260} axis format={money} labels={p.months} series={[{ name: "Collected", values: p.collected }]} /></Panel>
        <Panel title="Site visits" caption="By day, this week" className="lg:col-span-2"><LineChart fill height={230} labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} series={[{ name: "Visits", values: [451, 641, 790, 675, 470, 174, 143] }]} /></Panel>
      </div>
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
        <Panel title="Income by service" caption="December, in ETB"><DonutChart size={150} label="Income by service" format={money} segments={SOURCES} /></Panel>
        <Panel title="Unpaid invoices" caption="Clients to follow up with">{DUE.map((d) => <MetricRow key={d.id} label={d.client} detail={`${d.what}, ${d.days.toLowerCase()}`} value={d.amount} />)}</Panel>
        <Panel title="Top services" caption="Projects this year"><BarList fill /></Panel>
      </div>
    </AppShell>
  );
}
