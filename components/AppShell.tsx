"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import AppSidebar, { DEFAULT_SECTIONS, type AppSidebarSection, type AppSidebarUser, type AppSidebarWorkspace } from "./AppSidebar";
import ProjectSidebar, { ProjectInset, ProjectSidebarTrigger, useProjectSidebar, type ProjectGroup } from "./ProjectSidebar";
import SidebarNav, { type SidebarNavItem, type SidebarRecent } from "./SidebarNav";
import TopBar from "./TopBar";
import TopNav from "./TopNav";
import { FORMIC_CONFIG, type FormicConfig } from "./config";
import { useTheme } from "./hooks";
import { Icon, IconButton, Tooltip } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * APP SHELL — the rail the config chose, with the page beside it
 * One component instead of four layouts to remember. The rail is a
 * placement, never a different app: every shell shows the same
 * navigation (`sections`, or AppSidebar's default), so switching the
 * config from full to inset moves the nav, it does not replace it. It reads
 * `sidebar` and `sidebarState` from formic.config.json (through
 * config.ts) and mounts the matching shell:
 *
 *   full    AppSidebar, expanded or collapsed to an icon rail
 *   inset   ProjectSidebar with the page as a surface card beside it
 *   edge    ProjectSidebar with a hairline edge, the page flat beside it
 *   topbar  AppSidebar without its user row, plus a TopBar above the page
 *   top     no rail: TopNav, the pages as pills across the top, for an
 *           app with a few pages that wants the whole width
 *   chat    SidebarNav, the chat rail (new chat, recent conversations,
 *           search) with the conversation's title strip beside it, for a
 *           chat or agent page. A prop like `none`: the page's kind
 *           chooses it, never the config.
 *   none    no rail: a slim header strip with the title, the actions and
 *           the theme switch, for a page that stands alone (sign-in,
 *           onboarding, a public form). `none` is a prop, never a config
 *           value: the config says what the app's rail looks like, the
 *           page's kind says whether it has one.
 *
 * Every page goes through this shell, so the theme switch is in the
 * same corner on every page: beside the profile on a rail, in the
 * TopBar, or at the right of the header strip when there is no rail.
 *
 * The page header (title, caption, actions) is rendered here too, so
 * it lands in the TopBar when there is one and above the content
 * otherwise; a page passes them as props and writes no <h1> of its
 * own. Content is wrapped in `.page-content`, so the layout choice
 * (compact / medium / full) applies. Change the config, run the
 * script, and every page moves to the new rail; nothing to rewrite.
 * ───────────────────────────────────────────────────────── */
export type AppShellRail = FormicConfig["sidebar"] | "none" | "chat";

/** what the chat rail shows; every field optional, SidebarNav's demo content fills the rest */
export type AppShellChat = {
  activeTitle?: string | null;
  recents?: SidebarRecent[];
  navItems?: SidebarNavItem[];
  activeNav?: string;
  onNavigate?: (key: string) => void;
  onNewChat?: () => void;
  onPick?: (id: string, label: string, prompt?: string) => void;
};

const toGroups = (sections: AppSidebarSection[]): ProjectGroup[] =>
  sections.map((section, index) => ({
    key: section.title ? section.title.toLowerCase().replace(/\s+/g, "-") : `group-${index}`,
    label: section.title ?? "Pages",
    items: section.items.map((item) => ({
      key: item.key,
      label: item.label,
      icon: item.icon,
      children: item.children?.map((child) => ({ key: child.key, label: child.label })),
    })),
  }));

export default function AppShell({
  rail = FORMIC_CONFIG.sidebar,
  sections,
  active,
  onSelect,
  workspace,
  user: account,
  title,
  caption,
  actions,
  theme,
  onTheme,
  notifications,
  onSearch,
  profile = "photo",
  menuCard,
  chat,
  padding = true,
  fill = true,
  className = "",
  children,
}: {
  /** which shell; defaults to the config, a prop still wins. `none` is a standalone page: header strip, no rail */
  rail?: AppShellRail;
  /** the navigation, in AppSidebar's shape; the project rails read the same list */
  sections?: AppSidebarSection[];
  /** key of the current page */
  active?: string | null;
  onSelect?: (key: string) => void;
  workspace?: AppSidebarWorkspace;
  /** the account; null hides it, and so does leaving it out once the menu is your own (the demo person belongs to the demo menu) */
  user?: AppSidebarUser | null;
  /** the page header: in the TopBar when there is one, above the content otherwise */
  title?: ReactNode;
  caption?: ReactNode;
  /** the page's buttons, at their default 40px so they line up with the search, theme and account beside them */
  actions?: ReactNode;
  /** the theme switch beside the profile (or in the TopBar). Omit both and the shell manages the theme itself through useTheme; give both to drive it from the app */
  theme?: "light" | "dark";
  onTheme?: () => void;
  /** unread count for the TopBar's bell */
  notifications?: number;
  onSearch?: (query: string) => void;
  /** the account in the TopBar: the photo alone, or beside its name and detail on a wide screen */
  profile?: "photo" | "name";
  /** a small card at the foot of the full rail: what is due, what is left of a plan */
  menuCard?: ReactNode;
  /** the chat rail's content when `rail="chat"`: recents, new chat, pick */
  chat?: AppShellChat;
  /** page padding around the content; false when the page draws its own */
  padding?: boolean;
  /** the viewport height (h-dvh); false fills the parent instead, for a shell inside a frame */
  fill?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const user = account === undefined && sections ? null : account;
  const project = useProjectSidebar(FORMIC_CONFIG.sidebarState === "expanded");
  const own = useTheme(theme === undefined);
  /* a new page starts at its top, not where the last one was scrolled to */
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => { pageRef.current?.closest("main")?.scrollTo(0, 0); }, [active]);
  const themeNow = theme ?? own.theme;
  const onThemeNow = onTheme ?? own.toggle;
  const isProject = rail === "inset" || rail === "edge";
  const isTopBar = rail === "topbar";
  const isBare = rail === "none";
  const isChat = rail === "chat";
  const hasHeader = Boolean(title || actions) && !isTopBar && !isBare && !isChat;
  /* The compact bar: the page title and its actions stay in reach once the
     full header has scrolled away, the way every app keeps an anchor at
     the top (Linear, Notion, Stripe). The tall header itself scrolls, so
     the screen keeps its height; only a 48px strip stays. TopBar, the
     header strip and the chat rail already are that anchor. */
  const headerRef = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = headerRef.current;
    if (!el || !hasHeader || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [hasHeader]);
  const header = hasHeader && (
    <header ref={headerRef} className="page-head flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <div className="min-w-0">
          {title && <h1 className="page-title truncate text-display font-semibold tracking-tight text-ink-title">{title}</h1>}
          {caption && <p className="mt-0.5 text-body text-ink-2">{caption}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
  /* zero-height sticky wrapper, so the bar takes no room in the flow; the
     margins undo the content padding and the column gap, no more: the
     header below keeps the page's top padding */
  const stickyBar = hasHeader && (
    <div className={`sticky top-0 z-20 h-0 ${padding ? "-mx-6 -mt-6 sm:-mx-8 sm:-mt-8 sm:mb-2" : "-mb-6"}`} aria-hidden={!stuck}>
      <div
        className={`absolute inset-x-0 top-0 flex h-12 items-center justify-between gap-3 sticky-strip border-b border-line bg-surface px-6 transition-[opacity,transform] duration-150 sm:px-8 ${stuck ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}
        style={{ transitionTimingFunction: "var(--ease-out-quint)" }}
      >
        <div className="min-w-0 truncate text-lead font-semibold tracking-tight text-ink">{title}</div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
  const content = (
    <div ref={pageRef} className={`page-content flex min-w-0 flex-col gap-6 ${padding ? "p-6 sm:p-8" : ""}`}>
      {stickyBar}
      {header}
      {isTopBar && caption && <p className="-mt-3 text-body text-ink-2">{caption}</p>}
      {children}
    </div>
  );
  const height = fill ? "h-dvh" : "h-full";
  /* the project rails' trigger: a slim strip in the page's top-left corner,
     where every app keeps it, never beside a title the layout may centre */
  const trigger = isProject && (
    <div className="rail-trigger -mb-3 flex h-9 shrink-0 items-center px-2 pt-1">
      <ProjectSidebarTrigger open={project.open} toggle={project.toggle} />
    </div>
  );

  /* the strip: what the TopBar is to a rail, for a page with none, and the
     conversation's title bar beside the chat rail (the theme switch is in
     that rail, so the strip carries it only when there is no rail) */
  const strip = (withTheme: boolean) => (title || actions || withTheme) && (
    <header className="page-strip flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4">
      <div className="flex min-w-0 items-baseline gap-2">
        {title && <h1 className="page-title truncate text-lead font-semibold tracking-tight text-ink-title">{title}</h1>}
        {caption && <p className="hidden truncate text-body text-ink-2 sm:block">{caption}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        {withTheme && (
          <Tooltip label={themeNow === "dark" ? "Light mode" : "Dark mode"}>
            <IconButton label={themeNow === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onThemeNow} size="md" className="text-ink-3 hover:bg-hover hover:text-ink">
              <Icon name={themeNow === "dark" ? "sun" : "moon"} size={15} strokeWidth={1.8} />
            </IconButton>
          </Tooltip>
        )}
      </div>
    </header>
  );
  if (isBare) {
    return (
      <div className={`app-shell flex ${height} min-w-0 flex-col ${className}`}>
        {strip(true)}
        <main className="relative min-w-0 flex-1 overflow-y-auto">{content}</main>
      </div>
    );
  }
  if (isChat) {
    return (
      <div className={`app-shell flex ${height} min-w-0 ${className}`}>
        <SidebarNav
          activeTitle={chat?.activeTitle ?? (typeof title === "string" ? title : null)}
          recents={chat?.recents}
          navItems={chat?.navItems}
          activeNav={chat?.activeNav}
          onNavigate={chat?.onNavigate ?? onSelect}
          onNewChat={chat?.onNewChat}
          onPick={chat?.onPick}
          workspace={workspace ? { name: workspace.name, monogram: workspace.monogram ?? workspace.name.slice(0, 1), logo: workspace.logo } : undefined}
          user={user === null ? undefined : user ? { name: user.name, src: user.src, kind: user.kind } : undefined}
          theme={themeNow}
          onTheme={onThemeNow}
        />
        <div className="app-page flex min-w-0 flex-1 flex-col">
          {strip(false)}
          <main className="relative min-w-0 flex-1 overflow-y-auto">{content}</main>
        </div>
      </div>
    );
  }
  if (rail === "top") {
    return (
      <div className={`app-shell flex ${height} min-w-0 flex-col ${className}`}>
        <TopNav sections={sections} active={active} onSelect={onSelect} workspace={workspace} user={user} theme={themeNow} onTheme={onThemeNow} />
        <main className="relative min-w-0 flex-1 overflow-y-auto">{content}</main>
      </div>
    );
  }
  if (isProject) {
    return (
      <div className={`app-shell flex ${height} min-w-0 ${rail === "inset" ? "bg-sidebar" : ""} ${className}`}>
        {project.open && <button type="button" aria-label="Close menu" onClick={() => project.setOpen(false)} className="rail-scrim" />}
        <ProjectSidebar
          layout={rail}
          open={project.open}
          workspaces={workspace && [{ key: "app", ...workspace, monogram: workspace.monogram ?? workspace.name.slice(0, 1) }]}
          groups={toGroups(sections ?? DEFAULT_SECTIONS)}
          onNew={sections ? null : undefined}
          itemActions={sections ? [] : undefined}
          searchable={!sections || Boolean(onSearch) || sections.reduce((n, s) => n + s.items.length, 0) > 7}
          active={active}
          onSelect={(key) => { onSelect?.(key); if (window.innerWidth < 640) project.setOpen(false); }}
          user={user}
          theme={themeNow}
          onTheme={onThemeNow}
          onSearch={onSearch}
        />
        {/* the rail's trigger sits in the page's top-left corner, where every
            app keeps it, not beside a title that may be centred by the layout */}
        {rail === "inset"
          ? <ProjectInset className="app-page">{trigger}{content}</ProjectInset>
          : <main className="app-page relative min-w-0 flex-1 overflow-y-auto">{trigger}{content}</main>}
      </div>
    );
  }
  return (
    <div className={`app-shell flex ${height} min-w-0 ${className}`}>
      <AppSidebar
        sections={sections}
        active={active}
        onSelect={onSelect}
        workspace={workspace}
        user={isTopBar ? null : user}
        card={menuCard}
        header={isTopBar ? "bar" : "plain"}
        theme={isTopBar ? undefined : themeNow}
        onTheme={isTopBar ? undefined : onThemeNow}
      />
      <div className="app-page flex min-w-0 flex-1 flex-col">
        {isTopBar && (
          <TopBar
            title={title}
            theme={themeNow}
            onTheme={onThemeNow}
            notifications={notifications}
            user={user === null ? null : user ? { name: user.name, detail: profile === "name" ? user.detail : undefined, src: user.src, kind: user.kind } : undefined}
            onSearch={onSearch}
            actions={actions}
          />
        )}
        <main className="relative min-w-0 flex-1 overflow-y-auto">{content}</main>
      </div>
    </div>
  );
}
