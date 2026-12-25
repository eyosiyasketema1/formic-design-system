"use client";
import type { ReactNode } from "react";
import { Card, Chip, Icon, IconButton, IconTile, Progress, type IconName, type IconTileTone } from "./primitives";
import { DonutChart, MiniBars, Sparkline, compact, type ChartColor } from "./charts";
import { FORMIC_CONFIG } from "./config";
/* ─────────────────────────────────────────────────────────
 * STAT CARD / METRIC ROW
 * The small tiles a dashboard is mostly made of: a label, one
 * number that matters, and how it moved. Everything past the
 * value is optional, so the same component covers a bare KPI
 * and a tile with an icon, a caption and a trend line.
 *
 * Shapes a dashboard needs, all one component:
 *   layout="value-first"   number and delta on top, the label under
 *                          them, a trend below (the profit tile)
 *   trendKind="bars"       capsule columns on tracks instead of a line
 *   trendKind="stacked"    two series stacked, `trendSplit` on top
 *   ring={{ value, max }}  a progress ring beside the copy (user reach)
 *   align="center"         icon tile, caption and a big number centred,
 *                          for the two halves of a report panel
 *   layout="tile"          icon tile and the delta on the top row, the
 *                          number and label under, a `period` chip at
 *                          the foot ("Last 4 months")
 *   layout="key"           no card: a coloured rule on the left, the
 *                          number and label beside it — the headline
 *                          figures above a chart that are also its legend
 *   layout="figure"        few words: the label and a round arrow (`onOpen`)
 *                          on top, one large number, how it moved, and one
 *                          shape beside it. `tone="bright"` paints the tile
 *                          the view leads with; the others stay plain
 *   StatStrip              one bar of headline figures divided by
 *                          hairlines, an icon tile per figure, for the
 *                          top of a finance screen
 * ───────────────────────────────────────────────────────── */

/* Direction is explicit rather than inferred from the sign, because
 * "down" is good for churn and cost. The caller knows; we don't. */
export type DeltaTone = "up" | "down" | "flat";
const DELTA_TONES: Record<DeltaTone, string> = {
  up: "bg-green-tint text-green",
  down: "bg-red-tint text-red",
  flat: "bg-inset text-ink-2",
};
const DELTA_ICONS: Record<DeltaTone, IconName> = {
  up: "arrow-up",
  down: "arrow-up",     // rotated below — one glyph, two directions
  flat: "minus",
};

export function Delta({ tone = "up", arrow, children }: { tone?: DeltaTone; /** which way the arrow points when that is not what the colour says: money owed going down is good, so tone="up" arrow="down" */ arrow?: "up" | "down"; children: ReactNode }) {
  const points = arrow ?? (tone === "down" ? "down" : "up");
  return (
    <span
      className={`corner-smooth inline-flex h-6 shrink-0 items-center gap-0.5 rounded-chip px-2 text-caption font-medium tabular-nums ${DELTA_TONES[tone]}`}
    >
      <Icon
        name={DELTA_ICONS[tone]}
        size={12}
        strokeWidth={2}
        className={tone !== "flat" && points === "down" ? "rotate-180" : ""}
      />
      {children}
    </span>
  );
}

export type StatIconTone = IconTileTone;
const KEY_TONES: Record<ChartColor, string> = { 1: "bg-chart-1", 2: "bg-chart-2", 3: "bg-chart-3", 4: "bg-chart-4", 5: "bg-chart-5" };

