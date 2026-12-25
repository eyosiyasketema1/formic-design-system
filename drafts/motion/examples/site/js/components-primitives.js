"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "./react-jsx.js";
import { cloneElement, createContext, isValidElement, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "./react.js";
import { createPortal } from "./react-dom.js";
import { Archive, ArrowBendUpLeft, ArrowBendUpRight, ArrowClockwise, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, ArrowsClockwise, ArrowsDownUp, ArrowsIn, ArrowsOut, BatteryMedium, Bell, BookmarkSimple, Bug, Buildings, CalendarBlank, CaretDown, CaretLeft, CaretRight, ChartBar, ChartLine, ChartPie, ChatCircleText, Check, CheckCircle, Checks, Clipboard, Clock, ClockCounterClockwise, Cloud, Code, Copy, CreditCard, CursorClick, Database, DotsSixVertical, DotsThree, DotsThreeVertical, DownloadSimple, EnvelopeSimple, Eye, EyeSlash, FileText, Flag, Folder, Funnel, FunnelX, Gear, Gift, Globe, House, Image, Info, Key, Lightning, Link, List, Lock, MagnifyingGlass, MagnifyingGlassMinus, MagnifyingGlassPlus, MapPin, Microphone, Minus, Moon, Package, PaperPlaneTilt, Paperclip, Pause, PencilSimple, Phone, Play, Plus, Printer, Prohibit, PushPin, QrCode, Question, Receipt, RocketLaunch, Scissors, ShareNetwork, Shield, ShoppingCart, SidebarSimple, SignIn, SignOut, SlidersHorizontal, Smiley, Sparkle, SquaresFour, Stack, Star, Sun, SunDim, Table, Tag, Target, TerminalWindow, TextAa, TextAlignLeft, Translate, Trash, Tray, Trophy, Truck, UploadSimple, User, UserPlus, Users, VideoCamera, Wallet, Warning, WarningCircle, WifiHigh, X, XCircle, } from "./icons.js";
import { useStream } from "./components-hooks.js";
import { photoFor, useDoodle } from "./components-doodle.js";
import { FORMIC_CONFIG } from "./components-config.js";
const entrance = (name, index, { duration = 300, stagger = 80, delay = 0 }) => ({
    animation: `${name} ${duration}ms var(--ease-out-quint) ${delay + index * stagger}ms both`,
});
export const fadeUp = (index = 0, opts = {}) => entrance("fade-up", index, opts);
export const popIn = (index = 0, opts = {}) => entrance("pop-in", index, opts);
export const inertWhen = (hidden) => ({
    ref: (el) => {
        if (el)
            el.inert = hidden;
    },
});
const ICONS = {
    chevron: CaretDown,
    bell: Bell,
    grid: SquaresFour,
    moon: Moon,
    sun: Sun,
    eye: Eye,
    "eye-off": EyeSlash,
    trash: Trash,
    minus: Minus,
    check: Check,
    close: X,
    search: MagnifyingGlass,
    retry: ArrowClockwise,
    "arrow-up": ArrowUp,
    plus: Plus,
    clock: Clock,
    ellipsis: DotsThree,
    mic: Microphone,
    file: FileText,
    clip: Paperclip,
    chart: ChartBar,
    layers: Stack,
    globe: Globe,
    lines: TextAlignLeft,
    external: ArrowUpRight,
    edit: PencilSimple,
    home: House,
    gear: Gear,
    "user-add": UserPlus,
    "sign-out": SignOut,
    sidebar: SidebarSimple,
    "message-question": ChatCircleText,
    sparkles: Sparkle,
    scissors: Scissors,
    "mood-smile": Smiley,
    typography: TextAa,
    "chevron-right": CaretRight,
    copy: Copy,
    "circle-check": CheckCircle,
    alert: WarningCircle,
    info: Info,
    "chevron-left": CaretLeft,
    upload: UploadSimple,
    calendar: CalendarBlank,
    download: DownloadSimple,
    filter: Funnel,
    share: ShareNetwork,
    print: Printer,
    lock: Lock,
    star: Star,
    mail: EnvelopeSimple,
    phone: Phone,
    "map-pin": MapPin,
    "arrow-left": ArrowLeft,
    "arrow-right": ArrowRight,
    sort: ArrowsDownUp,
    link: Link,
    help: Question,
    warning: Warning,
    "dots-vertical": DotsThreeVertical,
    "grip-vertical": DotsSixVertical,
    archive: Archive,
    tag: Tag,
    user: User,
    users: Users,
    building: Buildings,
    "credit-card": CreditCard,
    cart: ShoppingCart,
    package: Package,
    truck: Truck,
    receipt: Receipt,
    wallet: Wallet,
    "chart-line": ChartLine,
    "chart-pie": ChartPie,
    database: Database,
    cloud: Cloud,
    key: Key,
    shield: Shield,
    clipboard: Clipboard,
    folder: Folder,
    image: Image,
    video: VideoCamera,
    play: Play,
    pause: Pause,
    "zoom-in": MagnifyingGlassPlus,
    "zoom-out": MagnifyingGlassMinus,
    maximize: ArrowsOut,
    minimize: ArrowsIn,
    flag: Flag,
    bookmark: BookmarkSimple,
    history: ClockCounterClockwise,
    code: Code,
    terminal: TerminalWindow,
    bug: Bug,
    rocket: RocketLaunch,
    bolt: Lightning,
    target: Target,
    trophy: Trophy,
    gift: Gift,
    logout: SignOut,
    login: SignIn,
    language: Translate,
    "filter-off": FunnelX,
    adjustments: SlidersHorizontal,
    table: Table,
    list: List,
    layout: SquaresFour,
    dashboard: SquaresFour,
    inbox: Tray,
    send: PaperPlaneTilt,
    reply: ArrowBendUpLeft,
    forward: ArrowBendUpRight,
    attachment: Paperclip,
    pin: PushPin,
    qr: QrCode,
    wifi: WifiHigh,
    battery: BatteryMedium,
    "sun-high": SunDim,
    "check-all": Checks,
    ban: Prohibit,
    "circle-x": XCircle,
    "refresh-alert": ArrowsClockwise,
    "cursor-click": CursorClick,
};
const ICON_FOR_VERB = [
    ["add user", "user-add"], ["invite", "user-add"], ["new user", "user-add"],
    ["sign out", "sign-out"], ["log out", "sign-out"], ["logout", "sign-out"], ["sign in", "login"], ["log in", "login"], ["login", "login"],
    ["download", "download"], ["export", "download"], ["upload", "upload"], ["import", "upload"],
    ["refresh", "retry"], ["reload", "retry"], ["retry", "retry"], ["sync", "retry"], ["regenerate", "retry"],
    ["generate", "sparkles"], ["summarize", "sparkles"], ["summarise", "sparkles"], ["ai", "sparkles"],
    ["delete", "trash"], ["remove", "trash"], ["archive", "archive"], ["edit", "edit"], ["rename", "edit"], ["copy", "copy"], ["duplicate", "copy"],
    ["search", "search"], ["find", "search"], ["filter", "filter"], ["sort", "sort"], ["adjust", "adjustments"], ["tune", "adjustments"],
    ["share", "share"], ["print", "print"], ["attach", "attachment"], ["pin", "pin"], ["bookmark", "bookmark"], ["flag", "flag"],
    ["send", "send"], ["reply", "reply"], ["forward", "forward"], ["call", "phone"],
    ["save", "check"], ["done", "check"], ["confirm", "check"], ["approve", "circle-check"], ["complete", "circle-check"], ["cancel", "close"], ["close", "close"], ["dismiss", "close"], ["reject", "circle-x"], ["block", "ban"],
    ["add", "plus"], ["create", "plus"], ["new", "plus"], ["schedule", "calendar"],
    ["play", "play"], ["pause", "pause"], ["zoom in", "zoom-in"], ["zoom out", "zoom-out"], ["expand", "maximize"], ["collapse", "minimize"],
    ["launch", "rocket"], ["deploy", "rocket"], ["translate", "language"], ["scan", "qr"], ["show", "eye"], ["hide", "eye-off"], ["preview", "eye"],
    ["back", "arrow-left"], ["previous", "arrow-left"], ["next", "arrow-right"], ["continue", "arrow-right"], ["open", "external"],
].sort((a, b) => b[0].length - a[0].length);
const ICON_FOR_NOUN = [
    ["more", "ellipsis"], ["options", "ellipsis"], ["settings", "gear"], ["preferences", "gear"], ["config", "gear"], ["configuration", "gear"],
    ["date", "calendar"], ["calendar", "calendar"], ["time", "clock"], ["history", "history"], ["recent", "history"],
    ["dashboard", "dashboard"], ["overview", "home"], ["home", "home"], ["report", "chart"], ["reports", "chart"], ["analytics", "chart-line"], ["trend", "chart-line"], ["trends", "chart-line"], ["breakdown", "chart-pie"],
    ["table", "table"], ["list", "list"], ["record", "file"], ["records", "file"], ["document", "file"], ["documents", "file"], ["file", "file"], ["files", "file"], ["folder", "folder"], ["image", "image"], ["images", "image"], ["photo", "image"], ["photos", "image"], ["video", "video"], ["videos", "video"],
    ["people", "users"], ["team", "users"], ["members", "users"], ["customer", "user"], ["customers", "user"], ["profile", "user"], ["account", "user"], ["company", "building"], ["organisation", "building"], ["organization", "building"],
    ["payment", "credit-card"], ["payments", "credit-card"], ["billing", "credit-card"], ["card", "credit-card"], ["invoice", "receipt"], ["invoices", "receipt"], ["receipt", "receipt"], ["wallet", "wallet"], ["cart", "cart"], ["order", "package"], ["orders", "package"], ["shipping", "truck"], ["delivery", "truck"],
    ["database", "database"], ["cloud", "cloud"], ["key", "key"], ["password", "key"], ["security", "shield"], ["lock", "lock"], ["privacy", "eye-off"],
    ["notification", "bell"], ["notifications", "bell"], ["alert", "warning"], ["alerts", "warning"], ["warning", "warning"], ["error", "alert"], ["help", "help"], ["support", "help"], ["info", "info"], ["about", "info"],
    ["code", "code"], ["terminal", "terminal"], ["bug", "bug"], ["bugs", "bug"], ["goal", "target"], ["goals", "target"], ["target", "target"], ["achievement", "trophy"], ["achievements", "trophy"], ["reward", "gift"], ["rewards", "gift"],
    ["language", "language"], ["location", "map-pin"], ["address", "map-pin"], ["map", "map-pin"], ["website", "globe"], ["web", "globe"], ["clipboard", "clipboard"], ["link", "link"], ["links", "link"], ["tag", "tag"], ["tags", "tag"], ["label", "tag"], ["labels", "tag"],
    ["star", "star"], ["favourite", "star"], ["favorite", "star"], ["favourites", "star"], ["favorites", "star"], ["theme", "sun"], ["light", "sun"], ["dark", "moon"], ["mail", "mail"], ["email", "mail"], ["inbox", "inbox"], ["phone", "phone"],
    ["wifi", "wifi"], ["battery", "battery"], ["layers", "layers"], ["integration", "layers"], ["integrations", "layers"], ["plugin", "layers"], ["plugins", "layers"], ["fullscreen", "maximize"],
].sort((a, b) => b[0].length - a[0].length);
const wordHit = (label, key) => new RegExp(`(^|[^a-z0-9])${key}([^a-z0-9]|$)`).test(label);
export function iconFor(label) {
    const l = label.toLowerCase().trim();
    return (ICON_FOR_VERB.find(([key]) => wordHit(l, key)) ?? ICON_FOR_NOUN.find(([key]) => wordHit(l, key)))?.[1];
}
export function Icon({ name, size = 14, strokeWidth = 2.2, weight, className, style, }) {
    const Glyph = ICONS[name];
    return _jsx(Glyph, { "aria-hidden": true, size: size, weight: weight ?? (strokeWidth >= 2 ? "bold" : "regular"), className: className, style: style });
}
export function Spinner({ size = 12, className = "" }) {
    return (_jsx("span", { "aria-hidden": true, className: `inline-block shrink-0 rounded-full border-[1.5px] ${className}`, style: {
            width: size,
            height: size,
            animation: "spin 700ms linear infinite",
            borderColor: "color-mix(in srgb, currentColor 30%, transparent)",
            borderTopColor: "currentColor",
        } }));
}
export function ShimmerLabel({ children, className = "", style }) {
    return (_jsx("span", { className: `bg-clip-text text-body font-medium text-transparent ${className}`, style: {
            backgroundImage: "linear-gradient(90deg, var(--ink-3) 35%, var(--ink) 50%, var(--ink-3) 65%)",
            backgroundSize: "200% 100%",
            animation: "shimmer-text 1.4s linear infinite",
            ...style,
        }, children: children }));
}
export function StreamText({ text, intervalMs = 45, className = "", onProgress, onDone, }) {
    const words = text.split(" ");
    const { count } = useStream(words.length, { intervalMs, onDone });
    useLayoutEffect(() => {
        onProgress?.();
    }, [count]);
    return (_jsx(_Fragment, { children: words.slice(0, count).map((word, i) => (_jsxs("span", { className: `inline [will-change:filter,opacity] ${className}`, style: { animation: "stream-in 420ms var(--ease-out-quint) both" }, children: [word, " "] }, i))) }));
}
export function StreamCaret({ className = "" }) {
    return (_jsx("span", { "aria-hidden": true, className: `ml-0.5 inline-block h-3 w-0.5 translate-y-0.5 rounded-full bg-ink ${className}`, style: { animation: "fade-in 150ms ease-out both" } }));
}
const CHIP_TONES = {
    field: "bg-field text-ink-2 shadow-hairline",
    surface: "bg-surface text-ink shadow-btn",
    inset: "bg-inset text-ink-2 shadow-hairline",
    plain: "bg-line text-ink",
};
const CHIP_SIZES = {
    xs: "h-6 gap-1 rounded-chip px-2 text-caption",
    sm: "h-7 gap-1.5 rounded-chip px-2.5 text-body",
    md: "h-8 gap-1.5 rounded-chip px-3 text-body",
};
export function Chip({ as: As = "span", tone = "field", size = "sm", mono = false, className = "", children, ...rest }) {
    return (_jsx(As, { className: `inline-flex items-center transition-colors duration-150
        ${CHIP_SIZES[size]} ${CHIP_TONES[tone]} ${mono ? "font-mono" : ""} ${className}`, ...rest, children: children }));
}
export function OptionRow({ id, active = false, selected = false, disabled = false, swatch, icon, hint, onHover, onPick, className = "", children, }) {
    return (_jsxs("div", { id: id, role: "option", "aria-selected": selected, "aria-disabled": disabled || undefined, onMouseEnter: disabled ? undefined : onHover, onMouseDown: (event) => event.preventDefault(), onClick: disabled ? undefined : onPick, className: `flex h-8 items-center gap-2 nested-corner px-2 text-body text-ink transition-colors duration-150 ${disabled ? "cursor-default opacity-50" : "cursor-pointer"} ${active ? "bg-hover" : ""} ${className}`, children: [swatch && _jsx("span", { "aria-hidden": true, className: "size-2.5 shrink-0 rounded-full", style: { background: swatch } }), icon && _jsx(Icon, { name: icon, size: 14, strokeWidth: 1.8, className: "shrink-0 text-ink-2" }), _jsx("span", { className: "min-w-0 flex-1 truncate", children: children }), hint && _jsx("span", { className: "shrink-0 text-caption text-ink-3", children: hint }), selected && _jsx(Icon, { name: "check", size: 14, strokeWidth: 2.2, className: "shrink-0 text-ink" })] }));
}
export function DiffStat({ add, del = 0, className = "" }) {
    return (_jsxs("span", { className: `shrink-0 font-mono text-caption tabular-nums ${className}`, children: [_jsxs("span", { className: "text-green", children: ["+", add] }), del > 0 && _jsxs("span", { className: "text-red", children: [" \u2212", del] })] }));
}
const ICON_BUTTON_SIZES = { xs: "size-6 rounded-sm", sm: "size-8 corner-smooth rounded-control", md: "size-10 corner-smooth rounded-control", lg: "size-11 corner-smooth rounded-control" };
export function IconButton({ label, onClick, size = "xs", className = "", children, ...rest }) {
    return (_jsx("button", { type: "button", "aria-label": label, onClick: onClick, className: `flex shrink-0 items-center justify-center ${ICON_BUTTON_SIZES[size]}
        transition-colors duration-150 ${className}`, ...rest, children: children }));
}
export const CardGroupContext = createContext(null);
export function Card({ className = "", children, ...rest }) {
    const group = useContext(CardGroupContext);
    const chrome = !group
        ? "overflow-hidden rounded-card bg-surface shadow-card"
        : group.inline
            ? "flex w-full min-w-0 items-center gap-3 px-4 py-3"
            : "flex flex-col overflow-hidden rounded-card bg-surface shadow-card";
    return (_jsx("div", { className: `${chrome} ${className}`, ...rest, children: children }));
}
export const ICON_TILE_TONES = {
    neutral: "bg-inset text-ink-2",
    accent: "bg-accent-tint text-accent",
};
const ICON_TILE_SIZES = { md: "size-9", lg: "size-10" };
export function IconTile({ icon, tone = "neutral", size = "md", className = "" }) {
    return (_jsx("span", { "aria-hidden": true, className: `corner-smooth flex ${ICON_TILE_SIZES[size]} shrink-0 items-center justify-center rounded-control ${ICON_TILE_TONES[tone]} ${className}`, children: _jsx(Icon, { name: icon, size: size === "lg" ? 18 : 17, strokeWidth: 2 }) }));
}
export const formatDuration = (ms) => {
    if (ms === undefined)
        return "";
    if (ms < 1000)
        return `${(ms / 1000).toFixed(1)}s`;
    if (ms < 60000)
        return `${Math.round(ms / 1000)}s`;
    const m = Math.floor(ms / 60000), s = Math.round((ms % 60000) / 1000);
    return `${m}m ${String(s).padStart(2, "0")}s`;
};
const BADGE_TONES = {
    green: "bg-green-tint text-green",
    red: "bg-red-tint text-red",
    orange: "bg-orange-tint text-orange",
    neutral: "bg-inset text-ink-2",
};
export function Badge({ tone = "neutral", free = false, className = "", style, children, }) {
    return (_jsx("span", { className: `inline-flex items-center gap-1.5 rounded-full font-medium
        ${free ? "" : "h-6 px-2.5 text-caption"} ${BADGE_TONES[tone]} ${className}`, style: style, children: children }));
}
export function RadioCheck({ type, on, mixed = false }) {
    const filled = on || (type === "check" && mixed);
    return (_jsx("span", { className: `flex size-4 shrink-0 items-center justify-center transition-colors duration-200
        ${type === "radio" ? "rounded-full" : "rounded-[5px]"}
        ${filled ? "bg-ink text-canvas" : "shadow-[inset_0_0_0_1.5px_var(--line-control)] text-transparent"}`, children: type === "radio" ? (_jsx("span", { className: "size-1.5 rounded-full bg-canvas transition-transform duration-200", style: { transform: on ? "scale(1)" : "scale(0)" } })) : (_jsx(Icon, { name: mixed && !on ? "minus" : "check", size: 12, strokeWidth: 3 })) }));
}
export function Checkbox({ checked, onChange, label, description, mixed = false, disabled = false, className = "", }) {
    return (_jsxs("button", { type: "button", role: "checkbox", "aria-checked": mixed ? "mixed" : checked, disabled: disabled, onClick: () => onChange(!checked), className: `flex min-h-6 items-start gap-2 rounded-sm text-left disabled:opacity-45 ${className}`, children: [_jsx("span", { className: "mt-0.5 flex shrink-0", children: _jsx(RadioCheck, { type: "check", on: checked && !mixed, mixed: mixed }) }), _jsxs("span", { className: "min-w-0", children: [_jsx("span", { className: "block text-body text-ink", children: label }), description && _jsx("span", { className: "block text-caption text-ink-3", children: description })] })] }));
}
export function Skeleton({ className = "h-4 w-full" }) {
    return (_jsx("span", { "aria-hidden": true, className: `block rounded-sm ${className}`, style: {
            backgroundImage: "linear-gradient(90deg, var(--inset) 35%, var(--hover) 50%, var(--inset) 65%)",
            backgroundSize: "200% 100%",
            animation: "shimmer-text 1.4s linear infinite",
        } }));
}
const SWITCH_SIZES = {
    sm: { track: "h-4.5 w-7.5", thumb: "size-3.5", travel: 3 },
    md: { track: "h-6 w-10", thumb: "size-5", travel: 4 },
};
export function Switch({ on, onToggle, label, size = "md", disabled = false, className = "", id, "aria-describedby": describedBy, }) {
    const spec = SWITCH_SIZES[size];
    return (_jsx("button", { type: "button", role: "switch", id: id, "aria-checked": on, "aria-label": label, "aria-describedby": describedBy, disabled: disabled, onClick: onToggle, className: `relative shrink-0 rounded-full transition-colors duration-150 disabled:opacity-60 ${spec.track} ${className}`, style: { background: on ? "var(--accent)" : "var(--line-control)" }, children: _jsx("span", { className: `absolute top-0.5 left-0.5 rounded-full bg-canvas shadow-btn transition-transform duration-150 ${spec.thumb}`, style: {
                transform: on ? `translateX(calc(var(--spacing) * ${spec.travel}))` : "translateX(0)",
                transitionTimingFunction: "var(--ease-out-quint)",
            } }) }));
}
export function Separator({ vertical = false, className = "", }) {
    return (_jsx("div", { role: "separator", "aria-orientation": vertical ? "vertical" : undefined, className: `shrink-0 bg-line ${vertical ? "w-px" : "h-px w-full"} ${className}` }));
}
export function Progress({ value = 0, max = 100, label, tone = "accent", indeterminate = false, segments, vertical = false, className = "", }) {
    const percent = Math.min(100, Math.max(0, (value / max) * 100));
    if (segments && !indeterminate) {
        const lit = Math.round((percent / 100) * segments);
        const on = tone === "green" ? "bg-green" : tone === "ink" ? "bg-ink" : "bg-accent";
        if (vertical) {
            return (_jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": max, "aria-valuenow": Math.round(Math.min(max, Math.max(0, value))), "aria-orientation": "vertical", className: `flex w-full flex-col-reverse gap-1.5 ${className}`, children: Array.from({ length: segments }, (_, i) => (_jsx("span", { className: `h-2 w-full rounded-full transition-colors duration-300 ${i < lit ? on : "bg-inset shadow-hairline"}`, style: { transitionDelay: `${i * 20}ms` } }, i))) }));
        }
        return (_jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": max, "aria-valuenow": Math.round(Math.min(max, Math.max(0, value))), className: `flex h-6 w-full gap-1 ${className}`, children: Array.from({ length: segments }, (_, i) => (_jsx("span", { className: `h-full min-w-0 flex-1 rounded-full transition-colors duration-300 ${i < lit ? on : "bg-inset shadow-hairline"}`, style: { transitionDelay: `${i * 20}ms` } }, i))) }));
    }
    return (_jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": max, "aria-valuenow": indeterminate ? undefined : Math.round(Math.min(max, Math.max(0, value))), className: `h-1.5 w-full overflow-hidden rounded-full bg-chart-track ${className}`, children: _jsx("div", { className: `h-full rounded-full ${tone === "green" ? "bg-green" : tone === "ink" ? "bg-ink" : "bg-accent"} ${indeterminate ? "progress-indeterminate-bar" : ""}`, style: indeterminate
                ? { width: "30%", animation: "progress-slide 1.2s var(--ease-out-quint) infinite" }
                : {
                    width: `${percent}%`,
                    transition: "width 300ms var(--ease-out-quint)",
                } }) }));
}
export function Shortcut({ keys, quiet = false, className = "" }) {
    return (_jsx("span", { "aria-label": `Shortcut ${keys.join(" ")}`, className: `inline-flex shrink-0 items-center gap-1 ${quiet ? "pointer-events-none opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 group-focus-within/row:opacity-100 [@media(hover:none)]:opacity-100" : ""} ${className}`, children: keys.map((k, i) => (_jsx("kbd", { className: "flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-inset px-1 font-sans text-caption font-medium text-ink-3 shadow-hairline", children: k }, i))) }));
}
export function Rating({ value = 4.5, max = 5, size = 16, className = "", }) {
    const v = Math.max(0, Math.min(max, value));
    return (_jsx("span", { role: "img", "aria-label": `${v} out of ${max} stars`, className: `inline-flex items-center gap-0.5 ${className}`, children: Array.from({ length: max }, (_, i) => {
            const fill = Math.max(0, Math.min(1, v - i));
            return (_jsxs("span", { "aria-hidden": true, className: "relative inline-flex text-orange", children: [_jsx(Icon, { name: "star", size: size, weight: fill >= 1 ? "fill" : "regular", className: fill >= 1 ? "" : "text-chart-track" }), fill > 0 && fill < 1 && (_jsx(Icon, { name: "star", size: size, weight: "fill", className: "absolute inset-0", style: { clipPath: `inset(0 ${Math.round((1 - fill) * 100)}% 0 0)` } }))] }, i));
        }) }));
}
const AVATAR_SIZES = {
    sm: "size-6 text-caption",
    md: "size-7 text-caption",
    lg: "size-10 text-body",
    xl: "size-12 text-body",
};
const AVATAR_TONES = [
    "bg-accent-tint text-accent",
    "bg-green-tint text-green",
    "bg-orange-tint text-orange",
    "bg-field text-ink-2",
];
const initialsOf = (name) => {
    const words = name.split(/\s+/).filter(Boolean);
    if (words.length >= 2)
        return (words[0][0] + words[1][0]).toUpperCase();
    return (words[0] ?? "").slice(0, 2).toUpperCase();
};
const toneOf = (name) => {
    let hash = 0;
    for (const char of name)
        hash = (hash * 31 + char.charCodeAt(0)) % 997;
    return AVATAR_TONES[hash % AVATAR_TONES.length];
};
export function Avatar({ name, src, kind = FORMIC_CONFIG.avatar, doodle = kind === "doodle", size = "md", tone, ring, className = "", }) {
    const svg = useDoodle(name, doodle && !src);
    const photo = src ?? (kind === "photo" && !doodle ? photoFor(name) : undefined);
    const edge = ring === "surface" ? "shadow-[0_0_0_2px_var(--surface)]" : ring === "canvas" ? "shadow-[0_0_0_2px_var(--canvas)]" : "shadow-hairline";
    if (svg) {
        return (_jsx("span", { role: "img", "aria-label": name, className: `flex shrink-0 items-center justify-center overflow-hidden rounded-avatar bg-field [&>svg]:size-full ${edge} ${AVATAR_SIZES[size]} ${className}`, dangerouslySetInnerHTML: { __html: svg } }));
    }
    if (photo) {
        return (_jsx("img", { src: photo, alt: name, className: `source-avatar shrink-0 rounded-avatar bg-surface ${edge} ${AVATAR_SIZES[size]} ${className}` }));
    }
    return (_jsx("span", { role: "img", "aria-label": name, className: `flex shrink-0 items-center justify-center rounded-avatar font-medium ${edge} ${tone !== undefined ? AVATAR_TONES[tone] : toneOf(name)} ${AVATAR_SIZES[size]} ${className}`, children: size === "sm" ? initialsOf(name)[0] : initialsOf(name) }));
}
export const TOOLTIP_CHIP = "primitive-tooltip rounded-chip px-2 py-1 text-caption font-medium whitespace-nowrap";
export const TOOLTIP_CHIP_STYLE = {
    background: "var(--tooltip-bg)",
    color: "var(--tooltip-fg)",
};
export function Tooltip({ label, delay = 250, children, }) {
    const id = useId();
    const anchorRef = useRef(null);
    const timerRef = useRef(null);
    const [position, setPosition] = useState(null);
    const show = () => {
        const rect = anchorRef.current?.getBoundingClientRect();
        if (!rect)
            return;
        const x = Math.max(40, Math.min(rect.left + rect.width / 2, window.innerWidth - 40));
        setPosition(rect.top > 44
            ? { x, bottom: window.innerHeight - rect.top + 6 }
            : { x, top: rect.bottom + 6 });
    };
    const schedule = () => {
        timerRef.current = window.setTimeout(show, delay);
    };
    const hide = () => {
        if (timerRef.current)
            window.clearTimeout(timerRef.current);
        timerRef.current = null;
        setPosition(null);
    };
    useEffect(() => {
        if (!position)
            return;
        const onKey = (event) => {
            if (event.key === "Escape")
                hide();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [position]);
    useEffect(() => hide, []);
    const existingDescribedBy = isValidElement(children)
        ? children.props["aria-describedby"]
        : undefined;
    const child = isValidElement(children)
        ? cloneElement(children, {
            "aria-describedby": position
                ? [existingDescribedBy, id].filter(Boolean).join(" ")
                : existingDescribedBy,
        })
        : children;
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: anchorRef, className: "inline-flex", onMouseEnter: schedule, onMouseLeave: hide, onFocus: show, onBlur: hide, children: child }), position &&
                typeof document !== "undefined" &&
                createPortal(_jsx("span", { id: id, role: "tooltip", className: `pointer-events-none fixed z-50 ${TOOLTIP_CHIP}`, style: {
                        left: position.x,
                        top: position.top,
                        bottom: position.bottom,
                        transform: "translateX(-50%)",
                        ...TOOLTIP_CHIP_STYLE,
                        animation: "pop-in 150ms var(--ease-out-quint) both",
                    }, children: label }), document.body)] }));
}
export function AvatarStack({ srcs, className = "" }) {
    return (_jsx("span", { className: `flex -space-x-1 ${className}`, children: srcs.map((src, i) => (_jsx("img", { src: src, alt: "", className: "source-avatar size-3.5 rounded-avatar bg-surface shadow-[0_0_0_1.5px_var(--canvas)]" }, i))) }));
}
const DEFAULT_PEOPLE = [
    { name: "Eyosiyas Ketema", src: "https://i.pravatar.cc/128?img=12" },
    { name: "Amina Yusuf", src: "https://i.pravatar.cc/128?img=47" },
    { name: "Daniel Tesfaye", doodle: true },
    { name: "Sara Bekele", src: "https://i.pravatar.cc/128?img=32" },
    { name: "Yonas Alemu", doodle: true },
    { name: "Hana Mulugeta" },
];
export function AvatarGroup({ people = DEFAULT_PEOPLE, size = "md", max = 4, ring = "canvas", className = "", }) {
    const shown = people.slice(0, max);
    const rest = people.length - shown.length;
    const ringClass = ring === "surface" ? "shadow-[0_0_0_2px_var(--surface)]" : "shadow-[0_0_0_2px_var(--canvas)]";
    const overlap = size === "lg" ? "-space-x-3" : "-space-x-2";
    return (_jsxs("span", { className: `flex items-center ${overlap} ${className}`, role: "group", "aria-label": people.map((p) => p.name).join(", "), children: [shown.map((p) => (_jsx(Avatar, { name: p.name, src: p.src, kind: p.kind, doodle: p.doodle, tone: p.tone, size: size, ring: ring, className: "relative" }, p.name))), rest > 0 && (_jsxs("span", { "aria-hidden": "true", className: `relative flex shrink-0 items-center justify-center rounded-avatar bg-inset font-medium text-ink-2 tabular-nums ${ringClass} ${AVATAR_SIZES[size]}`, children: ["+", rest] }))] }));
}
export function Popover({ x, top, bottom, width, id, role = "tooltip", className = "w-72", onClose, onMouseEnter, onMouseLeave, children, }) {
    useEffect(() => {
        if (!onClose)
            return;
        const onKey = (event) => {
            if (event.key === "Escape")
                onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);
    if (typeof document === "undefined")
        return null;
    return createPortal(_jsx("div", { id: id, role: role, "data-popover-layer": "", onMouseEnter: onMouseEnter, onMouseLeave: onMouseLeave, className: `fixed z-50 overflow-hidden rounded-md bg-surface shadow-overlay ${className}`, style: {
            left: x,
            top,
            bottom,
            width,
            animation: "pop-in 160ms var(--ease-out-quint) both",
            transformOrigin: top === undefined ? "bottom left" : "top left",
        }, children: children }), document.body);
}
export function SendButton({ enabled = true, label = "Send", round = false, className = "", onClick, }) {
    return (_jsx("button", { type: "button", "aria-label": label, disabled: !enabled, onClick: onClick, className: `flex size-7 shrink-0 items-center justify-center ${round ? "rounded-full" : "rounded-control"}
        transition-[background-color,color,transform] duration-200 enabled:active:scale-[0.96] ${className}`, style: {
            background: enabled ? "var(--ink)" : "var(--inset)",
            color: enabled ? "var(--surface)" : "var(--ink-3)",
            boxShadow: "var(--shadow-btn)",
        }, children: _jsx(Icon, { name: "arrow-up", strokeWidth: 2.5 }) }));
}
export function GlideMenu({ className = "", highlightClassName = "inset-x-0 rounded-control bg-hover", rowSelector = "[data-menu-row]", children, }) {
    const ref = useRef(null);
    const [box, setBox] = useState(null);
    const [engaged, setEngaged] = useState(false);
    return (_jsxs("div", { ref: ref, className: `relative ${className}`, onMouseLeave: () => setEngaged(false), onMouseOver: (event) => {
            const row = event.target.closest(rowSelector);
            if (row && ref.current?.contains(row)) {
                setBox({ top: row.offsetTop, height: row.offsetHeight });
                setEngaged(true);
            }
        }, children: [_jsx("span", { "aria-hidden": true, className: `pointer-events-none absolute ${highlightClassName}`, style: {
                    top: box?.top ?? 0,
                    height: box?.height ?? 0,
                    opacity: box && engaged ? 1 : 0,
                    transition: "top 220ms var(--ease-out-quint), height 220ms var(--ease-out-quint), opacity 150ms ease",
                } }), children] }));
}
export function Disclosure({ open, duration = 300, live = false, className = "", innerClassName = "min-h-0 overflow-hidden", children, }) {
    return (_jsx("div", { className: `grid transition-[grid-template-rows,opacity] ${className}`, style: {
            gridTemplateRows: open ? "1fr" : "0fr",
            opacity: open ? 1 : 0,
            transitionDuration: `${duration}ms`,
            transitionTimingFunction: "var(--ease-out-quint)",
        }, children: _jsx("div", { className: innerClassName, "aria-live": live ? "polite" : undefined, ...inertWhen(!open), children: children }) }));
}
