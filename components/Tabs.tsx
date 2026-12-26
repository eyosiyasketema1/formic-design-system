"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * TABS
 * APG tablist: roving tabindex, arrow keys with automatic
 * activation, Home/End. One indicator slides to the active
 * tab with the house easing; the list scrolls on narrow
 * viewports instead of wrapping. Two looks, one component:
 *
 *   underline  full-width row on a hairline, ink bar under the
 *              active tab: page sections
 *   subtle     the active tab is one flat hover-2 pill: views of
 *              the same thing, filters, toolbars, range pickers.
 *              No track and no border, so never a box in a box
 *   pill       a capsule track with a solid ink pill on the active tab:
 *              the one switch a page leads with (its period, its section)
 *   segmented  the same look as subtle, kept so existing apps
 *              and prompts that name it still work
 *
 * The list scrolls, so it clips anything outside it: the focus
 * ring is drawn inside the tab, not around it.
 * ───────────────────────────────────────────────────────── */
export type TabItem = { key: string; label: string; icon?: IconName; content?: ReactNode };
export type TabsVariant = "underline" | "segmented" | "subtle" | "pill";
/* one flat pill, shared by subtle and segmented */
const PILL = {
  list: "inline-flex max-w-full items-center gap-1",
  tab: "corner-smooth h-8 rounded-control px-3",
  indicator: "corner-smooth rounded-control tab-on bg-hover-2",
};
const LIST: Record<TabsVariant, string> = {
  underline: "flex w-full items-center gap-1 border-b border-line",
  segmented: PILL.list,
  pill: "inline-flex max-w-full items-center rounded-full bg-surface p-1 shadow-hairline",
  subtle: PILL.list,
};
const TAB: Record<TabsVariant, string> = {
  underline: "h-9 px-2.5",
  segmented: PILL.tab,
  pill: "h-8 rounded-full px-3.5",
  subtle: PILL.tab,
};
/* the moving piece: a bar under the tab, or a pill behind it. A pill takes the
   tab's own box, so the room around it is the same on all four sides whatever
   padding the list has */
const INDICATOR: Record<TabsVariant, string> = {
  underline: "bottom-0 h-0.5 rounded-full bg-ink",
  segmented: PILL.indicator,
  pill: "rounded-full bg-ink",
  subtle: PILL.indicator,
};
const DEFAULT_TABS: TabItem[] = [
  {
    key: "overview",
    label: "Overview",
    content: "Northwind Bank leads the quarter: ETB 724,000 open, the largest proposal on the board.",
  },
  {
    key: "invoices",
    label: "Invoices",
    content: "Two batches churned Friday night; the second finishes setting by Saturday open.",
  },
  {
    key: "team",
    label: "Team",
    content: "Two designers on the brand phase; the web team joins when the identity is signed off.",
  },
];
export default function Tabs({
  tabs = DEFAULT_TABS,
  value,
  defaultValue,
  onChange,
  variant = "underline",
  className = "",
}: {
  /** the tab set; defaults to demo content */
  tabs?: TabItem[];
  /** underline (default) or subtle (one flat pill); segmented is the same look as subtle */
  variant?: TabsVariant;
  /** controlled active key — omit and use defaultValue for uncontrolled */
  value?: string;
  defaultValue?: string;
  onChange?: (key: string) => void;
  className?: string;
} = {}) {
  const id = useId();
  const [internal, setInternal] = useState(defaultValue ?? tabs[0]?.key);
  const activeKey = value !== undefined ? value : internal;
  const active = tabs.find((tab) => tab.key === activeKey);
  const listRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number; top: number; height: number } | null>(null);
  const tabId = (key: string) => `${id}-tab-${key}`;
  const panelId = (key: string) => `${id}-panel-${key}`;
  const select = (key: string, focus = false) => {
    if (value === undefined) setInternal(key);
    onChange?.(key);
    if (focus) document.getElementById(tabId(key))?.focus();
  };
  const measure = () => {
    const el = activeKey === undefined ? null : document.getElementById(tabId(activeKey));
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth, top: el.offsetTop, height: el.offsetHeight });
  };
  useLayoutEffect(measure, [activeKey, tabs]);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeKey]);
  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = tabs.findIndex((tab) => tab.key === activeKey);
    if (index < 0) return;
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    select(tabs[next].key, true);
  };
  return (
    <div className={`w-full ${className}`}>
      <div
        ref={listRef}
        role="tablist"
        onKeyDown={onKeyDown}
        className={`relative overflow-x-auto [scrollbar-width:none] ${LIST[variant]}`}
      >
        {/* the indicator renders first so the tabs paint above it */}
        {bar && (
          <span
            aria-hidden
            className={`absolute ${INDICATOR[variant]}`}
            style={{
              left: bar.left,
              width: bar.width,
              ...(variant !== "underline" && { top: bar.top, height: bar.height }),
              transition: "left 250ms var(--ease-out-quint), width 250ms var(--ease-out-quint)",
            }}
          />
        )}
        {tabs.map((tab) => {
          const isActive = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              id={tabId(tab.key)}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={tab.content !== undefined ? panelId(tab.key) : undefined}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(tab.key)}
              className={`relative flex shrink-0 items-center gap-1.5 text-body font-medium whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2! ${TAB[variant]} ${
                isActive ? (variant === "pill" ? "text-canvas" : "text-ink") : variant === "pill" ? "text-ink-2 hover:text-ink" : "text-ink-3 hover:text-ink-2"
              }`}
            >
              {tab.icon && <Icon name={tab.icon} size={14} strokeWidth={2} />}
              {tab.label}
            </button>
          );
        })}
      </div>
      {active?.content !== undefined && (
        <div
          key={active.key}
          role="tabpanel"
          id={panelId(active.key)}
          aria-labelledby={tabId(active.key)}
          tabIndex={0}
          className="pt-3 text-body leading-relaxed text-ink-2"
          style={{ animation: "fade-in 200ms ease-out both" }}
        >
          {active.content}
        </div>
      )}
    </div>
  );
}
