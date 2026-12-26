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
import { Icon } from "@/formic/components/primitives";
import Clients from "./Clients";
import Dashboard from "./Dashboard";
import Invoices from "./Invoices";
import Spending from "./Spending";
import { INVOICES, PEOPLE, TAX, late } from "./data";

export type Page = "overview" | "invoices" | "spending" | "clients";
const TITLES: Record<Page, string> = { overview: "December so far", invoices: "Invoices", spending: "Spending", clients: "Clients" };
export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("overview");
  const remind = (id: string) => toast({ title: `Reminder ready for ${INVOICES.find((i) => i.id === id)?.client}` });
  return (
    <AppShell
      workspace={{ name: "Kutro", logo: <span className="tone-1 shine flex size-8 items-center justify-center rounded-control text-lead font-semibold">K</span> }}
      user={{ name: "Yonas Admasu", detail: "Accountant" }}
      notifications={2}
      sections={[
        { items: [{ key: "overview", label: "Overview", icon: "dashboard" }] },
        { title: "Books", items: [{ key: "invoices", label: "Invoices", icon: "receipt", count: String(late.length) }, { key: "spending", label: "Spending", icon: "wallet" }] },
        { title: "Studio", items: [{ key: "clients", label: "Clients", icon: "users", count: String(PEOPLE.length) }] },
      ]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={TITLES[page]}
      actions={<Button variant="accent" icon="plus" onClick={() => toast({ title: "New invoice" })}>New invoice</Button>}
      menuFooter={
        <div className="menu-card fill-deep flex flex-col gap-3 rounded-card p-4">
          <span className="flex items-center gap-3"><span className="glass flex size-9 items-center justify-center rounded-control"><Icon name="clipboard" size={18} strokeWidth={1.8} /></span><span><span className="block text-body font-medium">December VAT</span><span className="block text-caption text-ink-2">Due {TAX.due}</span></span></span>
          <span role="img" aria-label={`${TAX.done} of ${TAX.steps} steps done`} className="flex gap-1">{Array.from({ length: TAX.steps }, (_, i) => <span key={i} className={`h-6 flex-1 rounded-full ${i < TAX.done ? "bg-ink" : "glass"}`} />)}</span>
          <Button variant="primary" onClick={() => toast({ title: "VAT return opened" })}>Prepare</Button>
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
