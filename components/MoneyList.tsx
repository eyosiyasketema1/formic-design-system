"use client";
import Money from "./Money";
import { Icon, IconButton, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * MONEY LIST: payments as rows, in or out seen at a glance
 * An arrow down for in, up for out. A row that waits for a yes
 * carries its two round buttons and stands on its own fill.
 * ───────────────────────────────────────────────────────── */
export type MoneyRow = { id: string; name: string; detail?: string; /** above zero came in, below went out */ amount: number; /** instead of the arrow */ icon?: IconName; waiting?: boolean };
const DEFAULT_ROWS: MoneyRow[] = [
  { id: "rent", name: "Studio rent", detail: "Due Friday", amount: -52000, icon: "home", waiting: true },
  { id: "tosca", name: "Tosca", detail: "Today, 9:15 AM", amount: 84000 },
  { id: "print", name: "Print shop", detail: "Yesterday", amount: -6400 },
  { id: "kidane", name: "Kidane School", detail: "Thursday", amount: 47500 },
];
export default function MoneyList({
  rows = DEFAULT_ROWS,
  onApprove,
  onSkip,
  cents = true,
  label = "Payments",
  className = "",
}: {
  rows?: MoneyRow[];
  /** the yes on a waiting row; without it the row only waits */
  onApprove?: (id: string) => void;
  onSkip?: (id: string) => void;
  cents?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <ul aria-label={label} className={`flex min-h-0 flex-1 flex-col justify-between gap-1 ${className}`}>
      {rows.map((row) => {
        const into = row.amount > 0;
        return (
          <li key={row.id} className={`-mx-1.5 flex min-h-13 items-center gap-3 rounded-full py-1.5 pr-3 pl-1.5 ${row.waiting ? "bg-inset" : ""}`}>
            <span aria-hidden className={`flex size-10 shrink-0 items-center justify-center rounded-full ${into ? "fill-bright" : row.waiting ? "bg-surface text-ink" : "bg-inset text-ink"}`}>
              {row.icon ? <Icon name={row.icon} size={18} strokeWidth={1.8} /> : <span className={into ? "rotate-180" : ""}><Icon name="external" size={16} strokeWidth={2} /></span>}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body font-medium text-ink">{row.name}</span>
              {row.detail && <span className="block truncate text-caption text-ink-2">{row.detail}</span>}
            </span>
            <Money value={row.waiting ? Math.abs(row.amount) : row.amount} size="row" signed={into} cents={cents} />
            {row.waiting && onApprove && (
              <span className="-mr-1.5 flex shrink-0 gap-1">
                {onSkip && <IconButton size="sm" label={`Not now: ${row.name}`} onClick={() => onSkip(row.id)} className="bg-surface text-ink hover:bg-hover-2"><Icon name="close" size={14} strokeWidth={2} /></IconButton>}
                <IconButton size="sm" label={`Pay ${row.name}`} onClick={() => onApprove(row.id)} className="bg-ink text-canvas hover:opacity-90"><Icon name="check" size={14} strokeWidth={2} /></IconButton>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