export function StatCard({
  label = "Invoiced",
  value = 1_437_500,
  /** pass a string to control formatting yourself, e.g. "$88.5k" */
  display,
  caption,
  delta,
  deltaTone = "up",
  deltaArrow,
  icon,
  iconTone = "neutral",
  trend,
  trendTone = 1,
  trendSmooth = false,
  trendAnimate = FORMIC_CONFIG.motion,
  trendKind = "line",
  trendSplit,
  trendNames,
  layout = "label-first",
  align = "start",
  ring,
  chart: chartProp,
  period,
  keyTone = 1,
  size = "md",
  tone = "plain",
  highlight,
  onOpen,
  className = "",
}: {
  label?: string;
  value?: number;
  /** formatted value, or a node such as <CountUp> / <Masked> */
  display?: ReactNode;
  caption?: string;
  delta?: string;
  deltaTone?: DeltaTone;
  /** which way the arrow points when it differs from the colour: less money owed is good, and still points down */
  deltaArrow?: "up" | "down";
  icon?: IconName;
  /** "neutral" (default) or "accent" for the single lead tile */
  iconTone?: StatIconTone;
  trend?: number[];
  trendTone?: ChartColor;
  /** curve the sparkline (Catmull-Rom) */
  trendSmooth?: boolean;
  /** reveal the sparkline once on mount (default); false for tiles that re-render often */
  trendAnimate?: boolean;
  /** line (sparkline), bars (capsule columns on tracks) or stacked (two series, `trendSplit` on top) */
  trendKind?: "line" | "bars" | "stacked";
  trendSplit?: number[];
  /** names for the stacked pair, e.g. ["Revenue", "Cost"]: the tooltip and the legend under the bars say which colour is which */
  trendNames?: [string, string];
  /** label-first (default), value-first (the number leads, the label under it), chart-middle (label, chart, then the number)
   *  or inline (the icon tile and the number on one row, the label under, the delta as text before the caption) */
  layout?: "label-first" | "value-first" | "chart-middle" | "inline" | "tile" | "key" | "figure";
  /** sm: a compact tile on inset, icon tile left, label and value right; for a grid of four inside a panel */
  size?: "md" | "sm";
  /** centre everything: the hero halves of a report panel */
  align?: "start" | "center";
  /** a progress ring beside the copy, with its own centre label */
  ring?: { value: number; max: number; label?: string; color?: ChartColor };
  /** any chart in the trend slot (a small LineChart with guides, a BarList…) instead of `trend` */
  chart?: ReactNode;
  /** the window the figure covers, as a chip at the foot of the tile: "Last 4 months" */
  period?: string;
  /** with layout="key": the series colour of the rule on the left, so the figure doubles as the chart's legend */
  keyTone?: ChartColor;
  /** `bright` or `ink` paints the whole tile. One painted tile per view, the one it leads with */
  tone?: "plain" | "bright" | "ink";
  /** with trendKind="bars": the one column the tile is about; the others step back */
  highlight?: number;
  /** with layout="figure": draws the round arrow, the tile opens a page of its own */
  onOpen?: () => void;
  className?: string;
}) {
  const centred = align === "center";
  const paint = tone === "bright" ? "fill-bright" : tone === "ink" ? "fill-ink" : "";
  const copy = (
    <div className={`min-w-0 ${centred ? "text-center" : ""}`}>
      <div className="truncate text-body font-medium text-ink">{label}</div>
      {caption && <div className="mt-0.5 truncate text-caption text-ink-3">{caption}</div>}
    </div>
  );
  const number = (
    <div className={`flex flex-wrap items-center gap-2 ${centred ? "justify-center" : ""}`}>
      <span className="text-display font-semibold text-ink tabular-nums">{display ?? compact(value)}</span>
      {delta && <Delta tone={deltaTone}>{delta}</Delta>}
    </div>
  );
  const chart = chartProp ??
    (trend && trend.length > 1
      ? trendKind === "line"
        ? <Sparkline values={trend} color={trendTone} smooth={trendSmooth} animate={trendAnimate} />
        : <MiniBars values={trend} split={trendKind === "stacked" ? trendSplit : undefined} names={trendNames} legend={trendKind === "stacked"} track={trendKind === "bars"} highlight={highlight} color={trendTone} animate={trendAnimate} />
      : null);
  const body = layout === "value-first" ? <>{number}{copy}</> : layout === "chart-middle" ? <>{copy}{chart}{number}</> : <>{copy}{number}</>;
  if (size === "sm") {
    return (
      <div className={`flex w-full items-center gap-3 rounded-control radius-box bg-inset p-3 shadow-hairline ${className}`}>
        {icon && <IconTile icon={icon} tone={iconTone} />}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-caption text-ink-3">{label}</span>
          <span className="block truncate text-lead font-semibold text-ink tabular-nums">{display ?? compact(value)}</span>
        </span>
        {delta && <Delta tone={deltaTone}>{delta}</Delta>}
      </div>
    );
  }
  if (layout === "figure") {
    return (
      <Card className={`@container flex w-full min-w-0 flex-col justify-between gap-5 p-4 ${paint} ${className}`}>
        <div className="flex min-h-8 items-center justify-between gap-3">
          <span className="min-w-0 truncate text-lead font-medium text-ink">{label}</span>
          {onOpen ? (
            <IconButton label={`Open ${label}`} onClick={onOpen} size="sm" className="bg-inset text-ink hover:bg-hover-2">
              <Icon name="external" size={15} strokeWidth={2} />
            </IconButton>
          ) : icon ? <IconTile icon={icon} tone={iconTone} /> : null}
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-display-lg leading-none font-medium whitespace-nowrap text-ink tabular-nums">{display ?? compact(value)}</div>
            {(delta || caption) && (
              <div className="mt-2.5 flex items-center gap-2 text-body whitespace-nowrap text-ink-2">
                {delta && <Delta tone={deltaTone} arrow={deltaArrow}>{delta}</Delta>}
                <span className="min-w-0 truncate">{caption}</span>
              </div>
            )}
          </div>
          {/* a narrow tile keeps the number and drops the drawing */}
          {chart && <div className="hidden w-20 shrink-0 @min-[220px]:block">{chart}</div>}
        </div>
      </Card>
    );
  }
  if (layout === "key") {
    return (
      <div className={`flex min-w-0 items-stretch gap-2.5 ${className}`}>
        <span aria-hidden className={`w-0.75 shrink-0 rounded-full ${KEY_TONES[keyTone]}`} />
        <span className="min-w-0">
          <span className="flex items-center gap-2"><span className="text-title font-semibold text-ink tabular-nums">{display ?? compact(value)}</span>{delta && <Delta tone={deltaTone}>{delta}</Delta>}</span>
          <span className="block truncate text-body text-ink-2">{label}</span>
        </span>
      </div>
    );
  }
  if (layout === "tile") {
    return (
      <Card className={`flex w-full max-w-95 flex-col gap-4 p-4 ${paint} ${className}`}>
        <div className="flex items-center justify-between gap-3">
          {icon ? <IconTile icon={icon} tone={iconTone} /> : <span />}
          {delta && <Delta tone={deltaTone}>{delta}</Delta>}
        </div>
        <div className="min-w-0">
          <div className="text-display font-semibold text-ink tabular-nums">{display ?? compact(value)}</div>
          <div className="mt-0.5 truncate text-body text-ink-2">{label}</div>
          {caption && <div className="mt-0.5 truncate text-caption text-ink-3">{caption}</div>}
        </div>
        {chart}
        {period && <div className="mt-auto"><Chip tone="inset" size="sm">{period}</Chip></div>}
      </Card>
    );
  }
  if (layout === "inline") {
    return (
      <Card className={`flex w-full max-w-95 flex-col gap-3 p-4 ${paint} ${className}`}>
        <div className="flex items-center gap-3">
          {icon && <IconTile icon={icon} tone={iconTone} />}
          <span className="text-display font-semibold text-ink tabular-nums">{display ?? compact(value)}</span>
        </div>
        <div className="min-w-0">
          <div className="truncate text-body font-medium text-ink">{label}</div>
          {(delta || caption) && (
            <div className="mt-0.5 truncate text-caption text-ink-3">
              {delta && <span className={`font-medium ${deltaTone === "down" ? "text-red" : deltaTone === "flat" ? "text-ink-2" : "text-green"}`}>{delta}</span>}
              {delta && caption ? " " : ""}
              {caption}
            </div>
          )}
        </div>
        {chart}
      </Card>
    );
  }
  return (
    <Card className={`flex w-full max-w-95 flex-col gap-3 p-4 ${centred ? "items-center" : ""} ${paint} ${className}`}>
      {icon && <IconTile icon={icon} tone={iconTone} />}
      {ring ? (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-3">{body}</div>
          <DonutChart value={ring.value} max={ring.max} label={ring.label ?? ""} color={ring.color ?? 1} size={96} animate={trendAnimate} className="shrink-0" />
        </div>
      ) : body}
      {layout !== "chart-middle" && chart}
    </Card>
  );
}

