/* Brief
   Reader:   the accountant of a small design firm
   Question: did we keep more than we spent, and who still owes us?
   Action:   chase a late invoice
   Size:     app
   Register: analytical
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import Button from "@/formic/components/Button";
import { useToast } from "@/formic/components/Toast";
import { Badge, Icon, IconButton } from "@/formic/components/primitives";
import Clients from "./Clients";
import Dashboard from "./Dashboard";
import Invoices from "./Invoices";
import Spending from "./Spending";
import { INVOICES, PEOPLE, TAX, WEEK, late, week } from "./data";

export type Page = "overview" | "invoices" | "spending" | "clients";
const TITLES: Record<Page, string> = { overview: "December so far", invoices: "Invoices", spending: "Spending", clients: "Clients" };
export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("overview");
  const remind = (id: string) => toast({ title: `Reminder ready for ${INVOICES.find((i) => i.id === id)?.client}` });
  return (
    <AppShell
      workspace={{ name: "Kutro", logo: <span className="tone-1 shine flex size-8 items-center justify-center rounded-control text-lead font-semibold">K</span> }}
      user={{ name: "Yonas Admasu", detail: "Accountant" }} profile="name"
      notifications={2}
      sections={[
        { items: [{ key: "overview", label: "Overview", icon: "dashboard" }] },
        { title: "Books", items: [{ key: "invoices", label: "Invoices", icon: "receipt", count: String(late.length) }, { key: "spending", label: "Spending", icon: "wallet" }] },
        { title: "Studio", items: [{ key: "clients", label: "Clients", icon: "users", count: String(PEOPLE.length) }] },
      ]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={page === "overview" ? <span className="flex items-center gap-3">{TITLES[page]}<Badge className="bg-surface max-lg:hidden"><span className="tone-1 size-1.5 rounded-full" />Closes in 5 days</Badge></span> : TITLES[page]}
      actions={<><Button variant="accent" icon="plus" className="max-sm:hidden" onClick={() => toast({ title: "New invoice" })}>New invoice</Button><IconButton label="New invoice" size="md" className="bg-bright text-on-bright hover:bg-bright hover:text-on-bright sm:hidden" onClick={() => toast({ title: "New invoice" })}><Icon name="plus" size={18} strokeWidth={2} /></IconButton></>}
      menuCard={
        <div className="flex flex-col gap-2.5">
        <div className="fill-pane rounded-card p-4">
          <span className="flex items-baseline justify-between text-caption text-ink-2">Checked this week<span className="text-lead font-medium text-ink tabular-nums">{week}</span></span>
          <span role="img" aria-label={WEEK.map((d) => `${d.name} ${d.value}`).join(", ")} className="mt-3 flex h-20 items-end gap-1.5">{WEEK.map((d) => <span key={d.name} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"><span className={`w-full rounded-sm ${d.value === Math.max(...WEEK.map((x) => x.value)) ? "tone-1 shine-lines" : "bg-chart-track"}`} style={{ height: `${Math.max(8, (d.value / Math.max(...WEEK.map((x) => x.value))) * 100)}%` }} /><span className="text-caption leading-none text-ink-3">{d.name.slice(0, 1)}</span></span>)}</span>
        </div>
        <div className="menu-card fill-deep flex flex-col gap-3 rounded-card p-4">
          <span className="flex items-center gap-3"><span className="fill-pane flex size-9 items-center justify-center rounded-control"><Icon name="clipboard" size={18} strokeWidth={1.8} /></span><span><span className="block text-body font-medium">December VAT</span><span className="block text-caption text-ink-2">Due {TAX.due}</span></span></span>
          <span role="img" aria-label={`${TAX.done} of ${TAX.steps} steps done`} className="flex gap-1">{Array.from({ length: TAX.steps }, (_, i) => <span key={i} className={`h-6 flex-1 rounded-full ${i < TAX.done ? "bg-ink" : "fill-pane"}`} />)}</span>
          <Button variant="primary" onClick={() => toast({ title: "VAT return opened" })}>Prepare</Button>
        </div>
        </div>
      }
    >
      {page === "overview" && <Dashboard onRemind={remind} onOpen={setPage} />}
      {page === "invoices" && <Invoices onRemind={remind} />}
      {page === "spending" && <Spending />}
      {page === "clients" && <Clients />}
    </AppShell>
  );
}
