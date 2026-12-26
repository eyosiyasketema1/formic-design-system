/* Brief
   Reader:   someone who saves and invests a little every month
   Question: did my money grow, and where does it sit?
   Action:   look back at a day, open one holding, add money
   Size:     app
   Register: editorial
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import IconDock from "@/formic/components/IconDock";
import { useToast } from "@/formic/components/Toast";
import { compact } from "@/formic/components/charts";
import ComingUp from "./ComingUp";
import Dashboard from "./Dashboard";
import Holdings from "./Holdings";
import { GREW } from "./data";

type Page = "home" | "holdings" | "coming";
export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("home");
  const title = { home: <>Selam, your money grew by {compact(GREW)} birr this year</>, holdings: "What you own", coming: "Coming up" }[page];
  return (
    <IconDock
      workspace={{ name: "Tirfo" }}
      user={{ name: "Selam Haile" }}
      pages={[{ key: "home", label: "Home", icon: "home" }, { key: "holdings", label: "What you own", icon: "layers" }, { key: "coming", label: "Coming up", icon: "calendar" }]}
      active={page}
      onSelect={(key) => setPage(key as Page)}
      title={title}
      actions={<Button variant="accent" icon="plus" onClick={() => toast({ title: "Add money" })}>Add money</Button>}
    >
      {page === "home" && <Dashboard onOpen={setPage} />}
      {page === "holdings" && <Holdings />}
      {page === "coming" && <ComingUp />}
    </IconDock>
  );
}
