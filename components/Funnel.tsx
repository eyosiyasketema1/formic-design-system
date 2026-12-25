"use client";
import { compact } from "./charts";
import { FORMIC_CONFIG } from "./config";
import { useReducedMotion } from "./hooks";
/* ─────────────────────────────────────────────────────────
 * FUNNEL: how many are left after each step
 * One column per step, as tall as its share of the first step: the
 * solid part is who is left, the stripes above it are who dropped
 * out since the step before. The number and the share kept are text,
 * so nothing rests on height alone. The step that loses most takes
 * the bright fill by default, because that is the one to work on;
 * `highlight` moves it.
 *
 * For 3 to 6 steps of one journey (visits to orders, leads to deals,
 * applicants to hires). Parts of a whole are a DonutChart instead.
 * ───────────────────────────────────────────────────────── */
export type FunnelStep = { name: string; value: number };
const DEFAULT_STEPS: FunnelStep[] = [
  { name: "Visited", value: 4820 }, { name: "Asked for a quote", value: 1930 }, { name: "Got a proposal", value: 860 }, { name: "Signed", value: 340 },
];

export default function Funnel({
  steps = DEFAULT_STEPS,
  highlight,
  format = compact,
  label = "From visit to signature",
  height = 220,
  fill = false,
  animate = FORMIC_CONFIG.motion,
  className = "",
}: {
  steps?: FunnelStep[];
  /** index of the marked step; by default the one that keeps the smallest share */
  highlight?: number;
  format?: (n: number) => string;
  /** the journey, for a screen reader */
  label?: string;
  /** plot height in px; with `fill` it becomes the minimum */
  height?: number;
  fill?: boolean;
  animate?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const top = Math.max(1, steps[0]?.value ?? 1);
  const kept = steps.map((s, i) => (i === 0 ? 1 : s.value / Math.max(1, steps[i - 1].value)));
  const worst = kept.reduce((best, k, i) => (i > 0 && (best === 0 || k < kept[best]) ? i : best), 0);
  const mark = highlight ?? worst;
  return (
    <ol aria-label={label} className={`grid w-full gap-2 ${fill ? "h-full min-h-0 flex-1" : ""} ${className}`} style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`, [fill ? "minHeight" : "height"]: `calc(${height}px * var(--density, 1))` }}>
      {steps.map((s, i) => {
        const before = i === 0 ? s.value : steps[i - 1].value;
        const h = (s.value / top) * 100, lost = ((before - s.value) / top) * 100;
        return (
          <li key={s.name} className="flex min-w-0 flex-col gap-2">
            <span className="flex min-h-0 flex-1 flex-col justify-end gap-0.5" aria-hidden>
              {lost > 0 && <span className="fill-stripes w-full rounded-sm" style={{ height: `${lost}%` }} />}
              <span
                className={`w-full origin-bottom rounded-sm ${i === mark ? "bg-bright edge-bright" : "bg-ink"}`}
                style={{ height: `${Math.max(h, 2)}%`, animation: animate && !reduced ? `fade-up 500ms var(--ease-out-quint) ${i * 70}ms both` : undefined }}
              />
            </span>
            <span className="min-w-0">
              <span className="block text-heading leading-tight font-medium text-ink tabular-nums">{format(s.value)}</span>
              <span className="block truncate text-body text-ink-2" title={s.name}>{s.name}</span>
              <span className="block truncate text-caption text-ink-3 tabular-nums">{i === 0 ? "Start" : `${Math.round(kept[i] * 100)}% stay`}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
