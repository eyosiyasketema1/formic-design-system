"use client";
import { FORMIC_CONFIG } from "./config";
import { compact, useEntrance } from "./charts";
import { useScrub } from "./hooks";
/* ─────────────────────────────────────────────────────────
 * SPIKE LINE: a long run of amounts as hairlines on a base
 * For something that happens at intervals: paydays, rent days,
 * deliveries. The last one stands tall in colour with its tag.
 * ───────────────────────────────────────────────────────── */
export type Spike = { label: string; value: number; /** printed under the line */ tick?: string };
const DEFAULT_SPIKES: Spike[] = Array.from({ length: 24 }, (_, i) => ({ label: `Month ${i + 1}`, value: 60 + i * 2 + ((i * 7) % 9), tick: i % 6 === 0 ? `M${i + 1}` : undefined }));
export default function SpikeLine({ items = DEFAULT_SPIKES, floor = 0, label = "Amount by month", format = compact, height = 170, animate = FORMIC_CONFIG.motion, className = "" }: {
  items?: Spike[];
  /** where the scale starts; above zero it shows a small change, and the base says so */
  floor?: number;
  label?: string;
  format?: (n: number) => string;
  height?: number;
  animate?: boolean;
  className?: string;
}) {
  const { settled, drawing } = useEntrance(animate);
  const last = items.length - 1;
  const { at, shown, place, props } = useScrub(items.length, last, label, (i) => `${items[i].label}: ${format(items[i].value)}`, 6);
  const top = Math.max(...items.map((d) => d.value)), of = (n: number) => Math.max(2, ((n - floor) / (top - floor)) * 100);
  return (
    <div className={`flex w-full min-w-0 flex-1 flex-col ${className}`}>
      <div {...props} className="relative w-full flex-1 touch-pan-y rounded-sm pt-11" style={{ minHeight: height }}>
        <span aria-hidden className="pointer-events-none absolute top-0 z-10 flex h-8 items-center gap-2 rounded-full bg-ink px-3 text-caption leading-none font-medium whitespace-nowrap text-canvas tabular-nums" style={{ left: `${place}%`, transform: `translateX(-${place}%)` }}>{items[shown].label}<span>{format(items[shown].value)}</span></span>
        <div aria-hidden className="flex h-full items-end border-b border-line" style={{ minHeight: height - 44 }}>
          {items.map((d, i) => (
            <span key={i} className="flex h-full min-w-0 flex-1 items-end justify-center">
              <span className={`relative rounded-full ${i === last ? "mark-lead w-1.5" : i === at ? "w-0.75 bg-ink" : "w-0.5 bg-line-control"}`} style={{ height: `${of(d.value)}%`, transformOrigin: "bottom", transform: settled ? "none" : "scaleY(0)", transition: drawing ? `transform 700ms var(--ease-out-quint) ${i * 18}ms` : undefined }} />
            </span>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex h-5">
        {items.map((d, i) => <span key={i} className="flex min-w-0 flex-1 justify-center text-caption whitespace-nowrap text-ink-3">{d.tick && <span>{d.tick}</span>}</span>)}
      </div>
    </div>
  );
}