/* ── MetricRow ─────────────────────────────────────────── */
/* A line item inside a card — the breakdown under a headline
 * number, as in "Online store $20k +12.6%". With `detail` it is a
 * funnel stage: the label in ink, a plain-words line under it, and
 * the delta on the right — "Booked a call / 41 talked it through". */
export function MetricRow({
  icon,
  label,
  detail,
  value,
  delta,
  deltaTone = "up",
  leading,
  progress,
  big = false,
  trend,
  trendKind = "bars",
  progressLayout = "trailing",
  meta,
}: {
  icon?: IconName;
  label: string;
  /** second line in muted ink, e.g. "96 opened their private link" */
  detail?: string;
  /** a string, or a node such as <Masked> */
  value?: ReactNode;
  delta?: string;
  deltaTone?: DeltaTone;
  /** a tile before the label: a BrandLogo, an Avatar, an IconTile */
  leading?: ReactNode;
  /** 0 to 1, a thin bar under the value: how far this row is toward its target */
  progress?: number;
  /** the value in display type under the label, for a two-row summary */
  big?: boolean;
  /** a small bar sparkline on the trailing edge */
  trend?: number[];
  /** with `big`: capsule bars (default) or a smooth line with its area, for a rate over time */
  trendKind?: "bars" | "line";
  /** trailing (default): value and bar on the right. under: label and value on one row, a full-width bar beneath */
  progressLayout?: "trailing" | "under";
  /** muted text after the value: the share this row is of the whole ("33%") */
  meta?: string;
}) {
  if (progress !== undefined && progressLayout === "under") {
    return (
      <div className="flex w-full flex-col gap-2 border-t border-line py-3 first:border-t-0">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-body font-medium text-ink">{label}</span>
          {value != null && <span className="shrink-0 text-body text-ink-2 tabular-nums">{value}</span>}
        </div>
        <Progress value={Math.round(progress * 100)} label={`${label} progress`} tone="ink" />
        {detail && <span className="block truncate text-caption text-ink-3">{detail}</span>}
      </div>
    );
  }
  if (big) {
    return (
      <div className="flex w-full items-center gap-4 border-t border-line py-3 first:border-t-0">
        {leading}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-caption text-ink-3">{label}</span>
          <span className="mt-0.5 block text-display font-semibold text-ink tabular-nums">{value}</span>
          {detail && <span className="mt-0.5 block truncate text-caption text-ink-3">{detail}</span>}
        </span>
        {delta && trendKind === "line" && <Delta tone={deltaTone}>{delta}</Delta>}
        {trend && (trendKind === "line"
          ? <span className="w-36 shrink-0 sm:w-44"><Sparkline values={trend} smooth className="h-12" /></span>
          : <span className="w-24 shrink-0"><MiniBars values={trend} track={false} height={40} /></span>)}
        {delta && trendKind !== "line" && <Delta tone={deltaTone}>{delta}</Delta>}
      </div>
    );
  }
  return (
    <div className={`flex w-full items-center gap-2.5 border-t border-line first:border-t-0 ${detail || leading ? "py-3" : "py-2.5"}`}>
      {leading}
      {icon && !leading && <Icon name={icon} size={15} strokeWidth={2} className="shrink-0 text-ink-3" />}
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-body ${detail ? "font-medium text-ink" : "text-ink-2"}`}>{label}</span>
        {detail && <span className="block truncate text-caption text-ink-3">{detail}</span>}
      </span>
      {progress !== undefined ? (
        <span className="flex w-36 shrink-0 flex-col items-end gap-1.5">
          {value != null && <span className="text-body font-medium text-ink tabular-nums">{value}</span>}
          <Progress value={Math.round(progress * 100)} label={`${label} progress`} className="h-1" />
        </span>
      ) : (
        <>
          {trend && <span className="w-16 shrink-0"><MiniBars values={trend} track={false} height={24} /></span>}
          {value != null && <span className="shrink-0 text-body font-medium text-ink tabular-nums">{value}</span>}
          {meta && <span className="w-10 shrink-0 text-right text-caption text-ink-3 tabular-nums">{meta}</span>}
        </>
      )}
      {delta ? <Delta tone={deltaTone}>{delta}</Delta> : detail && value == null && progress === undefined && !leading ? <span className="text-body text-ink-2">—</span> : null}
    </div>
  );
}

/* ── StatStrip ─────────────────────────────────────────── */
/* The one-row headline bar: three or four figures on a single card,
 * separated by hairlines, each with an icon tile on the left and the
 * number over its label on the right. `tone` colours the number the way
 * Delta colours a change, for a gain or a loss that IS the figure (a
 * day's result), never for decoration. Wraps to two columns on narrow
 * screens, dividers becoming rules between rows. */
export type StatStripItem = {
  /** omit it and the figure sits on the left, with no tile */
  icon?: IconName;
  label: string;
  value?: number;
  /** formatted value, or a node such as <CountUp> */
  display?: ReactNode;
  /** neutral (ink), up (green) or down (red): the sign of a result, not a change */
  tone?: DeltaTone | "neutral";
  iconTone?: StatIconTone;
};
const DEFAULT_STRIP: StatStripItem[] = [
  { icon: "receipt", label: "Billed this year", display: "ETB 4.2M" },
  { icon: "wallet", label: "Outstanding", display: "ETB 612k" },
  { icon: "arrow-up", label: "Collected today", display: "+ETB 48k", tone: "up" },
  { icon: "chart-line", label: "Margin this year", display: "+ETB 1.1M", tone: "up" },
];
const STRIP_TONES: Record<DeltaTone | "neutral", string> = {
  neutral: "text-ink", up: "text-green", down: "text-red", flat: "text-ink-2",
};
const STRIP_COLUMNS: Record<number, string> = {
  1: "grid-cols-1", 2: "grid-cols-1 sm:grid-cols-2", 3: "grid-cols-1 sm:grid-cols-3", 4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
};

export function StatStrip({ items = DEFAULT_STRIP, className = "" }: { items?: StatStripItem[]; className?: string }) {
  const cols = STRIP_COLUMNS[Math.min(4, Math.max(1, items.length))];
  return (
    <Card className={`grid w-full ${cols} ${className}`}>
      {items.map((item, i) => (
        <div
          key={`${item.label}-${i}`}
          /* dividers: a rule on the left of every column but the first, and
             above every row but the first — one column on phones, two from
             sm, one row from xl */
          className={`flex items-center gap-3 border-line px-4 py-3 ${i > 0 ? "border-t" : ""} ${items.length === 3 ? (i > 0 ? "sm:border-t-0 sm:border-l" : "") : `${i % 2 === 1 ? "sm:border-l" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i > 0 ? "xl:border-t-0 xl:border-l" : ""}`}`}
        >
          {item.icon && <IconTile icon={item.icon} tone={item.iconTone ?? "neutral"} className={items.length === 3 ? "sm:max-lg:hidden" : ""} />}
          <span className={`min-w-0 flex-1 ${item.icon ? "text-right" : ""}`}>
            <span className={`block truncate text-heading font-semibold tabular-nums ${STRIP_TONES[item.tone ?? "neutral"]}`}>{item.display ?? compact(item.value ?? 0)}</span>
            <span className="block truncate text-caption text-ink-3">{item.label}</span>
          </span>
        </div>
      ))}
    </Card>
  );
}
