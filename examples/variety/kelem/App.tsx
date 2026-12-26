/* Brief
   Reader:   the owner of a small bakery
   Question: how much money do I have, and what has to be paid next?
   Action:   pay a bill, find a payment, freeze a card
   Size:     app
   Register: analytical
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import Button from "@/formic/components/Button";
import { useToast } from "@/formic/components/Toast";
import { BALANCE, BILLS, MOVES } from "./data";
import Cards from "./Cards";
import Dashboard from "./Dashboard";
import Payments from "./Payments";

type Page = "overview" | "payments" | "cards";
const PAGES: { key: Page; label: string; icon: "home" | "receipt" | "credit-card"; title: string }[] = [
  { key: "overview", label: "Overview", icon: "home", title: "Good morning, Hana" },
  { key: "payments", label: "Payments", icon: "receipt", title: "Payments" },
  { key: "cards", label: "Cards", icon: "credit-card", title: "Cards" },
];

export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("overview");
  const [balance, setBalance] = useState(BALANCE);
  const [bills, setBills] = useState(BILLS);
  const [moves, setMoves] = useState(MOVES);
  const current = PAGES.find((p) => p.key === page) ?? PAGES[0];
  /* the next bill in line asks for a yes, one at a time */
  const line = (rows: typeof BILLS) => rows.map((b, i) => ({ ...b, waiting: i === 0 }));
  const pay = (id: string) => {
    const bill = bills.find((b) => b.id === id);
    if (!bill) return;
    setBalance((n) => n + bill.amount);
    setBills((all) => line(all.filter((b) => b.id !== id)));
    setMoves((all) => [{ id: `paid-${id}`, name: bill.name, detail: "Just now", amount: bill.amount }, ...all]);
    toast({ title: `${bill.name} paid` });
  };
  const later = (id: string) => setBills((all) => line([...all.filter((b) => b.id !== id), ...all.filter((b) => b.id === id)]));
  return (
    <AppShell
      workspace={{ name: "Kelem Pay" }}
      user={{ name: "Hana Tesfaye" }}
      sections={[{ items: PAGES.map(({ key, label, icon }) => ({ key, label, icon })) }]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={current.title}
      actions={<Button variant="accent" icon="plus" onClick={() => toast({ title: "New payment" })}>New payment</Button>}
    >
      {page === "overview" && <Dashboard balance={balance} bills={bills} moves={moves} onPay={pay} onLater={later} onAction={(key) => toast({ title: key === "send" ? "Send money" : key === "request" ? "Request money" : key === "qr" ? "Your QR code" : "Top up" })} onOpen={setPage} />}
      {page === "payments" && <Payments balance={balance} moves={moves} bills={bills} onPay={pay} onLater={later} />}
      {page === "cards" && <Cards />}
    </AppShell>
  );
}
