"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "./react-jsx.js";
import { useEffect, useRef, useState } from "./react.js";
import { createRoot } from "./react-dom.js";
import Button from "./components-Button.js";
import { BarChart, LineChart } from "./components-charts.js";
import TodayDrawer from "./components-Drawer.js";
import Markdown from "./components-Markdown.js";
import TodayModal from "./components-Modal.js";
import Panel from "./components-Panel.js";
import { Badge, Chip, Icon, Switch } from "./components-primitives.js";
import { MetricRow, StatCard } from "./components-StatCard.js";
import Tabs from "./components-Tabs.js";
import DraftDrawer from "./draft-Drawer.js";
import DraftModal from "./draft-Modal.js";
import { useMorph } from "./draft-motion.js";
import { RULES } from "./draft-examples-rules.js";
const step = (i) => ({ "--i": i });
const depth = (d) => ({ "--depth": d });
function SwapButton({ mode, idle, done, icon }) {
    const [on, setOn] = useState(false);
    useEffect(() => {
        if (!on)
            return;
        const t = setTimeout(() => setOn(false), 1600);
        return () => clearTimeout(t);
    }, [on]);
    return (_jsx(Button, { variant: "secondary", className: "w-32", onClick: () => setOn(true), children: _jsx("span", { "aria-live": "polite", children: _jsxs("span", { className: `inline-flex items-center gap-2 ${mode === "draft" ? "motion-swap" : ""}`, children: [_jsx(Icon, { name: on ? "check" : icon, size: 16 }), on ? done : idle] }, String(on)) }) }));
}
function Ui({ mode }) {
    const [open, setOpen] = useState(false);
    const Modal = mode === "draft" ? DraftModal : TodayModal;
    return (_jsxs("div", { className: "grid gap-6 md:grid-cols-2", children: [_jsx(Panel, { title: "A dialog that also leaves", caption: "Open it, then close it. Today it vanishes.", children: _jsx("div", { children: _jsx(Button, { onClick: () => setOpen(true), children: "Send proposal" }) }) }), _jsx(Panel, { title: "A small morph", caption: "The button changes state in place.", children: _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(SwapButton, { mode: mode, idle: "Save", done: "Saved", icon: "download" }), _jsx(SwapButton, { mode: mode, idle: "Copy link", done: "Copied", icon: "link" })] }) }), _jsx(Modal, { open: open, onClose: () => setOpen(false), title: "Send to Selam Coffee?", footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: () => setOpen(false), children: "Cancel" }), _jsx(Button, { variant: "accent", onClick: () => setOpen(false), children: "Send" })] }), children: "The proposal covers the brand and the new site, ETB 240,000 over eight weeks." })] }));
}
const METRICS = [
    { key: "invoiced", label: "Invoiced", display: "ETB 724K", delta: "12.4%", trend: [38, 42, 40, 51, 49, 58, 63, 72], rows: [["Northwind Bank", "ETB 310K"], ["Selam Coffee", "ETB 240K"], ["Abay Logistics", "ETB 174K"]] },
    { key: "proposals", label: "Open proposals", display: "14", delta: "3", trend: [8, 9, 9, 11, 10, 12, 13, 14], rows: [["Waiting on the client", "8"], ["In review", "4"], ["Draft", "2"]] },
    { key: "hours", label: "Hours booked", display: "312", delta: "4.1%", down: true, trend: [330, 341, 336, 328, 331, 322, 318, 312], rows: [["Brand", "126"], ["Web", "118"], ["Research", "68"]] },
    { key: "visits", label: "Site visits", display: "48.2K", delta: "8.0%", trend: [31, 33, 36, 35, 39, 42, 45, 48], rows: [["selamcoffee.com", "21.6K"], ["northwindbank.et", "17.9K"], ["Studio site", "8.7K"]] },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
const BY_MONTH = [38, 42, 40, 51, 49, 58, 63, 72];
const WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4"];
const weeksOf = (i) => [0.18, 0.31, 0.22, 0.29].map((share, w) => Math.round(BY_MONTH[i] * (share + ((i + w) % 3) * 0.01)));
function Metrics({ mode, below }) {
    const arrived = useRef(false);
    const [openKey, setOpenKey] = useState(null);
    const detail = useRef(null);
    const cards = useRef(new Map());
    const morph = useMorph();
    const metric = METRICS.find((m) => m.key === openKey);
    const go = async (from, to, key) => {
        if (mode === "draft")
            await morph({ from, to, update: () => setOpenKey(key), follow: below.current });
        else
            setOpenKey(key);
    };
    const open = async (key) => {
        arrived.current = true;
        await go(cards.current.get(key) ?? null, () => detail.current, key);
        requestAnimationFrame(() => detail.current?.querySelector("button")?.focus({ preventScroll: true }));
    };
    const close = async () => {
        const key = openKey;
        if (!key)
            return;
        await go(detail.current, () => cards.current.get(key) ?? null, null);
        requestAnimationFrame(() => cards.current.get(key)?.focus({ preventScroll: true }));
    };
    return (_jsx("div", { className: "grid", children: metric ? (_jsx("div", { ref: detail, onKeyDown: (e) => { if (e.key === "Escape")
                void close(); }, children: _jsx(Panel, { padding: "lg", title: metric.label, caption: `${metric.display} so far this year`, actions: _jsx(Button, { size: "sm", variant: "secondary", icon: "minimize", onClick: () => void close(), children: "Close" }), children: _jsxs("div", { className: "grid gap-6 md:grid-cols-2", children: [_jsx(LineChart, { labels: MONTHS, series: [{ name: metric.label, values: metric.trend }], height: 170, animate: false, floor: false }), _jsx("div", { className: "flex flex-col justify-center", children: metric.rows.map(([label, display]) => _jsx(MetricRow, { label: label, value: display }, label)) })] }) }) })) : (_jsx("div", { className: "grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4", children: METRICS.map((m, i) => (_jsx("button", { type: "button", ref: (el) => { if (el)
                    cards.current.set(m.key, el);
                else
                    cards.current.delete(m.key); }, "aria-label": `Open ${m.label}`, onClick: () => void open(m.key), style: step(i), className: `block h-full min-w-0 rounded-card text-left transition-transform duration-150 active:scale-[0.98] ${mode === "draft" && !arrived.current ? "motion-enter" : ""}`, children: _jsx(StatCard, { className: "h-full", label: m.label, display: m.display, delta: m.delta, deltaTone: m.down ? "down" : "up", trend: m.trend, trendAnimate: false }) }, m.key))) })) }));
}
function ZoomChart({ mode, className, style }) {
    const [month, setMonth] = useState(null);
    const seen = useRef(false);
    const plot = useRef(null);
    const last = useRef({ index: 0, x: 0.5 });
    const morph = useMorph();
    useEffect(() => { seen.current = true; }, []);
    const go = async (next, x) => {
        const update = () => setMonth(next);
        if (mode === "draft")
            await morph({ from: plot.current, to: () => plot.current, update, kind: next === null ? "zoom-out" : "zoom-in", originX: x });
        else
            update();
    };
    const zoomIn = async (target) => {
        const bar = target.closest("button");
        const box = plot.current?.getBoundingClientRect();
        if (!bar || !box || month !== null)
            return;
        const index = MONTHS.findIndex((m) => bar.getAttribute("aria-label")?.includes(`, ${m}:`));
        if (index < 0)
            return;
        const r = bar.getBoundingClientRect();
        last.current = { index, x: (r.left + r.width / 2 - box.left) / box.width };
        await go(index, last.current.x);
        requestAnimationFrame(() => document.getElementById("zoom-back")?.focus({ preventScroll: true }));
    };
    const zoomOut = async () => {
        if (month === null)
            return;
        await go(null, last.current.x);
        requestAnimationFrame(() => plot.current?.querySelectorAll("button")[last.current.index]?.focus({ preventScroll: true }));
    };
    return (_jsx("div", { className: className, style: style, onKeyDown: (e) => { if (e.key === "Escape")
            void zoomOut(); }, children: _jsx(Panel, { title: month === null ? "Invoiced by month" : `${MONTHS[month]}, by week`, caption: month === null ? "ETB thousands. Press a month to zoom in." : "ETB thousands", actions: month === null ? undefined : _jsx(Button, { id: "zoom-back", size: "sm", variant: "secondary", icon: "arrow-left", onClick: () => void zoomOut(), children: "All months" }), children: _jsx("div", { ref: plot, onClick: (e) => void zoomIn(e.target), className: "rounded-card", children: month === null
                    ? _jsx(BarChart, { labels: MONTHS, series: [{ name: "Invoiced", values: BY_MONTH }], height: 200, animate: !seen.current })
                    : _jsx(BarChart, { labels: WEEKS, series: [{ name: "Invoiced", values: weeksOf(month) }], height: 200, animate: false }) }) }) }));
}
function Dashboard({ mode }) {
    const [visit, setVisit] = useState(0);
    const [drawer, setDrawer] = useState(false);
    const below = useRef(null);
    const Drawer = mode === "draft" ? DraftDrawer : TodayDrawer;
    const enter = mode === "draft" ? "motion-enter" : "";
    return (_jsxs("div", { className: "flex flex-col gap-6", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsx("p", { className: "text-body text-ink-2", children: "Press a card to open it, or a month to zoom in." }), _jsx(Button, { size: "sm", variant: "secondary", icon: "retry", onClick: () => setVisit((v) => v + 1), children: "Replay arrival" })] }), _jsxs("div", { className: "flex flex-col gap-6", children: [_jsx(Metrics, { mode: mode, below: below }), _jsxs("div", { ref: below, className: "grid gap-6 md:grid-cols-3", children: [_jsx(ZoomChart, { mode: mode, className: `md:col-span-2 ${enter}`, style: step(4) }), _jsx("div", { className: enter, style: step(5), children: _jsx(Panel, { title: "Needs you", caption: "Two invoices are past due", children: _jsxs("div", { className: "flex flex-1 flex-col justify-between gap-4", children: [_jsxs("div", { children: [_jsx(MetricRow, { label: "Abay Logistics", value: "ETB 58K" }), _jsx(MetricRow, { label: "Selam Coffee", value: "ETB 36K" })] }), _jsx(Button, { variant: "secondary", fullWidth: true, onClick: () => setDrawer(true), children: "Review invoice" })] }) }) })] })] }, `${mode}-${visit}`), _jsx(Drawer, { open: drawer, onClose: () => setDrawer(false), title: "Abay Logistics", footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: () => setDrawer(false), children: "Later" }), _jsx(Button, { variant: "accent", onClick: () => setDrawer(false), children: "Send reminder" })] }), children: _jsxs("div", { className: "flex flex-col gap-3", children: [_jsx("div", { children: _jsx(Badge, { tone: "red", children: "12 days late" }) }), _jsx("p", { children: "Phase two of the fleet dashboard, ETB 58,000. The first reminder went out on Monday." })] }) })] }));
}
function AppShot() {
    return (_jsxs("div", { className: "flex flex-col gap-4 rounded-card bg-canvas p-4 shadow-card md:p-6", children: [_jsx("div", { className: "grid grid-cols-2 gap-3 md:grid-cols-4", children: METRICS.map((m, i) => _jsx(StatCard, { className: i > 1 ? "hidden md:flex" : "", label: m.label, display: m.display, delta: m.delta, deltaTone: m.down ? "down" : "up" }, m.key)) }), _jsx(Panel, { title: "Invoiced this year", children: _jsx(LineChart, { labels: MONTHS, series: [{ name: "Invoiced", values: BY_MONTH }], height: 190, animate: false }) })] }));
}
function Section({ effect, title, text, children }) {
    return (_jsxs("section", { className: "flex flex-col gap-10 overflow-clip py-16 md:py-28", children: [_jsxs("div", { className: "mx-auto flex max-w-2xl flex-col items-center gap-3 px-2 text-center", children: [_jsx(Chip, { tone: "inset", size: "sm", children: effect }), _jsx("h2", { className: "text-display-lg font-semibold tracking-tight text-balance text-ink", children: title }), _jsx("p", { className: "text-lead text-pretty text-ink-2", children: text })] }), children] }));
}
function Landing({ mode }) {
    const [visit, setVisit] = useState(0);
    const on = (name) => (mode === "draft" ? name : "");
    const lines = ["Every client,", "every invoice,", "one calm screen."];
    return (_jsxs("div", { className: "flex flex-col", children: [_jsxs("section", { className: "flex flex-col items-center gap-6 overflow-clip pt-10 text-center md:pt-20", children: [_jsx(Chip, { tone: "inset", size: "sm", children: "Masking, then dimension" }), _jsx("h2", { className: "text-display-lg leading-tight font-semibold tracking-tight text-ink md:text-display-xl md:leading-tight", children: lines.map((line, i) => _jsx("span", { className: mode === "draft" ? "motion-line" : "block", style: step(i), children: _jsx("span", { children: line }) }, line)) }, `${mode}-${visit}`), _jsx("p", { className: "max-w-lg text-lead text-pretty text-ink-2", children: "The studio dashboard for small teams that do the work and send the bill." }), _jsx(Button, { variant: "secondary", icon: "retry", onClick: () => setVisit((v) => v + 1), children: "Replay headline" }), _jsx("div", { className: "w-full pt-6 pb-16 text-left", children: _jsx("div", { className: on("motion-tilt"), children: _jsx(AppShot, {}) }) })] }), _jsx(Section, { effect: "Parallax", title: "Small signals, in their place", text: "The layers drift at different speeds as you scroll. The words stay still.", children: _jsxs("div", { className: "relative mx-auto h-90 w-full max-w-3xl", children: [_jsx("div", { "aria-hidden": true, className: `absolute inset-x-6 inset-y-10 rounded-card bg-accent-tint ${on("motion-parallax")}`, style: depth(0.4) }), _jsx("div", { className: `absolute top-6 left-0 w-44 md:left-10 md:w-56 ${on("motion-parallax")}`, style: depth(1.6), children: _jsx("div", { className: "rounded-card bg-canvas", children: _jsx(StatCard, { label: "Paid today", display: "ETB 96K", caption: "Two clients" }) }) }), _jsx("div", { className: `absolute right-0 bottom-4 w-48 md:right-12 md:w-64 ${on("motion-parallax")}`, style: depth(2), children: _jsx("div", { className: "rounded-card bg-canvas", children: _jsx(StatCard, { label: "Reply time", display: "2h 10m", delta: "18%", trend: [9, 8, 8, 6, 7, 5, 4, 3], trendAnimate: false }) }) })] }) }), _jsx(Section, { effect: "Big zoom", title: "Then the whole picture", text: "One key picture grows to full size as it reaches the middle of the screen.", children: _jsx("div", { className: on("motion-zoom"), children: _jsx(AppShot, {}) }) })] }));
}
const PLACES = [
    { key: "ui", label: "UI interaction" },
    { key: "dashboard", label: "Dashboard" },
    { key: "landing", label: "Landing page" },
    { key: "rules", label: "The rules" },
];
function App() {
    const [place, setPlace] = useState("dashboard");
    const [mode, setMode] = useState("draft");
    const [less, setLess] = useState(false);
    useEffect(() => {
        if (less)
            document.documentElement.dataset.motion = "off";
        else
            delete document.documentElement.dataset.motion;
    }, [less]);
    return (_jsxs("div", { className: "mx-auto flex w-full max-w-6xl flex-col px-4 pt-6 pb-24 md:px-8 md:pt-10", children: [_jsx("h1", { className: "text-display font-semibold text-ink-title", children: "Formic motion draft" }), _jsx("p", { className: "mt-1 text-body text-ink-2", children: "Switch between Draft and Today to feel the difference. Sample data." }), _jsxs("div", { className: "sticky top-0 z-20 -mx-4 mt-4 flex flex-col gap-2 bg-canvas px-4 pt-2 md:-mx-8 md:px-8", children: [_jsx(Tabs, { tabs: PLACES, value: place, onChange: (key) => { setPlace(key); window.scrollTo(0, 0); } }), place !== "rules" && (_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-2", children: [_jsx("div", { children: _jsx(Tabs, { variant: "subtle", tabs: [{ key: "draft", label: "Draft" }, { key: "today", label: "Today" }], value: mode, onChange: (key) => setMode(key) }) }), _jsxs("div", { className: "flex items-center gap-2 text-body text-ink-2", children: [_jsx("span", { id: "less", children: "Less motion" }), _jsx(Switch, { on: less, onToggle: () => setLess((v) => !v), label: "Less motion" })] })] }))] }), _jsxs("main", { className: "pt-6", children: [place === "ui" && _jsx(Ui, { mode: mode }), place === "dashboard" && _jsx(Dashboard, { mode: mode }), place === "landing" && _jsx(Landing, { mode: mode }), place === "rules" && _jsx("div", { className: "max-w-3xl", children: _jsx(Markdown, { content: RULES }) })] })] }));
}
createRoot(document.getElementById("root")).render(_jsx(App, {}));
