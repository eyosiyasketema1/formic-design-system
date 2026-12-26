import Button from "@/formic/components/Button";
import { clock } from "@/formic/components/DayPlan";
import DropdownMenu from "@/formic/components/DropdownMenu";
import { lateText, minutesLate, type Parcel } from "./data";

/** the menu that gives a free rider one of the parcels without a rider, the latest first */
export default function Assign({ rider, waiting, onAssign }: { rider: string; waiting: Parcel[]; onAssign: (id: string, rider: string) => void }) {
  return (
    <DropdownMenu align="end" menuWidth={280} items={waiting.map((p) => ({ key: p.id, label: `${p.what}, ${minutesLate(p) ? lateText(p) : `due ${clock(p.due / 60)}`}` }))} onSelect={(id) => onAssign(id, rider)}>
      <Button variant="secondary" size="sm" disabled={waiting.length === 0} aria-label={`Assign a parcel to ${rider}`}>Assign</Button>
    </DropdownMenu>
  );
}
