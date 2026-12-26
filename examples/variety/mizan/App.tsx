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
import Dashboard from "./Dashboard";
import Invoices from "./Invoices";
import Spending from "./Spending";
import { INVOICES, late } from "./data";

type Page = "overview" | "invoices" | "spending";
const TITLES: Record<Page, string> = { overview: "December so far", invoices: "Invoices", spending: "Spending" };
export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("overview");
  const remind = (id: string) => toast({ title: `Reminder ready for ${INVOICES.find((i) => i.id === id)?.client}` });
  return (
    <AppShell
      workspace={{ name: "Mizan" }}
      user={{ name: "Yonas Admasu" }}
      sections={[{ items: [{ key: "overview", label: "Overview", icon: "chart" }, { key: "invoices", label: "Invoices", icon: "receipt", count: String(late.length) }, { key: "spending", label: "Spending", icon: "wallet" }] }]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={TITLES[page]}
      actions={<Button variant="accent" icon="plus" onClick={() => toast({ title: "New invoice" })}>New invoice</Button>}
    >
      {page === "overview" && <Dashboard onRemind={remind} onOpen={setPage} />}
      {page === "invoices" && <Invoices onRemind={remind} />}
      {page === "spending" && <Spending />}
    </AppShell>
  );
}
