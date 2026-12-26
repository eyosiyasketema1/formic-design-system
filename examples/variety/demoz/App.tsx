/* Brief
   Reader:   the office manager of a weaving workshop
   Question: is December's pay ready to go out on Wednesday?
   Action:   clear what holds someone up, then run the payroll
   Size:     app
   Register: analytical
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import PageHero from "@/formic/components/PageHero";
import { useToast } from "@/formic/components/Toast";
import { compact } from "@/formic/components/charts";
import Dashboard from "./Dashboard";
import Paydays from "./Paydays";
import People from "./People";
import { COST, EXTRA, NOTE, PEOPLE } from "./data";

type Page = "overview" | "people" | "paydays";
export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("overview");
  const [people, setPeople] = useState(PEOPLE);
  const ready = (id: string) => { setPeople((all) => all.map((p) => (p.id === id ? { ...p, state: "Ready" } : p))); toast({ title: `${people.find((p) => p.id === id)?.name} is ready` }); };
  return (
    <PageHero
      workspace={{ name: "Demoz" }}
      user={{ name: "Eleni Worku" }}
      pages={[{ key: "overview", label: "Overview" }, { key: "people", label: "People", count: String(people.length) }, { key: "paydays", label: "Paydays" }]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      over="Tana Weavers, December 2026"
      title="Payday in 4 days"
      figures={[{ label: "Total pay", value: compact(COST), note: `+${NOTE}%` }, { label: "People", value: people.length }, { label: "Overtime", value: compact(EXTRA) }]}
      actions={<Button variant="accent" icon="send" onClick={() => toast({ title: "Payroll set for Wednesday" })}>Run payroll</Button>}
    >
      {page === "overview" && <Dashboard people={people} onReady={ready} onOpen={setPage} />}
      {page === "people" && <People people={people} onReady={ready} />}
      {page === "paydays" && <Paydays />}
    </PageHero>
  );
}
