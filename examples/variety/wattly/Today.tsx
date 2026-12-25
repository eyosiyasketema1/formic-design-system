/* Brief
   Reader:   a parent at home, on a phone or the kitchen laptop, in the afternoon
   Question: are we making more power than we use, and where does the extra go?
   Action:   charge the car on the spare sun now instead of waiting for tonight
   Size:     app (asked for: "a dashboard for Wattly")
   Register: analytical
   Opening:  tiles
*/
import Button from "@/formic/components/Button";
import { LevelTile } from "@/formic/components/LevelTile";
import Panel from "@/formic/components/Panel";
import { StatCard } from "@/formic/components/StatCard";
import { BarChart, BarList, DonutChart, LineChart } from "@/formic/components/charts";
import { Badge, Progress } from "@/formic/components/primitives";
import {
  BIGGEST, HOURS, MADE, USED, WEEK, battery, car, dollars, earnedPerHour, extraOf, extraToday, extraWeek,
  madeNow, madeToday, one, savedToday, savedWeek, savedWeekTotal, signed, soldPower, usedToday, wentTo,
} from "./data";

export default function Today({ charging, onCharging, onOpen }: {
  charging: boolean;
  onCharging: (on: boolean) => void;
  onOpen: (page: "days" | "devices") => void;
}) {
  const sold = soldPower(charging);
  const soldNow = sold[sold.length - 1];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="motion-cards grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Panel title="Extra power today" tone="bright" padding="lg" className="sm:col-span-2 lg:row-span-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <span className="text-display-xl leading-none font-medium whitespace-nowrap text-ink tabular-nums">
              {signed(extraToday)}<span className="text-title"> kWh</span>
            </span>
            <span className="flex gap-1.5">
              <Badge>Made {one(madeToday)}</Badge>
              <Badge>Used {one(usedToday)}</Badge>
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col pt-5">
            <LineChart
              fill
              height={190}
              curve="smooth"
              points="hover"
              tooltip="shared"
              labels={HOURS}
              series={[{ name: "Made", color: 1, values: MADE }, { name: "Used", style: "dashed", values: USED }]}
              format={(n) => `${one(n)} kW`}
              callout={{ index: MADE.length - 1, label: `${one(madeNow)} kW now` }}
            />
          </div>
        </Panel>

        <LevelTile label="Home battery" icon="battery" value={battery.percent} caption={`Full by ${battery.fullBy}`} />

        <Panel title="Car" actions={<Badge tone={charging ? "green" : "neutral"}>{charging ? car.ready : car.planned}</Badge>} bodyClassName="justify-between gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-display-lg leading-none font-medium text-ink tabular-nums">{car.percent}%</span>
            <span className="text-body text-ink-2 tabular-nums">{car.km} km</span>
          </div>
          <Progress label="Car charge" value={car.percent} size="lg" tone="bright" rest="stripes" />
          {charging
            ? <Button variant="secondary" icon="pause" fullWidth onClick={() => onCharging(false)}>Pause</Button>
            : <Button variant="accent" fullWidth onClick={() => onCharging(true)}>Charge now</Button>}
        </Panel>

        <StatCard
          layout="figure"
          label="Sold now"
          display={<>{one(soldNow)}<span className="text-title"> kW</span></>}
          caption={`${dollars(earnedPerHour(soldNow))} an hour`}
          trend={sold}
        />
        <StatCard
          layout="figure"
          label="Saved today"
          display={dollars(savedToday)}
          caption={`$${Math.round(savedWeekTotal)} in 7 days`}
          trend={savedWeek.map((n) => Math.round(n * 100) / 100)}
          trendKind="bars"
          highlight={savedWeek.length - 1}
          onOpen={() => onOpen("days")}
        />
      </div>

      <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-2 xl:grid-cols-[6fr_5fr_4fr]">
        <Panel title="Last 7 days" actions={<Badge>{signed(extraWeek)} kWh</Badge>} onOpen={() => onOpen("days")}>
          <BarChart
            fill
            axis
            height={200}
            shape="capsule"
            rest="stripes"
            highlight={WEEK.length - 1}
            labels={WEEK.map((d) => d.short)}
            series={[{ name: "Extra kWh", values: WEEK.map(extraOf) }]}
            format={(n) => (Number.isInteger(n) ? String(n).replace("-", "−") : signed(n))}
          />
        </Panel>

        <Panel title="Where it went">
          <DonutChart
            thick
            legend="list"
            size={150}
            label="Power made today"
            className="flex-1"
            format={one}
            center={<><span className="text-heading font-medium text-ink tabular-nums">{one(madeToday)}</span><span className="text-caption text-ink-2">kWh made</span></>}
            segments={[
              { name: "Sold", value: wentTo.sold, color: "bright" },
              { name: "Battery", value: wentTo.battery, color: "ink" },
              { name: "House", value: wentTo.house, color: 3 },
              { name: "Car", value: wentTo.car, color: "rest" },
            ]}
          />
        </Panel>

        <Panel title="Biggest users" className="lg:col-span-2 xl:col-span-1" actions={<Badge>{one(usedToday)} kWh</Badge>} onOpen={() => onOpen("devices")}>
          <BarList fill items={BIGGEST} format={one} />
        </Panel>
      </div>
    </div>
  );
}
