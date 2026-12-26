"use client";
import type { ReactNode } from "react";
import { Card, Icon, IconButton, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * PANEL — the dashboard card, with its anatomy built in
 * Title and caption on the left, actions on the right, on one
 * baseline; the body below. The panel stretches to its grid
 * cell (`h-full`) and the body is a flex column that fills it,
 * so a chart with `fill`, a BarList with `fill`, or a table
 * reaches the bottom edge. Two panels in one row therefore end
 * up the same height with no empty lower half in the shorter
 * one — the failure the agent reviews kept finding.
 *
 * Use Card directly only for things that are not a titled
 * section: a stat tile, a message, a composer.
 * ───────────────────────────────────────────────────────── */
export type PanelTone = "plain" | "bright" | "ink" | "deep";
const TONES: Record<PanelTone, string> = { plain: "", bright: "fill-bright", ink: "fill-ink", deep: "fill-deep" };

export default function Panel({
  title,
  icon,
  caption,
  actions,
  onOpen,
  openLabel,
  tone = "plain",
  children,
  padding = "md",
  className = "",
  bodyClassName = "",
}: {
  title?: ReactNode;
  /** a small mark before the title */
  icon?: IconName;
  /** one line under the title, muted */
  caption?: ReactNode;
  /** controls that act on this panel — a select, subtle Tabs, a button */
  actions?: ReactNode;
  /** draws the round arrow in the corner: the panel opens a page of its own */
  onOpen?: () => void;
  /** what the arrow opens, for a screen reader; "Open <title>" by default */
  openLabel?: string;
  /** `bright`, `ink` or `deep` (white on the brand at night) paints the whole panel; one painted panel or tile per view */
  tone?: PanelTone;
  children: ReactNode;
  /** `md` for a section, `lg` for a hero panel */
  padding?: "md" | "lg";
  className?: string;
  /** extra classes on the body — e.g. `justify-between` to spread rows */
  bodyClassName?: string;
}) {
  const hasHeader = title || caption || actions || onOpen || icon;
  return (
    <Card data-tone={tone} className={`panel flex h-full min-w-0 flex-col ${TONES[tone]} ${padding === "lg" ? "p-5" : "p-4"} ${className}`}>
      {hasHeader && (
        <div className={`panel-head flex shrink-0 justify-between gap-3 ${caption && !icon ? "items-start" : "items-center"}`}>
          {icon && <span aria-hidden className="panel-icon flex size-9 shrink-0 items-center justify-center rounded-control bg-inset text-ink"><Icon name={icon} size={18} strokeWidth={1.8} /></span>}
          <div className={icon ? "min-w-0 flex-1" : "min-w-0"}>
            {title && <h3 className="panel-title truncate text-body font-medium text-ink">{title}</h3>}
            {caption && <p className={icon ? "truncate text-caption text-ink-2" : "mt-0.5 text-body text-ink-2"}>{caption}</p>}
          </div>
          {(actions || onOpen) && (
            <div className="flex shrink-0 items-center gap-2">
              {actions}
              {onOpen && (
                <IconButton label={openLabel ?? (typeof title === "string" ? `Open ${title}` : "Open")} onClick={onOpen} size="sm" className="bg-inset text-ink hover:bg-hover-2">
                  <Icon name="external" size={15} strokeWidth={2} />
                </IconButton>
              )}
            </div>
          )}
        </div>
      )}
      <div className={`panel-body flex min-h-0 flex-1 flex-col ${hasHeader ? "mt-3" : ""} ${bodyClassName}`}>{children}</div>
    </Card>
  );
}
