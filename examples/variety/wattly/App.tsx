/* Brief
   Reader:   anyone in the family, on a phone in the kitchen or the tablet on the wall
   Question: do we make more than we use, and is there sun left for the car?
   Action:   start or stop charging the car on spare sun
   Size:     app (asked for: "a dashboard for Wattly"; its other pages are the three things the person named)
   Register: analytical
   Opening:  tiles (from pick_look: energy, Levels)
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import Button from "@/formic/components/Button";
import DayPlan, { type PlanRow } from "@/formic/components/DayPlan";
import { LevelTile } from "@/formic/components/LevelTile";
import Panel from "@/formic/components/Panel";
import { StatCard } from "@/formic/components/StatCard";
import { useToast } from "@/formic/components/Toast";
import { BarChart, LineChart, ShareBar } from "@/formic/components/charts";
import { BatteryPage, CarPage, PanelsPage } from "./pages";
import { CAR, HOURS, MADE, NOW, USED, WEEK, batteryPercent, carAfter, carKm, kw, later, made, now, saved, usd, used } from "./data";

type Page = "home" | "panels" | "battery" | "car";
const NAV = [{ items: [
  { key: "home", label: "Home", icon: "home" as const },
  { key: "panels", label: "Panels", icon: "sun" as const },
  { key: "battery", label: "Battery", icon: "battery" as const },
  { key: "car", label: "Car", icon: "bolt" as const },
] }];

const plan = (charging: boolean): PlanRow[] => [
  { key: "panels", name: "Panels", blocks: [{ id: "sun", title: `${Math.round(later.sun)} kWh more sun`, start: NOW, end: 20.5, detail: "sunset 8:30 pm" }] },
  { key: "battery", name: "Battery", blocks: [
    { id: "fill", title: "Filling up", start: NOW, end: 16, detail: "full at 4 pm" },
    { id: "run", title: "Runs the house", start: 18, end: 30, detail: "until morning" },
  ] },
  { key: "car", name: "Car", blocks: [charging
    ? { id: "charge", title: "Charging on spare sun", start: NOW, end: 18, detail: `${carAfter}% by 6 pm` }
    : { id: "charge", title: "Room to charge", start: NOW, end: 18, detail: `${later.forCar} kWh of spare sun`, tone: "rest" }] },
];

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [charging, setCharging] = useState(false);
  const toast = useToast();
  const toggle = () => {
    setCharging(!charging);
    toast(charging
      ? { title: "Car stopped charging", description: "Spare sun goes to the grid again." }
      : { title: "Car is charging", description: `On spare sun only, ${carAfter}% by 6 pm.`, tone: "success" });
  };
  const flow = [
    { name: "House", value: now.house },
    { name: "Battery", value: now.battery },
    { name: charging ? "Car" : "Grid", value: now.spare },
  ];
  const shell = {
    home: { title: `${(made - used).toFixed(1)} kWh ahead`, caption: `Friday, 2 pm. Made ${made.toFixed(1)}, used ${used.toFixed(1)}, saved ${usd(saved.notBought + saved.soldFor)} so far.` },
    panels: { title: "Panels", caption: `Making ${kw(now.sun)} right now` },
    battery: { title: "Battery", caption: `${batteryPercent}%, full at 4 pm` },
    car: { title: "Car", caption: charging ? "Charging on spare sun" : "Plugged in, not charging" },
  }[page];
  const charge = charging
    ? <Button variant="secondary" onClick={toggle}>Stop charging</Button>
    : <Button variant="accent" onClick={toggle}>Charge car</Button>;

  return (
    <AppShell
      workspace={{ name: "Wattly", monogram: "W" }}
      user={{ name: "Lena Okafor" }}
      sections={NAV}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={shell.title}
      caption={shell.caption}
      actions={page === "home" || page === "car" ? charge : undefined}
    >
      {page === "panels" && <PanelsPage />}
      {page === "battery" && <BatteryPage />}
      {page === "car" && <CarPage charging={charging} />}
      {page === "home" && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Panel tone="ink" padding="lg" title="Today" caption="kWh in each hour" className="sm:col-span-2 lg:row-span-2">
            <LineChart
              fill
              height={280}
              axis
              curve="smooth"
              points="hover"
              tooltip="shared"
              labels={HOURS}
              series={[{ name: "Made", values: MADE, color: "bright" }, { name: "Used", values: USED, color: "ink" }]}
              format={(n) => n.toFixed(1)}
              callout={{ index: MADE.length - 1, label: `${MADE[MADE.length - 1]} made` }}
            />
          </Panel>
          <LevelTile label="Battery" size="lg" value={batteryPercent} caption="Full at 4 pm" tone="bright" onPress={() => setPage("battery")} className="min-h-64 lg:row-span-2" />
          <LevelTile label="Car" value={CAR.percent} caption={charging ? `${carAfter}% by 6 pm` : `${carKm} km, plugged in`} onPress={() => setPage("car")} className="min-h-64" />
          <Panel title="Right now" caption={`${kw(now.sun)} of sun goes to`} className="sm:col-span-2 lg:col-span-1" bodyClassName="justify-end gap-4">
            <ShareBar parts={flow} labels={false} />
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 xl:grid-cols-3">
              <StatCard layout="key" keyTone={1} label={flow[0].name} display={kw(flow[0].value)} />
              <StatCard layout="key" keyTone={2} label={flow[1].name} display={kw(flow[1].value)} />
              <StatCard layout="key" keyTone={3} label={flow[2].name} display={kw(flow[2].value)} />
            </div>
          </Panel>
          <Panel title="Rest of the day" className="sm:col-span-2 lg:col-span-3">
            <DayPlan label="Rest of the day" rows={plan(charging)} from={NOW} to={22} now={NOW} onPick={(_, row) => setPage(row.key as Page)} />
          </Panel>
          <Panel title="Our own power" caption="Share of each day's use" className="sm:col-span-2 lg:col-span-1">
            <BarChart
              fill
              height={150}
              shape="capsule"
              rest="stripes"
              highlight={WEEK.rainy}
              callout={`${WEEK.own[WEEK.rainy]}%, rain`}
              labels={WEEK.days}
              series={[{ name: "Our own", values: WEEK.own }]}
              format={(n) => `${n}%`}
            />
          </Panel>
        </div>
      )}
    </AppShell>
  );
}
