"use client";
import type { ReactNode } from "react";
/* ─────────────────────────────────────────────────────────
 * RECEIPT: amounts that add up, on a slip of paper
 * A payslip, an invoice, an order. Lines down to one total,
 * the lower edge torn off the roll.
 * ───────────────────────────────────────────────────────── */
export type ReceiptLine = { name: string; value: number };
const DEFAULT_LINES: ReceiptLine[] = [{ name: "Base pay", value: 28000 }, { name: "Income tax", value: -4200 }];
const TEAR = "radial-gradient(circle at 7px 100%, transparent 4.5px, black 5px) 0 100% / 14px 10px repeat-x, linear-gradient(black, black) 0 0 / 100% calc(100% - 9.5px) no-repeat";
const money = (n: number) => `${n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("en-US")}`;
export default function Receipt({ head, lines = DEFAULT_LINES, total = "Net pay", unit = "ETB", className = "" }: { /** who or what it is for */ head?: ReactNode; lines?: ReceiptLine[]; total?: string; unit?: string; className?: string }) {
  return (
    <div className={`flex flex-1 flex-col rounded-t-md bg-inset px-4 pt-4 pb-7 ${className}`} style={{ mask: TEAR, WebkitMask: TEAR }}>
      {head && <div className="border-b border-dashed border-line-control pb-4">{head}</div>}
      <dl className="flex flex-1 flex-col justify-evenly gap-1.5 py-3 text-body">
        {lines.map((l) => (
          <div key={l.name} className="flex items-baseline justify-between gap-3"><dt className="min-w-0 truncate text-ink-2">{l.name}</dt><dd className="font-medium text-ink tabular-nums">{money(l.value)}</dd></div>
        ))}
      </dl>
      <p className="flex items-baseline justify-between gap-3 border-t border-dashed border-line-control pt-4"><span className="text-body font-medium text-ink">{total}</span><span className="text-display leading-none text-ink tabular-nums"><span className="mr-1.5 text-body text-ink-2">{unit}</span>{money(lines.reduce((n, l) => n + l.value, 0))}</span></p>
    </div>
  );
}
