"use client";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Avatar, Disclosure, GlideMenu, Icon, IconButton, Popover, Tooltip, type AvatarKind, type IconName } from "./primitives";
import { FormicMark } from "./brand";
import { FORMIC_CONFIG } from "./config";
/* ─────────────────────────────────────────────────────────
 * APP SIDEBAR — the menu rail for dashboards and admin apps
 * SidebarNav is the chat rail (workspace switcher, searchable
 * history). This is the other kind: grouped navigation with
 * counts and sub-menus, a workspace mark at the top, an account
 * row at the bottom. Two variants, both on --sidebar (rule 14):
 *
 *   expanded  240px, icon + label + count, section titles,
 *             sub-menus open in place under their parent
 *   rail       56px, icons only, labels as tooltips,
 *             sub-menus open as a flyout beside the icon
 *
 * `submenus="none"` makes it flat: every item is a page, a
 * parent's `children` are ignored, no chevrons, no flyouts —
 * for apps whose sections live inside the page (tabs) rather
 * than in the rail.
 *
 * The collapse / expand control lives in the header in both
 * variants, so it is always in the same place. The app owns the
 * variant through `variant` / `onVariantChange`, or the sidebar
 * keeps it itself when those are omitted. Fills its parent's
 * height: mount it in a `flex h-dvh` shell.
 * ───────────────────────────────────────────────────────── */
export type AppSidebarItem = {
  key: string;
  label: string;
  icon: IconName;
  count?: string;
  /** sub-menu; a parent with children is a group, not a page */
  children?: { key: string; label: string; count?: string }[];
};
export type AppSidebarSection = { title?: string; items: AppSidebarItem[] };
export type AppSidebarVariant = "expanded" | "rail";

export type AppSidebarWorkspace = { name: string; /** a letter in an ink square */ monogram?: string; /** replaces the monogram — the Formic mark by default */ logo?: ReactNode };
const DEFAULT_WORKSPACE: AppSidebarWorkspace = { name: "Formic Studio", logo: <FormicMark size={22} className="text-accent" /> };
export const DEFAULT_SECTIONS: AppSidebarSection[] = [
  {
    items: [
      { key: "overview", label: "Overview", icon: "home" },
      {
        key: "reports", label: "Reports", icon: "chart", count: "12",
        children: [
          { key: "reports-sales", label: "Sales", count: "5" },
          { key: "reports-customers", label: "Customers", count: "4" },
          { key: "reports-products", label: "Products", count: "3" },
        ],
      },
      { key: "records", label: "Records", icon: "file" },
    ],
  },
  {
    title: "Workspace",
    items: [
      { key: "people", label: "People", icon: "user-add", count: "8" },
      { key: "integrations", label: "Integrations", icon: "layers" },
      { key: "notifications", label: "Notifications", icon: "bell", count: "3" },
      { key: "settings", label: "Settings", icon: "gear" },
    ],
  },
];
export type AppSidebarUser = { name: string; detail?: string; src?: string; /** what shows without a photo; defaults to the config */ kind?: AvatarKind; doodle?: boolean };
const DEFAULT_USER: AppSidebarUser = { name: "Eyosiyas Ketema", detail: "Admin" };

