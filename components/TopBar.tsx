"use client";
import type { ReactNode } from "react";
import Input from "./Input";
import DropdownMenu, { type MenuEntry } from "./DropdownMenu";
import { Avatar, Icon, IconButton, Tooltip, type AvatarKind } from "./primitives";
import { FORMIC_CONFIG } from "./config";
/* ─────────────────────────────────────────────────────────
 * TOP BAR — the strip above a page when the rail carries no user
 * The page's title on the left (with an optional trigger before it),
 * and on the right the things a person reaches for from anywhere:
 * search, the theme, notifications, and their account. Pairs with
 * AppSidebar (which then keeps its user row off) for the "rail plus
 * bar" shell; the inset and edge rails do not need it, their user
 * sits at the foot of the rail.
 *
 * One line, 56px, every control in it 40px, hairline below, on --canvas so the page reads as
 * one surface with it. Fluid: the search field gives way first.
 * ───────────────────────────────────────────────────────── */
export type TopBarUser = { name: string; /** a second line: the name then stands beside the photo */ detail?: string; src?: string; kind?: AvatarKind };
const DEFAULT_USER_MENU: MenuEntry[] = [
  { key: "profile", label: "Profile", icon: "user" },
  { key: "settings", label: "Settings", icon: "gear" },
  { type: "divider" },
  { key: "signout", label: "Sign out", icon: "sign-out" },
];

export default function TopBar({
  title = "Overview",
  leading,
  search = true,
  searchPlaceholder = "Search…",
  onSearch,
  theme,
  onTheme,
  notifications = 0,
  onNotifications,
  user = { name: "Eyosiyas Ketema" },
  userMenu = DEFAULT_USER_MENU,
  onUserAction,
  actions,
  className = "",
}: {
  title?: ReactNode;
  /** a trigger before the title: a ProjectSidebarTrigger, a back button */
  leading?: ReactNode;
  /** the search field; false to drop it */
  search?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  /** the current theme; with onTheme the bar shows the switch */
  theme?: "light" | "dark";
  onTheme?: () => void;
  /** unread count; 0 shows a quiet bell, none hides it */
  notifications?: number | null;
  onNotifications?: () => void;
  /** the account avatar and its menu; null hides it */
  user?: TopBarUser | null;
  userMenu?: MenuEntry[];
  onUserAction?: (key: string) => void;
  /** anything else on the right, before the account. Every control in the bar is 40px: leave buttons at their default size, never `size="sm"` */
  actions?: ReactNode;
  className?: string;
}) {
  const ctl = "bg-surface text-ink-2 shadow-btn transition-colors duration-150 hover:bg-hover hover:text-ink";
  return (
    <header className={`top-bar flex h-14 w-full shrink-0 items-center gap-3 border-b border-sidebar-line bg-canvas px-4 sm:px-6 ${className}`}>
      {leading}
      <h1 className="min-w-0 truncate text-heading font-semibold tracking-tight text-ink-title max-md:flex-1 md:shrink-0">{title}</h1>
      <div className="flex items-center justify-end gap-2 max-md:shrink-0 md:min-w-0 md:flex-1">
        {search && (
          <Input
            size="md"
            leadingIcon="search"
            placeholder={searchPlaceholder}
            aria-label="Search"
            onChange={(event) => onSearch?.(event.target.value)}
            width="hidden min-w-24 max-w-72 flex-1 md:flex"
          />
        )}
        {actions}
        {onTheme && (
          <Tooltip label={theme === "dark" ? "Light mode" : "Dark mode"}>
            <IconButton label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onTheme} size="md" className={ctl}>
              <Icon name={theme === "dark" ? "sun" : "moon"} size={16} strokeWidth={1.8} />
            </IconButton>
          </Tooltip>
        )}
        {notifications !== null && (
          <Tooltip label={notifications ? `${notifications} unread` : "Notifications"}>
            <span className="relative inline-flex">
              <IconButton label={notifications ? `Notifications, ${notifications} unread` : "Notifications"} onClick={onNotifications} size="md" className={ctl}>
                <Icon name="bell" size={16} strokeWidth={1.8} />
              </IconButton>
              {notifications > 0 && <span aria-hidden className="pointer-events-none absolute top-2 right-2 size-2 rounded-full bg-accent ring-2 ring-canvas" />}
            </span>
          </Tooltip>
        )}
        {user && (
          <DropdownMenu align="end" menuWidth={220} items={userMenu} onSelect={(key) => onUserAction?.(key)}>
            <button type="button" aria-label={user.detail ? `${user.name}, open account menu` : "Open account menu"} className={user.detail ? "flex h-10 items-center gap-2.5 rounded-control bg-surface px-1 text-left lg:pr-3 shadow-btn transition-colors duration-150 hover:bg-hover" : "corner-smooth flex rounded-avatar transition-opacity duration-150 hover:opacity-90"}>
              {user.detail
                ? <Avatar name={user.name} src={user.src} kind={user.kind ?? FORMIC_CONFIG.avatar} size="md" className="corner-smooth" />
                : <Avatar name={user.name} src={user.src} kind={user.kind ?? FORMIC_CONFIG.avatar} size="lg" className="corner-smooth" />}
              {user.detail && <span className="hidden min-w-0 lg:block"><span className="block truncate text-body leading-tight font-medium text-ink">{user.name}</span><span className="block truncate text-caption leading-tight text-ink-2">{user.detail}</span></span>}
              {user.detail && <Icon name="chevron" size={14} strokeWidth={2} className="hidden shrink-0 text-ink-3 lg:block" />}
            </button>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
