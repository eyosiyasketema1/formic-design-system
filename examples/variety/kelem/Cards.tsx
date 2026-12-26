/* Brief
   Reader:   the owner, after someone lost a card
   Question: which card, and is it still on?
   Action:   freeze it
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import BankCards from "@/formic/components/BankCards";
import Panel from "@/formic/components/Panel";
import { Badge, Progress, Switch } from "@/formic/components/primitives";
import { CARDS } from "./data";

const LIMITS: Record<string, [number, number]> = { shop: [42300, 80000], online: [11750, 30000], driver: [6400, 15000] };
export default function Cards() {
  const [frozen, setFrozen] = useState<string[]>([]);
  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
      {CARDS.map((card) => {
        const off = frozen.includes(card.id), [spent, limit] = LIMITS[card.id];
        return (
          <Panel key={card.id} title={card.name} actions={<Badge tone={off ? "orange" : "green"}>{off ? "Frozen" : "Active"}</Badge>} bodyClassName="gap-5">
            <BankCards cards={[{ ...card, status: off ? "Frozen" : "Active" }]} bank="Kelem Pay" mark={<span className="flex size-6 items-center justify-center rounded-sm bg-bright text-caption font-semibold text-on-bright">K</span>} />
            <div className="flex flex-col gap-2.5">
              <p className="flex justify-between text-body text-ink-2"><span>Spent this month</span><span className="font-medium text-ink tabular-nums">{spent.toLocaleString("en-US")} of {limit.toLocaleString("en-US")}</span></p>
              <Progress label={`${card.name} card, spent this month`} value={spent} max={limit} size="lg" tone="bright" rest="stripes" />
            </div>
            <div className="flex items-center justify-between"><span className="text-body font-medium text-ink">Freeze this card</span><Switch label={`Freeze the ${card.name} card`} on={off} onToggle={() => setFrozen((all) => (off ? all.filter((id) => id !== card.id) : [...all, card.id]))} /></div>
          </Panel>
        );
      })}
    </div>
  );
}