export default function AppSidebar({
  workspace = DEFAULT_WORKSPACE,
  sections = DEFAULT_SECTIONS,
  active,
  onSelect,
  variant,
  defaultVariant = FORMIC_CONFIG.sidebarState,
  onVariantChange,
  collapsible = true,
  submenus = "nested",
  header = "plain",
  user = DEFAULT_USER,
  card,
  footer,
  theme,
  onTheme,
  className = "",
}: {
  workspace?: AppSidebarWorkspace;
  sections?: AppSidebarSection[];
  /** key of the current page (a child key selects its parent too); `null` for none (omit = first item) */
  active?: string | null;
  onSelect?: (key: string) => void;
  /** controlled variant; omit to let the sidebar manage it */
  variant?: AppSidebarVariant;
  defaultVariant?: AppSidebarVariant;
  onVariantChange?: (next: AppSidebarVariant) => void;
  /** show the expand / collapse control */
  collapsible?: boolean;
  /** "nested" (default): groups open in place / as a flyout. "none": flat, children ignored, every item is a page */
  submenus?: "nested" | "none";
  /** account row at the bottom; pass `null` to omit */
  user?: AppSidebarUser | null;
  /** bar: the header is the same 56px as a TopBar with a hairline under it, and the collapse is a raised chevron; for the rail-plus-bar shell */
  header?: "plain" | "bar";
  /** a small card over the account row: what is due, what is left of a plan. Not in the icon rail, nor on a phone */
  card?: ReactNode;
  /** replaces the account row entirely */
  footer?: ReactNode;
  /** the theme switch beside the profile, shown when both are given (AppShell gives them) */
  theme?: "light" | "dark";
  onTheme?: () => void;
  className?: string;
}) {
  const [own, setOwn] = useState<AppSidebarVariant>(defaultVariant);
  const mode = variant ?? own;
  const rail = mode === "rail";
  /* the theme switch lives beside the profile: the one place a reader looks for it */
  const themeButton = onTheme && (
    <Tooltip label={theme === "dark" ? "Light mode" : "Dark mode"}>
      <IconButton label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onTheme} className="size-9 shrink-0 text-ink-3 hover:bg-hover-2 hover:text-ink">
        <Icon name={theme === "dark" ? "sun" : "moon"} size={15} strokeWidth={1.8} />
      </IconButton>
    </Tooltip>
  );
  const flip = () => {
    const next: AppSidebarVariant = rail ? "expanded" : "rail";
    if (variant === undefined) setOwn(next);
    onVariantChange?.(next);
  };
  /* A controlled variant with no handler cannot flip, so the control is
     not drawn rather than drawn dead. */
  const canFlip = collapsible && (variant === undefined || Boolean(onVariantChange));
  const current = active === null ? undefined : (active ?? sections[0]?.items[0]?.key);
  const parentOf = (key: string | undefined) =>
    sections.flatMap((s) => s.items).find((i) => i.children?.some((c) => c.key === key))?.key;
  const activeParent = parentOf(current);

  /* Expanded: which groups are open. The active child's group starts open. */
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => (activeParent ? { [activeParent]: true } : {}));
  useEffect(() => {
    if (activeParent) setOpenGroups((o) => (o[activeParent] ? o : { ...o, [activeParent]: true }));
  }, [activeParent]);
  const toggleGroup = (key: string) => setOpenGroups((o) => ({ ...o, [key]: !o[key] }));

  /* Rail: one flyout at a time, placed beside the icon that opened it. */
  const flyoutId = useId();
  const [flyout, setFlyout] = useState<{ key: string; x: number; top?: number; bottom?: number } | null>(null);
  useEffect(() => {
    if (!flyout) return;
    const onDown = (event: MouseEvent) => {
      const layer = document.getElementById(flyoutId);
      /* its own button closes it by itself */
      if (layer && !layer.contains(event.target as Node) && !(event.target as Element).closest("aside [aria-expanded]")) setFlyout(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [flyout, flyoutId]);
  useEffect(() => { if (!rail) setFlyout(null); }, [rail]);

  const pick = (key: string) => {
    setFlyout(null);
    onSelect?.(key);
  };

  /* Rail rows are fixed 36px squares, centred by their wrapper. They cannot
     be w-full: the Tooltip's anchor is an inline span, so w-full would fill
     nothing and the icon would sit at the left edge with a shrunken pill. */
  const rowClass = (on: boolean) =>
    `relative z-10 flex h-9 items-center rounded-control transition-colors duration-150 ${rail ? "w-9 justify-center" : "nav-row w-full gap-2.5 px-2.5"} ${on ? "bg-nav-on text-on-nav" : "text-ink-2 hover:text-ink"}`;

  /* One row, both variants: in the rail the label and count are not
     rendered at all (a tooltip carries the name), so the icon square is
     the whole hit area and stays exactly where it was — collapsing never
     shifts the icons. */
  const row = (item: AppSidebarItem) => {
    const group = submenus === "nested" && Boolean(item.children?.length);
    const on = item.key === current || (group && item.key === activeParent);
    const expanded = Boolean(openGroups[item.key]);
    const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (!group) return pick(item.key);
      const aside = event.currentTarget.closest("aside");
      /* the bold look's phone bar: the menu opens above the icon */
      if (!rail && aside && getComputedStyle(aside).position === "fixed") {
        const at = event.currentTarget.getBoundingClientRect();
        const x = Math.max(8, Math.min(at.left, window.innerWidth - 216));
        return setFlyout((f) => (f?.key === item.key ? null : { key: item.key, x, bottom: window.innerHeight - at.top + 14 }));
      }
      if (!rail) return toggleGroup(item.key);
      /* Anchor x to the aside's edge, not the 36px button, so the flyout
         clears the rail instead of overlapping it. */
      const r = event.currentTarget.getBoundingClientRect();
      const edge = aside?.getBoundingClientRect().right ?? r.right;
      setFlyout((f) => (f?.key === item.key ? null : { key: item.key, x: edge + 6, top: r.top }));
    };
    const button = (
      <button
        type="button"
        data-menu-row
        aria-current={!group && on ? "page" : undefined}
        data-on={group && on ? "" : undefined}
        aria-expanded={group ? (rail ? flyout?.key === item.key : expanded || flyout?.key === item.key) : undefined}
        aria-haspopup={group && rail ? "menu" : undefined}
        aria-controls={group && rail && flyout?.key === item.key ? flyoutId : undefined}
        aria-label={rail ? item.label : undefined}
        onClick={onClick}
        className={rowClass(on)}
      >
        <Icon name={item.icon} size={18} strokeWidth={2} className="shrink-0" />
        {!rail && <span className="min-w-0 flex-1 truncate text-left text-body font-medium">{item.label}</span>}
        {!rail && item.count && <span className={`shrink-0 text-caption font-medium tabular-nums ${on ? "" : "text-ink-3"}`}>{item.count}</span>}
        {!rail && group && (
          <Icon name="chevron" size={14} strokeWidth={2} className={`shrink-0 transition-transform duration-150 ${on ? "" : "text-ink-3"} ${expanded ? "rotate-180" : ""}`} />
        )}
      </button>
    );
    const head = rail ? <Tooltip label={item.label}>{button}</Tooltip> : button;
    if (!group || rail) return <div key={item.key} className={rail ? "flex justify-center" : ""}>{head}</div>;
    return (
      <div key={item.key}>
        {head}
        <Disclosure open={expanded} duration={220}>
          {/* children sit on a hairline that starts under the parent's icon,
              so the indent reads as hierarchy rather than a second list */}
          <div className="mt-0.5 ml-4.5 flex flex-col gap-0.5 border-l border-sidebar-line pl-3">
            {item.children!.map((child) => {
              const childOn = child.key === current;
              return (
                <button
                  key={child.key}
                  type="button"
                  data-menu-row
                  aria-current={childOn ? "page" : undefined}
                  onClick={() => pick(child.key)}
                  className={`relative z-10 flex h-8 w-full items-center gap-2 rounded-control px-2 transition-colors duration-150 ${childOn ? "bg-hover-2 text-ink" : "text-ink-2 hover:text-ink"}`}
                >
                  <span className="min-w-0 flex-1 truncate text-left text-body font-medium">{child.label}</span>
                  {child.count && <span className="shrink-0 text-caption text-ink-3 tabular-nums">{child.count}</span>}
                </button>
              );
            })}
          </div>
        </Disclosure>
      </div>
    );
  };

  const flyoutItem = flyout ? sections.flatMap((s) => s.items).find((i) => i.key === flyout.key) : undefined;

  return (
    <aside
      aria-label="Primary"
      data-variant={mode}
      className={`flex h-full shrink-0 flex-col border-r border-sidebar-line bg-sidebar transition-[width] duration-300 ${rail ? "w-14" : "w-(--rail-width,15rem)"} ${className}`}
      style={{ transitionTimingFunction: "var(--ease-out-quint)" }}
    >
      {/* Header: workspace mark, and the collapse / expand control in the
          same place in both variants, so the eye knows where to go back. */}
      <div className={`flex shrink-0 ${rail ? (header === "bar" ? "h-14 items-center justify-center" : "flex-col items-center gap-1 py-2.5") : "h-14 items-center gap-2 px-3"} ${header === "bar" ? "border-b border-sidebar-line" : ""}`}>
        {/* with a bar header the collapsed rail shows only the way back; the mark returns with the name */}
        {!(rail && header === "bar") && (workspace.logo ? (
          <span className="flex size-7 shrink-0 items-center justify-center">{workspace.logo}</span>
        ) : (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-ink text-caption font-semibold text-canvas">
            {workspace.monogram ?? workspace.name.slice(0, 1)}
          </span>
        ))}
        {!rail && <span className="min-w-0 flex-1 truncate text-body font-semibold text-ink">{workspace.name}</span>}
        {canFlip && (
          rail ? (
            <Tooltip label="Expand sidebar">
              <IconButton label="Expand sidebar" onClick={flip} size={header === "bar" ? "md" : "xs"} className={header === "bar" ? "bg-surface text-ink-2 shadow-btn hover:bg-hover hover:text-ink" : "size-9 text-ink-3 hover:bg-hover-2 hover:text-ink"}>
                <Icon name={header === "bar" ? "chevron-right" : "sidebar"} size={15} strokeWidth={2} className={header === "bar" ? "" : "rotate-180"} />
              </IconButton>
            </Tooltip>
          ) : (
            <IconButton label="Collapse sidebar" onClick={flip} size={header === "bar" ? "md" : "xs"} className={header === "bar" ? "bg-surface text-ink-2 shadow-btn hover:bg-hover hover:text-ink" : "text-ink-3 hover:bg-hover-2 hover:text-ink"}>
              <Icon name={header === "bar" ? "chevron-left" : "sidebar"} size={15} strokeWidth={2} />
            </IconButton>
          )
        )}
      </div>

      <nav className={`min-h-0 flex-1 overflow-y-auto ${rail ? "px-2" : "px-2.5"} ${header === "bar" ? "pt-3" : ""}`}>
        {sections.map((section, si) => (
          <div key={section.title ?? si} className={si ? "mt-4" : ""}>
            {section.title && !rail && (
              <p className="mb-1 px-2.5 text-caption font-medium text-ink-3">{section.title}</p>
            )}
            {section.title && rail && si > 0 && <div className="mx-2 mb-2 border-t border-sidebar-line" />}
            <GlideMenu className="flex flex-col gap-0.5" highlightClassName={rail ? "left-1/2 w-9 -translate-x-1/2 rounded-control bg-hover" : "inset-x-0 rounded-control bg-hover"}>
              {section.items.map(row)}
            </GlideMenu>
          </div>
        ))}
      </nav>

      {/* Rail flyout for a group: the sub-menu beside its icon */}
      {flyout && flyoutItem?.children && (
        <Popover id={flyoutId} role="menu" x={flyout.x} top={flyout.top} bottom={flyout.bottom} className="w-52" onClose={() => setFlyout(null)}>
          <div className="p-1.5">
            <p className="px-2 edge-sm pb-1 pt-1 text-caption font-medium text-ink-3">{flyoutItem.label}</p>
            <GlideMenu className="flex flex-col gap-0.5" highlightClassName="inset-x-0 nested-corner [--nest-p:calc(var(--spacing)*1.5)] bg-hover">
              {flyoutItem.children.map((child) => {
                const childOn = child.key === current;
                return (
                  <button
                    key={child.key}
                    type="button"
                    role="menuitem"
                    data-menu-row
                    aria-current={childOn ? "page" : undefined}
                    onClick={() => pick(child.key)}
                    className={`relative z-10 flex h-8 w-full items-center gap-2 nested-corner [--nest-p:calc(var(--spacing)*1.5)] px-2 edge-sm text-left transition-colors duration-150 ${childOn ? "bg-hover-2 text-ink" : "text-ink-2 hover:text-ink"}`}
                  >
                    <span className="min-w-0 flex-1 truncate text-body font-medium">{child.label}</span>
                    {child.count && <span className="shrink-0 text-caption text-ink-3 tabular-nums">{child.count}</span>}
                  </button>
                );
              })}
            </GlideMenu>
          </div>
        </Popover>
      )}

      <div className={`mt-auto shrink-0 border-t border-sidebar-line empty:hidden ${rail ? "flex flex-col items-center py-2" : "p-2.5"}`}>
        {card && !rail && <div className={`max-sm:hidden ${footer !== undefined || user ? "mb-2.5" : ""}`}>{card}</div>}
        {footer !== undefined ? footer : !user ? (themeButton && <div className={`flex ${rail ? "" : "justify-end"}`}>{themeButton}</div>) : (
          rail ? (
            <>
              {themeButton}
              <Tooltip label={user.name}>
                <button type="button" aria-label={user.name} className="flex size-9 items-center justify-center rounded-control hover:bg-hover-2">
                  <Avatar name={user.name} src={user.src} kind={user.kind} doodle={user.doodle} size="sm" className="nested-corner [--nest-r:var(--radius-control)]" />
                </button>
              </Tooltip>
            </>
          ) : (
            <div className="flex items-center gap-1">
              <button type="button" className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-control px-2 text-left hover:bg-hover-2">
                <Avatar name={user.name} src={user.src} kind={user.kind} doodle={user.doodle} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium text-ink">{user.name}</span>
                  {user.detail && <span className="block truncate text-caption text-ink-3">{user.detail}</span>}
                </span>
                <Icon name="ellipsis" size={14} strokeWidth={2} className="shrink-0 text-ink-3" />
              </button>
              {themeButton}
            </div>
          )
        )}
      </div>
    </aside>
  );
}
