"use client";
import type { ReactNode } from "react";
import type { AppSidebarSection, AppSidebarUser, AppSidebarWorkspace } from "./AppSidebar";
import DropdownMenu from "./DropdownMenu";
import { FORMIC_CONFIG } from "./config";
import { FormicMark } from "./brand";
import { Avatar, Icon, IconButton, Tooltip } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * TOP NAV: the app's pages as pills across the top, no rail
 * For an app with a few pages (up to about seven), where the page
 * itself should have the whole width: the workspace on the left, the
 * pages in one capsule in the middle, the theme and the account on
 * the right. AppShell mounts it for `sidebar: "top"` and hands it the
 * same `sections` a rail takes, so an app changes its menu in the
 * config and rewrites nothing. An item with children is a pill that
 * opens a small menu.
 *
 * On a phone the pills move to their own line and scroll sideways.
 * ───────────────────────────────────────────────────────── */
const DEFAULT_WORKSPACE: AppSidebarWorkspace = { name: "Formic Studio", logo: <FormicMark size={22} className="text-accent" /> };
const DEFAULT_SECTIONS: AppSidebarSection[] = [{ items: [
  { key: "overview", label: "Overview", icon: "home" },
  { key: "projects", label: "Projects", icon: "layers" },
  { key: "clients", label: "Clients", icon: "users" },
  { key: "reports", label: "Reports", icon: "chart", children: [{ key: "reports-sales", label: "Sales" }, { key: "reports-time", label: "Time" }] },
  { key: "settings", label: "Settings", icon: "gear" },
] }];

export default function TopNav({
  workspace = DEFAULT_WORKSPACE,
  sections = DEFAULT_SECTIONS,
  active,
  onSelect,
  user = { name: "Eyosiyas Ketema" },
  theme,
  onTheme,
  trailing,
  className = "",
}: {
  workspace?: AppSidebarWorkspace;
  /** the pages, in AppSidebar's shape; section titles are not shown */
  sections?: AppSidebarSection[];
  /** key of the current page (a child key marks its parent too); null for none */
  active?: string | null;
  onSelect?: (key: string) => void;
  user?: AppSidebarUser | null;
  theme?: "light" | "dark";
  onTheme?: () => void;
  /** anything between the pages and the theme switch: a search button, a bell */
  trailing?: ReactNode;
  className?: string;
}) {
  const items = sections.flatMap((s) => s.items);
  const current = active === null ? undefined : (active ?? items[0]?.key);
  const pill = (on: boolean) =>
    `nav-row flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-body leading-none font-medium whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2! ${on ? "bg-nav-on text-on-nav" : "text-ink-2 hover:bg-hover hover:text-ink"}`;
  return (
    <header className={`top-nav flex w-full shrink-0 flex-wrap items-center gap-x-4 gap-y-2 bg-canvas px-4 py-3 sm:px-8 ${className}`}>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="flex size-7 shrink-0 items-center justify-center">
          {workspace.logo ?? <span className="flex size-7 items-center justify-center rounded-sm bg-ink text-caption font-semibold text-canvas">{workspace.monogram ?? workspace.name.slice(0, 1)}</span>}
        </span>
        <span className="min-w-0 truncate text-body font-semibold text-ink">{workspace.name}</span>
      </div>
      <nav aria-label="Primary" className="order-last w-full min-w-0 overflow-x-auto rounded-full bg-surface p-1 shadow-hairline [scrollbar-width:none] lg:order-none lg:w-auto">
        <div className="flex items-center gap-0.5">
          {items.map((item) => {
            const on = item.key === current || Boolean(item.children?.some((c) => c.key === current));
            if (item.children?.length) {
              return (
                <DropdownMenu key={item.key} menuWidth={200} items={item.children.map((c) => ({ key: c.key, label: c.label, icon: c.key === current ? "check" : undefined }))} onSelect={(key) => onSelect?.(key)}>
                  <button type="button" aria-current={on ? "true" : undefined} className={pill(on)}>{item.label}<Icon name="chevron" size={12} strokeWidth={2} /></button>
                </DropdownMenu>
              );
            }
            return (
              <button key={item.key} type="button" aria-current={on ? "page" : undefined} onClick={() => onSelect?.(item.key)} className={pill(on)}>
                {item.label}
                {item.count && <span className="text-caption tabular-nums">{item.count}</span>}
              </button>
            );
          })}
        </div>
      </nav>
      <div className="flex shrink-0 items-center justify-end gap-2 lg:flex-1">
        {trailing}
        {onTheme && (
          <Tooltip label={theme === "dark" ? "Light mode" : "Dark mode"}>
            <IconButton label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onTheme} size="md" className="bg-surface text-ink-2 shadow-btn hover:bg-hover hover:text-ink">
              <Icon name={theme === "dark" ? "sun" : "moon"} size={16} strokeWidth={1.8} />
            </IconButton>
          </Tooltip>
        )}
        {user && <Avatar name={user.name} src={user.src} kind={user.kind} size="lg" />}
      </div>
    </header>
  );
}
