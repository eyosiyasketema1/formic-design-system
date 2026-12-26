"use client";
/* ─────────────────────────────────────────────────────────
 * MONEY: an amount set the way a bank sets it
 * The currency is small, the whole number is the figure, the
 * cents step back. Read aloud it is one plain amount.
 * ───────────────────────────────────────────────────────── */
export type MoneySize = "row" | "md" | "lg" | "xl";
const SIZES: Record<MoneySize, { figure: string; sign: string }> = {
  row: { figure: "text-body font-medium", sign: "" },
  md: { figure: "text-display leading-none", sign: "text-body" },
  lg: { figure: "text-display-lg leading-none", sign: "text-lead" },
  xl: { figure: "text-display-xl leading-none", sign: "text-heading" },
};
export default function Money({ value = 684250.4, currency = "ETB", size = "lg", cents = true, signed = false, className = "" }: {
  value?: number;
  /** the code or the sign, set small in front; "" leaves it out */
  currency?: string;
  size?: MoneySize;
  /** false rounds to the whole number */
  cents?: boolean;
  /** a plus in front of money that came in */
  signed?: boolean;
  className?: string;
}) {
  const [whole, part] = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).split(".");
  const mark = value < 0 ? "−" : signed ? "+" : "";
  const look = SIZES[size];
  return (
    <span className={`inline-flex max-w-full items-baseline whitespace-nowrap text-ink tabular-nums ${look.figure} ${className}`}>
      {currency && size !== "row" && <span className={`mr-1.5 font-medium text-ink-2 ${look.sign}`}>{currency}</span>}
      <span>{mark}{whole}</span>
      {part && <span className="text-ink-3">.{part}</span>}
    </span>
  );
}
