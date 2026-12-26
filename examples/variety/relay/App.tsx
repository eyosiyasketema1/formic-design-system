/* Brief
   Reader:   the dispatcher at Relay Couriers, all day, on a laptop at the desk and sometimes a phone
   Question: which parcels are late, and which riders are free?
   Action:   give a late parcel to a free rider
   Size:     app (asked for: "a dashboard" with two answers, and the riders and the day behind it)
   Register: analytical
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import { clock } from "@/formic/components/DayPlan";
import ToastProvider, { useToast } from "@/formic/components/Toast";
import { Badge } from "@/formic/components/primitives";
import Dispatch from "./Dispatch";
import Riders from "./Riders";
import Today from "./Today";
import { NOW, PARCELS, STAGES, type Parcel } from "./data";

const PAGES = [{ key: "dispatch", label: "Dispatch", icon: "dashboard" }, { key: "riders", label: "Riders", icon: "users" }, { key: "today", label: "Today", icon: "chart" }] as const;
type Page = (typeof PAGES)[number]["key"];

function Relay() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("dispatch");
  const [parcels, setParcels] = useState(PARCELS);

  /* one change, and the way back from it */
  const change = (id: string, next: Partial<Parcel>, title: string) => {
    const before = parcels.find((p) => p.id === id);
    if (!before) return;
    const put = (value: Partial<Parcel>) => setParcels((all) => all.map((p) => (p.id === id ? { ...p, ...value } : p)));
    put(next);
    toast({ tone: "success", title, action: { label: "Undo", onClick: () => put({ stage: before.stage, rider: before.rider, done: before.done }) } });
  };
  const assign = (id: string, rider: string) => {
    const parcel = parcels.find((p) => p.id === id);
    if (parcel) change(id, { stage: "collecting", rider }, `${rider} has ${parcel.what}`);
  };
  const move = (id: string, to: string) => {
    const parcel = parcels.find((p) => p.id === id), stage = STAGES.find((s) => s.key === to);
    if (!parcel || !stage) return;
    if (!parcel.rider) {
      toast({ tone: "error", title: "Pick a rider first", description: `${parcel.what} stays where it is.` });
      return;
    }
    change(id, { stage: stage.key, rider: stage.key === "waiting" ? undefined : parcel.rider, done: stage.key === "delivered" ? NOW : undefined }, `${parcel.what}: ${stage.title.toLowerCase()}`);
  };

  return (
    <AppShell
      workspace={{ name: "Relay Couriers" }}
      sections={[{ items: PAGES.map((p) => ({ ...p })) }]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={PAGES.find((p) => p.key === page)?.label}
      actions={<Badge>{clock(NOW / 60)}</Badge>}
    >
      {page === "dispatch" && <Dispatch parcels={parcels} onAssign={assign} onMove={move} onOpen={setPage} />}
      {page === "riders" && <Riders parcels={parcels} onAssign={assign} />}
      {page === "today" && <Today />}
    </AppShell>
  );
}

export default function App() {
  return <ToastProvider><Relay /></ToastProvider>;
}
