/* Brief
   Reader:   the saver, planning the next months
   Question: what comes in and goes out, and when?
   Action:   know the date
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import MoneyList from "@/formic/components/MoneyList";
import Panel from "@/formic/components/Panel";
import { EVENTS } from "./data";

export default function ComingUp() {
  return (
    <div className="max-w-3xl">
      <Panel title="Next four"><MoneyList label="Coming up" cents={false} rows={EVENTS.map((e) => ({ id: e.id, name: e.name, detail: e.when, amount: e.amount }))} /></Panel>
    </div>
  );
}
