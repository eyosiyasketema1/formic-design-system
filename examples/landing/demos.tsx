import { useState } from "react";
import AppShell from "../../components/AppShell";
import Board from "../../components/Board";
import Button from "../../components/Button";
import { LevelTile } from "../../components/LevelTile";
import Panel from "../../components/Panel";
import PickList from "../../components/PickList";
import { MetricRow, StatCard, StatStrip } from "../../components/StatCard";
import { BarChart, HeatGrid, LineChart, ShareBar } from "../../components/charts";
import type { LookKey } from "./looks";

const GAP = "gap-3.5";

function Studio() {
  return (
    <>
      <div className={`grid grid-cols-1 sm:grid-cols-3 ${GAP}`}>
        <StatCard layout="figure" tone="bright" label="Collected" display="432K" delta="+31%" caption="vs Nov" trend={[214, 268, 196, 301, 330, 432]} trendKind="bars" highlight={5} />
        <StatCard layout="figure" label="Still owed" display="612K" delta="-8%" deltaArrow="down" caption="5 clients" />
        <StatCard layout="figure" label="Proposals won" display="64%" delta="+4" caption="points" trend={[52, 55, 51, 58, 60, 64]} trendSmooth />
      </div>
      <div className={`grid flex-1 grid-cols-1 lg:grid-cols-5 ${GAP}`}>
        <Panel title="Money collected" className="lg:col-span-3">
          <BarChart fill height={270} axis shape="capsule" rest="stripes" highlight={5} callout="432K" format={(n) => `${n}K`} labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]} series={[{ name: "Collected", values: [214, 268, 196, 301, 330, 432] }]} />
        </Panel>
        <Panel title="When people visit" className="lg:col-span-2"><HeatGrid fill height={250} /></Panel>
      </div>
    </>
  );
}

function Kitchen() {
  return (
    <>
      <StatStrip items={[{ label: "Open orders", display: "8" }, { label: "Running late", display: "3", tone: "down" }, { label: "Average tonight, goal 25", display: "21 min" }]} />
      <Board defaultColumns={[
        { key: "new", title: "To start", cards: [
          { id: "8", title: "Table 8", detail: "2 osso buco, 1 branzino", badge: "17 min left", people: [{ name: "Marta Conti" }] },
          { id: "11", title: "Table 11", detail: "1 branzino, 1 cacio e pepe", badge: "20 min left", people: [{ name: "Elio Greco" }] },
          { id: "3", title: "Table 3", detail: "2 tagliatelle, 1 burrata", badge: "22 min left", people: [{ name: "Sofia Riva" }] },
        ] },
        { key: "cooking", title: "Cooking", cards: [
          { id: "14", title: "Table 14", detail: "2 branzino, 1 osso buco", badge: "11 min late", badgeTone: "red", progress: 40, lead: true, people: [{ name: "Marta Conti" }] },
          { id: "5", title: "Table 5", detail: "1 tagliata, 2 cacio e pepe", badge: "4 min late", badgeTone: "red", progress: 60, people: [{ name: "Elio Greco" }] },
          { id: "9", title: "Table 9", detail: "2 risotto, 1 branzino", badge: "4 min left", badgeTone: "orange", progress: 70, people: [{ name: "Elio Greco" }] },
        ] },
        { key: "pass", title: "At the pass", cards: [
          { id: "7", title: "Table 7", detail: "2 tagliatelle, 1 tagliata", badge: "2 min late", badgeTone: "red", people: [{ name: "Sofia Riva" }] },
          { id: "12", title: "Table 12", detail: "2 risotto", badge: "8 min left", people: [{ name: "Sofia Riva" }] },
        ] },
        { key: "served", title: "Just served", count: 14, cards: [
          { id: "4", title: "Table 4", detail: "2 risotto, 1 burrata", badge: "23 min", people: [{ name: "Sofia Riva" }] },
          { id: "10", title: "Table 10", detail: "3 branzino", badge: "31 min", people: [{ name: "Elio Greco" }] },
          { id: "1", title: "Table 1", detail: "2 tagliatelle", badge: "21 min", people: [{ name: "Marta Conti" }] },
        ] },
      ]} />
    </>
  );
}

const HOURS = ["6am", "7am", "8am", "9am", "10am", "11am", "12pm", "1pm"];
function Solar() {
  return (
    <div className={`grid flex-1 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[1fr_auto] ${GAP}`}>
      <Panel tone="ink" padding="lg" title="Today" caption="kWh in each hour" className="sm:col-span-2 lg:row-span-2">
        <LineChart fill height={300} axis curve="smooth" points="hover" tooltip="shared" labels={HOURS} format={(n) => n.toFixed(1)}
          series={[{ name: "Made", values: [0.2, 0.7, 1.6, 2.7, 3.8, 4.6, 5.1, 5.2], color: "bright" }, { name: "Used", values: [0.6, 1.8, 1.4, 0.6, 0.5, 0.7, 1.6, 1.1], color: "ink" }]}
          callout={{ index: 7, label: "5.2 made" }} />
      </Panel>
      <LevelTile label="Battery" size="lg" value={78} caption="Full at 4 pm" tone="bright" className="min-h-64 lg:row-span-2" />
      <LevelTile label="Car" value={46} caption="184 km, plugged in" className="min-h-48" />
      <Panel title="Right now" caption="5.2 kW of sun" bodyClassName="justify-end gap-4">
        <ShareBar parts={[{ name: "House", value: 1.1 }, { name: "Battery", value: 1.5 }, { name: "Grid", value: 2.6 }]} labels={false} />
        <div>
          <MetricRow label="House" value="1.1 kW" />
          <MetricRow label="Battery" value="1.5 kW" />
          <MetricRow label="Grid" value="2.6 kW" />
        </div>
      </Panel>
    </div>
  );
}

