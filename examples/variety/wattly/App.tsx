/* Brief
   Reader:   a parent at home, on a phone or the kitchen laptop, any time of day
   Question: do we make more power than we use?
   Action:   put the spare power to use, or look closer at a day or a device
   Size:     app (asked for: "a dashboard for Wattly")
   Register: analytical
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import { Badge, Icon } from "@/formic/components/primitives";
import Days from "./Days";
import Devices from "./Devices";
import Today from "./Today";

type Page = "today" | "days" | "devices";
const PAGES: { key: Page; label: string; icon: "home" | "calendar" | "bolt"; title: string }[] = [
  { key: "today", label: "Today", icon: "home", title: "Friday, 2 pm" },
  { key: "days", label: "Days", icon: "calendar", title: "Days" },
  { key: "devices", label: "Devices", icon: "bolt", title: "Devices" },
];

export default function App() {
  const [page, setPage] = useState<Page>("today");
  /* the car waits for its night-time start until someone says "now" */
  const [charging, setCharging] = useState(false);
  const current = PAGES.find((p) => p.key === page) ?? PAGES[0];

  return (
    <AppShell
      workspace={{ name: "Wattly" }}
      sections={[{ items: PAGES.map(({ key, label, icon }) => ({ key, label, icon })) }]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={current.title}
      actions={page === "today" ? <Badge><Icon name="sun" size={14} />Sunny until 8 pm</Badge> : undefined}
    >
      {page === "today" && <Today charging={charging} onCharging={setCharging} onOpen={setPage} />}
      {page === "days" && <Days />}
      {page === "devices" && <Devices charging={charging} onCharging={setCharging} />}
    </AppShell>
  );
}
