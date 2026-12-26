"use client";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { useScrub } from "./hooks";
/* ─────────────────────────────────────────────────────────
 * DOT GRID: days across, kinds down, a round mark for each
 * Empty where nothing happened, pale, then the neighbour tone,
 * then the brand as it grows, so the heaviest days are found by eye. Point at a day
 * to read it; the line on top says what it held.
 * ───────────────────────────────────────────────────────── */
const DEFAULT_COLUMNS = ["M", "T", "W", "T", "F", "S", "S"];
const DEFAULT_ROWS = ["Food", "Travel", "Tools"];
const DEFAULT_VALUES = DEFAULT_ROWS.map((_, r) => DEFAULT_COLUMNS.map((_, c) => ((r * 5 + c * 7) % 11) * 100));
const STEPS = ["mark-none", "tone-edge tone-4 shine", "tone-edge tone-2 shine-lines", "tone-edge tone-1 shine-lines"];
export default function DotGrid({ columns = DEFAULT_COLUMNS, names = columns, rows = DEFAULT_ROWS, values = DEFAULT_VALUES, start, label = "Amount by day", format = compact, animate = FORMIC_CONFIG.motion, className = "" }: {
  /** short, under each column */
  columns?: string[];
  /** in full, for the line on top */
  names?: string[];
  rows?: string[];
  /** values[row][column] */
  values?: number[][];
  /** the column read when nobody points; the last by default */
  start?: number;
  label?: string;
  format?: (n: number) => string;
  animate?: boolean;
  className?: string;
}) {
  const { settled, drawing } = useEntrance(animate);
  const all = values.flat().filter((v) => v > 0).sort((a, b) => a - b);
  const cut = [all[Math.floor(all.length * 0.4)] ?? 0, all[Math.floor(all.length * 0.78)] ?? 0];
  const step = (v: number | undefined) => (!v || v < 0 ? 0 : v < cut[0] ? 1 : v < cut[1] ? 2 : 3);
  const sum = (c: number) => values.reduce((n, row) => n + (row[c] ?? 0), 0);
  const said = (c: number) => { const parts = rows.map((r, i) => ({ r, v: values[i]?.[c] ?? 0 })).filter((p) => p.v > 0); return parts.length ? parts.map((p) => `${p.r} ${format(p.v)}`).join(", ") : "nothing"; };
  const { at, shown, props } = useScrub(columns.length, start ?? columns.length - 1, label, (c) => `${names[c]}: ${said(c)}`);
  if (!columns.length) return null;
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col gap-4 ${className}`}>
      <p aria-hidden className="flex min-h-7 flex-wrap items-center gap-x-2 gap-y-1 text-body text-ink-2"><span className="flex h-7 shrink-0 items-center rounded-full bg-ink px-3 text-caption leading-none font-medium text-canvas">{names[shown]}</span><span className="text-lead font-medium text-ink tabular-nums">{format(sum(shown))}</span><span className="min-w-0 truncate max-sm:w-full">{said(shown)}</span></p>
      <div className="flex min-w-0 flex-1 gap-3">
        <div aria-hidden className="flex shrink-0 flex-col justify-around pb-7 text-body text-ink-2">{rows.map((r) => <span key={r}>{r}</span>)}</div>
        <div {...props} className="min-w-0 flex-1 touch-pan-y rounded-sm">
          <div aria-hidden className="flex h-full">
            {columns.map((c, x) => (
              <span key={x} className={`flex min-w-0 flex-1 flex-col items-center rounded-full pt-0.5 ${at === x ? "mark-now" : ""}`}>
                {rows.map((r, y) => (
                  <span key={r} className="flex w-full flex-1 items-center justify-center p-0.5">
                    <span className={`aspect-square w-full max-w-11 rounded-full ${STEPS[step(values[y]?.[x])]}`} style={{ transform: settled ? "none" : "scale(0)", transition: drawing ? `transform 500ms var(--ease-out-quint) ${x * 26 + y * 60}ms` : undefined }} />
                  </span>
                ))}
                <span className={`flex h-7 items-center text-caption tabular-nums ${shown === x ? "font-medium text-ink" : "text-ink-3"}`}>{c}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
