"use client";
import type { CSSProperties, ReactNode } from "react";
import type { AppSidebarUser, AppSidebarWorkspace } from "./AppSidebar";
import { useTheme } from "./hooks";
import { Avatar, Icon, IconButton, Tooltip } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * PAGE HERO: an app whose top is one painted picture
 * Light through fluted glass in the brand's colour, with the
 * name, the title, the page's few figures and the pages as
 * folder tabs along its foot: the open tab is the page itself.
 * It takes the place of AppShell's menu. No image is loaded.
 * ───────────────────────────────────────────────────────── */
export type HeroFigure = { label: string; value: ReactNode; note?: string };
/* The picture is the same in light and dark; what lies on it is always light. */
export const ON_PICTURE: CSSProperties = {
  "--ink": "oklch(0.985 0.003 90)", "--ink-title": "oklch(0.985 0.003 90)", "--ink-2": "oklch(0.985 0.003 90 / 0.86)", "--ink-3": "oklch(0.985 0.003 90 / 0.8)",
  "--inset": "oklch(1 0 0 / 0.14)", "--hover": "oklch(1 0 0 / 0.14)", "--hover-2": "oklch(1 0 0 / 0.24)", "--chart-track": "oklch(1 0 0 / 0.32)", "--canvas": "oklch(0.18 0.015 90)", "--fill-btn": "oklch(1 0 0 / 0.24)",
} as CSSProperties;
const FLUTES: CSSProperties = {
  background: [
    "linear-gradient(90deg, oklch(0 0 0 / 0.72), oklch(0 0 0 / 0.12) 46%, transparent 70%)",
    "repeating-linear-gradient(90deg, oklch(0 0 0 / 0.66) 0, oklch(0 0 0 / 0.1) 34px, oklch(1 0 0 / 0.1) 45px, oklch(0 0 0 / 0.5) 46px)",
    "radial-gradient(44% 130% at 66% 4%, color-mix(in oklab, var(--bright) 72%, white), transparent 68%)",
    "radial-gradient(42% 120% at 96% 100%, color-mix(in oklab, var(--bright) 82%, black), transparent 72%)",
    "radial-gradient(50% 120% at 34% 110%, color-mix(in oklab, var(--bright) 55%, black), transparent 70%)",
    "color-mix(in oklab, var(--bright) 16%, black)",
  ].join(", "),
};

export default function PageHero({ workspace = { name: "Formic" }, user, pages = [{ key: "overview", label: "Overview" }], active = "overview", onSelect, over, title = "Overview", figures = [], actions, children }: {
  workspace?: AppSidebarWorkspace;
  user?: AppSidebarUser;
  pages?: { key: string; label: string; count?: string }[];
  active?: string;
  onSelect?: (key: string) => void;
  /** one short line over the title: the period, the place */
  over?: ReactNode;
  title?: ReactNode;
  /** two to four headline figures, at the picture's right */
  figures?: HeroFigure[];
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const { theme, toggle } = useTheme();
  return (
    <div className="h-dvh overflow-y-auto bg-canvas" style={{ "--page": "var(--canvas)", "--page-ink": "var(--ink)" } as CSSProperties}>
      <header className="relative isolate overflow-hidden text-ink" style={{ ...FLUTES, ...ON_PICTURE }}>
        <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6">
          <span className="flex min-w-0 items-center gap-2.5 text-lead font-semibold">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-caption text-canvas">{workspace.logo ?? workspace.monogram ?? workspace.name.slice(0, 1)}</span>
            <span className="truncate">{workspace.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            {actions}
            <Tooltip label={theme === "dark" ? "Light mode" : "Dark mode"}>
              <IconButton size="md" label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={toggle} className="bg-inset text-ink hover:bg-hover-2"><Icon name={theme === "dark" ? "sun" : "moon"} size={16} strokeWidth={1.8} /></IconButton>
            </Tooltip>
            {user && <Avatar name={user.name} src={user.src} kind={user.kind} size="lg" />}
          </span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-4 pt-9 pb-7 sm:px-6">
          <div className="min-w-0">
            {over && <p className="mb-2 text-body text-ink-2">{over}</p>}
            <h1 className="text-display-xl leading-none tracking-tight text-ink">{title}</h1>
          </div>
          {figures.length > 0 && (
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              {figures.map((f) => (
                <div key={f.label} className="flex flex-col-reverse gap-2">
                  <dt className="text-body text-ink-2">{f.label}</dt>
                  <dd className="flex items-start gap-2 text-display-lg leading-none text-ink tabular-nums">{f.value}{f.note && <span className="-mt-1 inline-flex h-6 items-center rounded-full bg-ink px-2 text-caption font-medium text-canvas">{f.note}</span>}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <nav aria-label="Primary" className="flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6">
          {pages.map((p) => {
            const on = p.key === active;
            return (
              <button key={p.key} type="button" aria-current={on ? "page" : undefined} onClick={() => onSelect?.(p.key)}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-t-md px-4 text-lead font-medium whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2! ${on ? "" : "text-ink-2 hover:bg-inset hover:text-ink"}`}
                style={on ? { background: "var(--page)", color: "var(--page-ink)" } : undefined}>
                {p.label}{p.count && <span className="text-body opacity-80 tabular-nums">{p.count}</span>}
              </button>
            );
          })}
        </nav>
      </header>
      <main className="p-4 sm:px-6 sm:py-5">{children}</main>
    </div>
  );
}