const PUPILS = [
  { key: "kidus", title: "Kidus Worku", detail: "Amharic A1", behind: 7, quiz: [80, 74, 72, 66, 58, 52, 44, 38] },
  { key: "tara", title: "Tara Pillai", detail: "Hindi A1", behind: 6, quiz: [71, 70, 66, 61, 60, 55, 50, 47] },
  { key: "noah", title: "Noah Birch", detail: "Amharic A1", behind: 5, quiz: [64, 66, 61, 60, 57, 55, 56, 51] },
  { key: "amal", title: "Amal Dusée", detail: "Tigrinya A1", behind: 4, quiz: [77, 75, 76, 70, 68, 64, 63, 60] },
  { key: "meron", title: "Meron Lakew", detail: "Amharic B1", behind: 4, quiz: [82, 80, 74, 75, 70, 69, 66, 64] },
];
function School() {
  const [open, setOpen] = useState("kidus");
  const pupil = PUPILS.find((p) => p.key === open)!;
  return (
    <div className={`grid flex-1 grid-cols-1 lg:grid-cols-[7fr_5fr] ${GAP}`}>
      <Panel title="Falling behind" caption="Lessons behind the class">
        <PickList label="Pupils falling behind" active={open} onPick={setOpen} className="flex-1" items={PUPILS.map((p) => ({ key: p.key, title: p.title, detail: p.detail, value: p.behind }))} />
      </Panel>
      <Panel tone="ink" padding="lg" title={pupil.title} caption={pupil.detail} bodyClassName="gap-5">
        <p className="flex items-end gap-3"><span className="text-display-xl leading-none font-medium text-ink tabular-nums">{pupil.behind}</span><span className="text-lead text-ink-2">lessons behind</span></p>
        <LineChart key={open} fill axis height={190} points="hover" labels={["1", "2", "3", "4", "5", "6", "7", "8"]} format={(n) => `${n}%`} className="flex-1"
          series={[{ name: "Weekly quiz", color: "bright", values: pupil.quiz }, { name: "Class average", style: "dashed", values: [78, 76, 77, 75, 76, 74, 75, 73] }]}
          callout={{ index: 7, label: `${pupil.quiz[7]}%` }} />
      </Panel>
    </div>
  );
}

const item = (key: string, label: string, icon: string, count?: string) => ({ key, label, icon: icon as "home", count });
const SHELLS = {
  studio: { rail: "full", name: "Formic Studio", title: "Good morning", nav: [item("home", "Overview", "home"), item("inv", "Invoices", "receipt", "5"), item("pro", "Proposals", "file", "2"), item("cli", "Clients", "users"), item("web", "Site traffic", "chart-line")], action: "New invoice", Page: Studio, fit: 612 },
  kitchen: { rail: "full", name: "Tosca", title: "Kitchen", nav: [item("home", "Kitchen", "clipboard", "8"), item("all", "All orders", "receipt", "23")], action: "New order", Page: Kitchen, fit: 612 },
  solar: { rail: "top", name: "Wattly", title: "13.8 kWh ahead", nav: [item("home", "Home", "home"), item("pan", "Panels", "sun"), item("bat", "Battery", "battery"), item("car", "Car", "bolt")], action: "Charge car", Page: Solar, fit: 528 },
  school: { rail: "inset", name: "Abugida Academy", title: "Week 8 of 14", nav: [item("home", "Overview", "home"), item("all", "All pupils", "users")], action: "Plan catch-up", Page: School, fit: 570 },
} as const;

/** One app in a window on a wide screen; on a narrow one its page alone, because a menu inside a page inside a phone helps nobody. */
export default function Demo({ look, wide, theme, onTheme }: { look: LookKey; wide: boolean; theme: "light" | "dark"; onTheme: () => void }) {
  const s = SHELLS[look];
  /* in the window the page is as tall as the window, so no app ends in an empty strip */
  const page = <div className={`flex flex-col ${GAP}`} style={wide ? { minHeight: s.fit } : undefined}><s.Page /></div>;
  if (!wide) return page;
  return (
    <div className="corner-apart h-full overflow-hidden rounded-card border border-line-soft bg-canvas">
      <AppShell fill={false} className="h-full" rail={s.rail} sections={[{ items: [...s.nav] }]} active="home" workspace={{ name: s.name, monogram: s.name.slice(0, 1), logo: undefined }} user={null} theme={theme} onTheme={onTheme} title={s.title} actions={<Button variant="accent">{s.action}</Button>}>
        {page}
      </AppShell>
    </div>
  );
}
