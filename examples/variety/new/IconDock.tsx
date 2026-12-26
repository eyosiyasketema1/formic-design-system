"use client";
import type { ReactNode } from "react";
import type { AppSidebarUser, AppSidebarWorkspace } from "./AppSidebar";
import { useTheme } from "./hooks";
import { Avatar, Icon, IconButton, Tooltip, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * ICON DOCK: an app whose menu is one floating strip of icons
 * It stands in the middle of the left edge and leaves the whole
 * width to the page; each icon says its name on hover. On a
 * phone it lies under the thumb. For three to six pages.
 * ───────────────────────────────────────────────────────── */
export default function IconDock({ workspace = { name: "Formic" }, user, pages = [{ key: "home", label: "Home", icon: "home" }], active = "home", onSelect, title, actions, children }: {
  workspace?: AppSidebarWorkspace;
  user?: AppSidebarUser;
  pages?: { key: string; label: string; icon: IconName }[];
  active?: string;
  onSelect?: (key: string) => void;
  /** the page's headline; a sentence may run over two lines */
  title?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const { theme, toggle } = useTheme();
  const round = "flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150";
  return (
    <div className="h-dvh overflow-y-auto bg-canvas">
      <nav aria-label="Primary" className="fixed inset-x-0 bottom-3 z-30 mx-auto flex w-fit gap-1 rounded-full bg-surface p-1.5 shadow-hairline sm:inset-x-auto sm:inset-y-0 sm:left-4 sm:my-auto sm:h-fit sm:flex-col">
        {pages.map((p) => {
          const on = p.key === active;
          return (
            <Tooltip key={p.key} label={p.label} side="right">
              <button type="button" aria-label={p.label} aria-current={on ? "page" : undefined} onClick={() => onSelect?.(p.key)} className={`${round} ${on ? "bg-ink text-canvas" : "text-ink-2 hover:bg-hover-2 hover:text-ink"}`}>
                <Icon name={p.icon} size={20} strokeWidth={1.8} />
              </button>
            </Tooltip>
          );
        })}
      </nav>
      <div className="flex min-w-0 flex-col gap-5 p-4 pb-24 sm:p-5 sm:pl-23">
        <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4 lg:flex-nowrap">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ink text-heading font-semibold text-canvas sm:fixed sm:top-5 sm:left-4" title={workspace.name}>{workspace.logo ?? workspace.monogram ?? workspace.name.slice(0, 1)}</span>
          {title && <h1 className="order-last w-full max-w-4xl min-w-0 text-display-lg leading-tight tracking-tight text-balance text-ink lg:order-none lg:w-auto xl:text-display-xl xl:leading-none">{title}</h1>}
          <span className="flex shrink-0 items-center gap-2">
            {actions}
            <Tooltip label={theme === "dark" ? "Light mode" : "Dark mode"}>
              <IconButton size="md" label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={toggle} className="bg-surface text-ink-2 hover:bg-hover hover:text-ink"><Icon name={theme === "dark" ? "sun" : "moon"} size={16} strokeWidth={1.8} /></IconButton>
            </Tooltip>
            {user && <Avatar name={user.name} src={user.src} kind={user.kind} size="lg" />}
          </span>
        </header>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
