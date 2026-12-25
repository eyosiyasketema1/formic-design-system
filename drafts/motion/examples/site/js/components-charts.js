"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "./react-jsx.js";
import { useEffect, useId, useState } from "./react.js";
import { createPortal } from "./react-dom.js";
import { TOOLTIP_CHIP, TOOLTIP_CHIP_STYLE } from "./components-primitives.js";
import { useReducedMotion, useWidth } from "./components-hooks.js";
import { FORMIC_CONFIG } from "./components-config.js";
const SERIES_BG = {
    1: "bg-chart-1", 2: "bg-chart-2", 3: "bg-chart-3", 4: "bg-chart-4", 5: "bg-chart-5",
};
const SERIES_STROKE = {
    1: "stroke-chart-1", 2: "stroke-chart-2", 3: "stroke-chart-3", 4: "stroke-chart-4", 5: "stroke-chart-5",
};
const SERIES_TEXT = {
    1: "text-chart-1", 2: "text-chart-2", 3: "text-chart-3", 4: "text-chart-4", 5: "text-chart-5",
};
const toneOf = (color, index) => color ?? ((index % 5) + 1);
const HIT = 24;
const dense = (px) => `calc(${px}px * var(--density, 1))`;
export function compact(n) {
    if (!Number.isFinite(n))
        return "—";
    const abs = Math.abs(n);
    if (abs >= 1_000_000)
        return `${trim(n / 1_000_000)}M`;
    if (abs >= 1_000)
        return `${trim(n / 1_000)}K`;
    return `${trim(n)}`;
}
const trim = (n) => String(Math.round(n * 10) / 10);
function niceMax(v) {
    if (!Number.isFinite(v) || v <= 0)
        return 1;
    const mag = 10 ** Math.floor(Math.log10(v));
    return Math.ceil(v / (mag / 2)) * (mag / 2);
}
function niceTicks(min, max, target = 4) {
    const span = max - min || 1;
    const raw = span / target;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= raw) ?? mag * 10;
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step / 1000; v += step)
        out.push(Math.round(v * 1000) / 1000);
    return out;
}
function useTip() {
    const [tip, setTip] = useState(null);
    return {
        tip,
        show: (x, y, node) => setTip({ x, y, node }),
        hide: () => setTip(null),
    };
}
function anchorOf(event) {
    const r = event.currentTarget.getBoundingClientRect();
    return [r.left + r.width / 2, r.top];
}
function ChartTip({ tip }) {
    if (!tip || typeof document === "undefined")
        return null;
    return createPortal(_jsx("div", { "aria-hidden": "true", className: `pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full ${TOOLTIP_CHIP}`, style: { left: tip.x, top: tip.y - 8, ...TOOLTIP_CHIP_STYLE }, children: tip.node }), document.body);
}
function useEntrance(animate) {
    const reduced = useReducedMotion();
    const drawing = animate && !reduced;
    const [settled, setSettled] = useState(!drawing);
    useEffect(() => {
        if (!drawing) {
            setSettled(true);
            return;
        }
        const t = setTimeout(() => setSettled(true), 30);
        return () => clearTimeout(t);
    }, [drawing]);
    return { settled, drawing };
}
export function ChartLegend({ series }) {
    return (_jsx("div", { className: "flex flex-wrap items-center gap-x-3.5 gap-y-1.5", children: series.map((s, i) => (_jsxs("span", { className: "flex items-center gap-1.5 text-caption text-ink-2", children: [s.style === "dashed"
                    ? _jsx("span", { "aria-hidden": true, className: "w-3.5 shrink-0 border-t border-dashed border-ink-3" })
                    : _jsx("span", { className: `size-2 shrink-0 rounded-full ${SERIES_BG[toneOf(s.color, i)]}` }), s.name] }, `${s.name}-${i}`))) }));
}
const DEFAULT_BAR_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
const DEFAULT_BAR_SERIES = [
    { name: "Invoices", values: [38, 52, 32, 12, 35, 28, 33, 25] },
];
export function BarChart({ labels = DEFAULT_BAR_LABELS, series = DEFAULT_BAR_SERIES, variant = "grouped", highlight, height = 168, fill = false, showValues = true, valuePosition = "top", axis = false, thin = false, horizontal = false, format = compact, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { tip, show, hide } = useTip();
    const { settled, drawing } = useEntrance(animate);
    const stacked = variant === "stacked";
    const columnPeak = labels.map((_, i) => stacked
        ? series.reduce((n, s) => n + (s.values[i] ?? 0), 0)
        : Math.max(0, ...series.map((s) => s.values[i] ?? 0)));
    const max = niceMax(Math.max(0, ...columnPeak));
    const minV = stacked ? 0 : Math.min(0, ...series.flatMap((s) => s.values));
    const span = max - minV || 1;
    const zeroPct = (max / span) * 100;
    const labelValues = showValues && !axis && (stacked || series.length === 1);
    const tickValues = niceTicks(minV, max);
    const grid = tickValues.map((v) => (max - v) / span);
    const columnMin = stacked ? HIT : series.length * HIT;
    const onEnter = (event, node) => {
        const [x, y] = anchorOf(event);
        show(x, y, node);
    };
    if (horizontal) {
        return (_jsxs("div", { className: `flex w-full flex-col ${fill ? "h-full min-h-0 justify-between" : ""} ${className}`, onMouseLeave: hide, children: [_jsx("div", { className: `flex flex-col gap-2.5 ${fill ? "flex-1 justify-around" : ""}`, children: labels.map((label, i) => (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "w-24 shrink-0 truncate text-right text-body text-ink-2 sm:w-28", title: label, children: label }), _jsxs("div", { className: `relative min-w-0 flex-1 ${stacked ? "flex h-6 overflow-hidden rounded-sm" : "flex flex-col gap-0.5"}`, children: [axis && tickValues.map((v) => (_jsx("span", { "aria-hidden": true, className: "pointer-events-none absolute inset-y-0 border-l border-dashed border-chart-track", style: { left: `${(v / max) * 100}%` } }, v))), series.map((s, si) => {
                                        const value = s.values[i] ?? 0;
                                        const tone = toneOf(s.color, si);
                                        const text = `${s.name} · ${format(value)}`;
                                        return (_jsx("button", { type: "button", "aria-label": `${s.name}, ${label}: ${value.toLocaleString()}`, onMouseEnter: (e) => onEnter(e, text), onFocus: (e) => onEnter(e, text), onBlur: hide, className: `origin-left transition-opacity duration-150 hover:opacity-80 ${SERIES_BG[tone]} ${stacked ? "h-full" : "h-4 rounded-sm"}`, style: { width: `${(value / max) * 100}%`, transform: settled ? "scaleX(1)" : "scaleX(0)", transition: drawing ? `transform 900ms var(--ease-out-quint) ${i * 60}ms` : undefined } }, `${s.name}-${si}`));
                                    })] })] }, `${label}-${i}`))) }), axis && (_jsxs("div", { "aria-hidden": true, className: "mt-2 flex items-center gap-3", children: [_jsx("span", { className: "w-24 shrink-0 sm:w-28" }), _jsx("div", { className: "relative h-5 min-w-0 flex-1", children: tickValues.map((v) => (_jsx("span", { className: `absolute top-0 text-caption text-ink-3 tabular-nums ${v === 0 ? "" : v === max ? "-translate-x-full" : "-translate-x-1/2"}`, style: { left: `${(v / max) * 100}%` }, children: format(v) }, v))) })] })), series.length > 1 && _jsx("div", { className: "mt-3 flex justify-center", children: _jsx(ChartLegend, { series: series }) }), _jsx(ChartTip, { tip: tip })] }));
    }
    return (_jsxs("div", { className: `flex w-full flex-col ${fill ? "h-full min-h-0" : ""} ${className}`, children: [series.length > 1 && _jsx("div", { className: "mb-3 shrink-0", children: _jsx(ChartLegend, { series: series }) }), _jsxs("div", { className: `overflow-x-auto ${fill ? "relative min-h-0 flex-1" : ""}`, style: fill ? { minHeight: dense(height) } : undefined, onMouseLeave: hide, children: [_jsxs("div", { className: `grid grid-cols-[auto_1fr] grid-rows-[minmax(0,1fr)_auto] ${fill ? "absolute inset-0" : ""}`, style: fill ? undefined : { height: dense(height + 24) }, children: [axis ? (_jsx("div", { "aria-hidden": true, className: "relative w-12 pr-2 text-right text-caption text-ink-3 tabular-nums", children: tickValues.map((v, i) => _jsx("span", { className: "absolute right-2 leading-none", style: { top: `${grid[i] * 100}%`, transform: `translateY(-${grid[i] * 100}%)` }, children: format(v) }, v)) })) : _jsx("span", {}), _jsxs("div", { className: "relative flex min-h-0 items-end gap-1.5", children: [minV < 0 && _jsx("span", { "aria-hidden": true, className: "pointer-events-none absolute inset-x-0 border-t border-line-strong", style: { top: `${zeroPct}%` } }), axis && grid.map((t, i) => (_jsx("span", { "aria-hidden": true, className: "pointer-events-none absolute inset-x-0 border-t border-dashed border-chart-track", style: { top: `${t * 100}%` } }, tickValues[i]))), labels.map((label, i) => (_jsxs("div", { className: "relative flex h-full min-w-0 flex-1 flex-col justify-end gap-1", style: { minWidth: columnMin }, children: [labelValues && valuePosition === "top" && (_jsx("span", { className: "text-center text-caption font-medium text-ink tabular-nums", children: compact(columnPeak[i]) })), labelValues && valuePosition === "bar" && (_jsx("span", { "aria-hidden": true, className: "h-5" })), _jsxs("div", { className: `relative flex h-full gap-0.5 ${stacked ? "flex-col-reverse items-center justify-start" : "items-end justify-center"}`, children: [labelValues && valuePosition === "bar" && (_jsx("span", { className: "pointer-events-none absolute inset-x-0 text-center text-caption leading-none font-medium text-ink tabular-nums", style: { bottom: `calc(${(columnPeak[i] / max) * 100}% + 4px)`, opacity: settled ? 1 : 0, transition: drawing ? `opacity 400ms var(--ease-out-quint) ${600 + i * 60}ms` : undefined }, children: compact(columnPeak[i]) })), series.map((s, si) => {
                                                        const value = s.values[i] ?? 0;
                                                        const tone = toneOf(s.color, si);
                                                        const dimmed = highlight !== undefined && highlight !== i;
                                                        const text = `${s.name} · ${format(value)}`;
                                                        return (_jsx("button", { type: "button", "aria-label": `${s.name}, ${label}: ${value.toLocaleString()}`, onMouseEnter: (e) => onEnter(e, text), onFocus: (e) => onEnter(e, text), onBlur: hide, className: `w-full transition-opacity duration-150 hover:opacity-80 ${value < 0 ? "origin-top" : "origin-bottom"} ${thin ? "max-w-3 rounded-[2px]" : "rounded-sm"} ${value < 0 ? "bg-ink-3" : SERIES_BG[tone]} ${dimmed ? "opacity-25" : ""}`, style: {
                                                                height: `${(Math.abs(value) / span) * 100}%`,
                                                                marginBottom: minV < 0 ? `${((Math.min(value, 0) - minV) / span) * 100}%` : undefined,
                                                                transform: settled ? "scaleY(1)" : "scaleY(0)",
                                                                transition: drawing ? `transform 900ms var(--ease-out-quint) ${i * 60}ms` : undefined,
                                                            } }, `${s.name}-${si}`));
                                                    })] })] }, `${label}-${i}`)))] }), _jsx("span", {}), _jsx("div", { className: "flex gap-1.5 pt-1", children: labels.map((label, i) => (_jsx("span", { className: "min-w-0 flex-1 truncate text-center text-caption text-ink-3", style: { minWidth: columnMin }, children: label }, `${label}-${i}`))) })] }), _jsx(ChartTip, { tip: tip })] })] }));
}
const DEFAULT_LINE_SERIES = [
    { name: "Profit", values: [18, 26, 21, 34, 29, 41, 38, 52] },
];
export function LineChart({ labels = DEFAULT_BAR_LABELS, series = DEFAULT_LINE_SERIES, area = true, points = true, height = 150, fill = false, animate = FORMIC_CONFIG.motion, legend = true, curve = "linear", backdrop = false, guides = false, axis = false, floor = true, format = compact, endMarker = false, tooltip = "point", className = "", }) {
    const gradientId = useId();
    const [cross, setCross] = useState(null);
    const shared = tooltip === "shared";
    const { tip, show, hide } = useTip();
    const { settled, drawing } = useEntrance(animate);
    const W = 100, H = 40;
    const all = series.flatMap((s) => s.values);
    const max = niceMax(Math.max(0, ...all));
    const min = floor ? Math.min(0, ...all) : Math.min(...all);
    const span = max - min || 1;
    const yOf = (v) => H - ((v - min) / span) * H;
    const zeroY = Math.min(H, Math.max(0, yOf(0)));
    const slots = Math.max(labels.length, ...series.map((s) => s.values.length), 1);
    const step = slots > 1 ? W / (slots - 1) : W;
    const grid = [0, 0.5, 1];
    const [labelRow, rowWidth] = useWidth();
    const every = rowWidth ? Math.max(1, Math.ceil((labels.length * 34) / rowWidth)) : 1;
    const onPoint = (event, node) => {
        const [x, y] = anchorOf(event);
        show(x, y, node);
    };
    return (_jsxs("div", { className: `flex w-full flex-col ${fill ? "h-full min-h-0" : ""} ${className}`, children: [legend && series.length > 1 && _jsx("div", { className: "mb-3 shrink-0", children: _jsx(ChartLegend, { series: series }) }), _jsxs("div", { className: `grid min-h-0 grid-cols-[auto_1fr] ${fill ? "flex-1 grid-rows-[minmax(0,1fr)_auto]" : "grid-rows-[auto_auto]"}`, children: [axis ? (_jsx("div", { "aria-hidden": true, className: "flex flex-col justify-between pr-2 text-right text-caption text-ink-3 tabular-nums", children: grid.map((t) => _jsx("span", { className: "leading-none", children: format(max - t * span) }, t)) })) : _jsx("span", {}), _jsxs("div", { className: `relative ${fill ? "min-h-0" : ""}`, style: fill ? { minHeight: dense(height) } : undefined, onMouseLeave: () => { hide(); setCross(null); }, children: [_jsxs("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", style: { ...(fill ? {} : { height: dense(height) }), ...(drawing ? { animation: "reveal-x 1400ms var(--ease-out-quint) both" } : {}) }, className: `block w-full overflow-visible ${fill ? "absolute inset-0 h-full" : ""}`, role: "img", "aria-label": series.map((s) => `${s.name}: ${s.values.map((v) => v.toLocaleString()).join(", ")}`).join(". "), children: [grid.map((t) => (_jsx("line", { x1: "0", x2: W, y1: H * t, y2: H * t, className: "stroke-chart-track", strokeWidth: "1", strokeDasharray: axis ? "3 3" : undefined, vectorEffect: "non-scaling-stroke" }, t))), guides && labels.map((l, i) => (_jsx("line", { x1: i * step, x2: i * step, y1: "0", y2: H, className: "stroke-chart-track", strokeWidth: "1", strokeDasharray: "3 3", vectorEffect: "non-scaling-stroke" }, `g-${l}-${i}`))), shared && cross !== null && (_jsx("line", { x1: cross * step, x2: cross * step, y1: "0", y2: H, className: "stroke-ink-3", strokeWidth: "1", strokeDasharray: "3 3", vectorEffect: "non-scaling-stroke" })), backdrop && series[0] && series[0].values.map((v, i) => (_jsx("rect", { x: i * step - step * 0.28, width: step * 0.56, y: yOf(v), height: Math.max(0, zeroY - yOf(v)), className: "fill-chart-track", opacity: "0.6" }, `b-${i}`))), series.map((s, si) => {
                                        const tone = toneOf(s.color, si);
                                        const plateau = step * 0.3;
                                        const pts = s.values.map((v, i) => ({ x: i * step, y: yOf(v) }));
                                        const d = curve === "step"
                                            ? s.values.map((v, i) => `${i ? "L" : "M"}${Math.max(0, i * step - plateau)} ${yOf(v)} L${Math.min(W, i * step + plateau)} ${yOf(v)}`).join(" ")
                                            : curve === "smooth" && pts.length > 1
                                                ? smoothPath(pts)
                                                : pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
                                        return (_jsxs("g", { className: s.style === "dashed" ? "text-ink-3" : SERIES_TEXT[tone], children: [area && s.style !== "dashed" && (_jsxs(_Fragment, { children: [_jsx("defs", { children: _jsxs("linearGradient", { id: `${gradientId}-${si}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "currentColor", stopOpacity: "0.22" }), _jsx("stop", { offset: "100%", stopColor: "currentColor", stopOpacity: "0" })] }) }), _jsx("path", { d: `${d} L${(s.values.length - 1) * step} ${zeroY} L0 ${zeroY} Z`, fill: `url(#${gradientId}-${si})` })] })), _jsx("path", { d: d, fill: "none", strokeWidth: s.style === "dashed" ? "1.5" : "2", strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke", strokeDasharray: s.style === "dashed" ? "5 5" : undefined, className: s.style === "dashed" ? "stroke-ink-3" : SERIES_STROKE[tone] })] }, `${s.name}-${si}`));
                                    })] }), endMarker && series.filter((s) => s.style !== "dashed" && s.values.length).map((s, si) => {
                                const i = s.values.length - 1;
                                return (_jsx("span", { "aria-hidden": true, className: `pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface ${SERIES_TEXT[toneOf(s.color, si)]} border-current`, style: { left: `${(i / Math.max(slots - 1, 1)) * 100}%`, top: `${(yOf(s.values[i]) / H) * 100}%`, opacity: settled ? 1 : 0, transition: drawing ? "opacity 400ms var(--ease-out-quint) 1300ms" : undefined }, children: _jsx("span", { className: "absolute inset-0.5 rounded-full bg-current" }) }, `end-${s.name}-${si}`));
                            }), shared && Array.from({ length: slots }, (_, i) => {
                                const node = (_jsxs("span", { className: "flex flex-col gap-1", children: [_jsx("span", { className: "font-medium text-ink", children: labels[i] ?? i + 1 }), series.map((s, si) => (_jsxs("span", { className: "flex items-center gap-1.5", children: [s.style === "dashed" ? _jsx("span", { className: "w-2.5 border-t border-dashed border-ink-3" }) : _jsx("span", { className: `size-2 rounded-full ${SERIES_BG[toneOf(s.color, si)]}` }), _jsx("span", { className: "text-ink-2", children: s.name }), _jsx("span", { className: "ml-auto pl-3 font-medium tabular-nums", children: format(s.values[i] ?? 0) })] }, `${s.name}-${si}`)))] }));
                                const enter = (e) => { setCross(i); const r = e.currentTarget.getBoundingClientRect(); show(r.left + r.width / 2, r.top, node); };
                                const leave = () => { setCross(null); hide(); };
                                return (_jsx("button", { type: "button", "aria-label": `${labels[i] ?? i + 1}: ${series.map((s) => `${s.name} ${format(s.values[i] ?? 0)}`).join(", ")}`, onMouseEnter: enter, onFocus: enter, onMouseLeave: leave, onBlur: leave, className: "absolute inset-y-0 -translate-x-1/2 rounded-sm", style: { left: `${(i / Math.max(slots - 1, 1)) * 100}%`, width: `max(${HIT}px, ${100 / Math.max(slots, 1)}%)` } }, `slot-${i}`));
                            }), points && series.map((s, si) => {
                                const tone = toneOf(s.color, si);
                                if (s.style === "dashed")
                                    return null;
                                return s.values.map((v, i) => shared ? (_jsx("span", { "aria-hidden": true, className: `pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface transition-transform duration-150 ${SERIES_BG[tone]} ${points === "hover" && cross !== i ? "scale-0" : ""}`, style: { left: `${(i / Math.max(slots - 1, 1)) * 100}%`, top: `${(yOf(v) / H) * 100}%`, opacity: settled ? 1 : 0, transition: drawing ? `opacity 400ms var(--ease-out-quint) ${900 + i * 40}ms` : undefined } }, `${s.name}-${si}-${i}`)) : (_jsx("button", { type: "button", "aria-label": `${s.name}, ${labels[i] ?? i + 1}: ${v.toLocaleString()}`, onMouseEnter: (e) => onPoint(e, `${s.name} · ${format(v)}`), onFocus: (e) => onPoint(e, `${s.name} · ${format(v)}`), onBlur: hide, className: "group absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full", style: {
                                        opacity: settled ? 1 : 0,
                                        transition: drawing ? `opacity 400ms var(--ease-out-quint) ${900 + i * 40}ms` : undefined,
                                        width: HIT, height: HIT,
                                        left: `${(i / Math.max(slots - 1, 1)) * 100}%`,
                                        top: `${(yOf(v) / H) * 100}%`,
                                    }, children: _jsx("span", { className: `size-2.5 rounded-full border-2 border-surface transition-transform duration-150 ${SERIES_BG[tone]} ${points === "hover" ? "scale-0 group-hover:scale-100 group-focus-visible:scale-100" : ""}` }) }, `${s.name}-${si}-${i}`)));
                            }), _jsx(ChartTip, { tip: tip })] }), _jsx("span", {}), _jsx("div", { ref: labelRow, className: "mt-2 flex min-w-0 shrink-0 justify-between", children: labels.map((l, i) => (_jsx("span", { className: "min-w-0 truncate text-caption text-ink-3", children: i % every === 0 ? l : "" }, `${l}-${i}`))) })] })] }));
}
export function DonutChart({ value = 500, max = 720, label = "Visitors", color = 4, size = 116, segments, legend = true, center, format = compact, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { settled, drawing } = useEntrance(animate);
    const [active, setActive] = useState(null);
    const r = 42, C = 2 * Math.PI * r;
    if (segments && segments.length) {
        const total = segments.reduce((n, s) => n + s.value, 0) || 1;
        const gap = segments.length > 1 ? 1.2 : 0;
        let start = 0;
        const arcs = segments.map((seg, i) => {
            const len = (seg.value / total) * C;
            const arc = { seg, i, start, len: Math.max(0, len - gap), tone: toneOf(seg.color, i) };
            start += len;
            return arc;
        });
        const lead = arcs[active ?? 0];
        const sweep = settled ? 1 : 0;
        const list = legend === "list";
        const rowFor = ({ seg, i, tone }) => (_jsx("li", { className: list ? "w-full" : undefined, children: _jsxs("button", { type: "button", "aria-label": `${seg.name}: ${format(seg.value)}, ${Math.round((seg.value / total) * 100)}%`, onMouseEnter: () => setActive(i), onFocus: () => setActive(i), onBlur: () => setActive(null), className: `flex items-center gap-1.5 rounded-sm px-1 transition-colors duration-150 ${list ? "h-7 w-full gap-2.5 text-body" : "h-6 text-caption"} ${active === i ? "text-ink" : "text-ink-2"}`, children: [_jsx("span", { className: `size-2 shrink-0 rounded-full ${SERIES_BG[tone]}` }), _jsx("span", { className: list ? "min-w-0 flex-1 truncate text-left" : undefined, children: seg.name }), list && _jsx("span", { className: "min-w-10 shrink-0 text-right font-medium whitespace-nowrap text-ink tabular-nums", children: format(seg.value) }), _jsxs("span", { className: `text-ink-3 tabular-nums ${list ? "w-9 shrink-0 text-right text-caption" : ""}`, children: [Math.round((seg.value / total) * 100), "%"] })] }) }, `${seg.name}-${i}`));
        return (_jsxs("div", { className: `flex w-full ${list ? "flex-wrap items-center justify-center gap-6" : "flex-col items-center gap-4"} ${className}`, children: [_jsxs("div", { className: "relative shrink-0", style: { width: dense(size), height: dense(size), maxWidth: "100%" }, role: "img", "aria-label": `${label}: ${segments.map((s) => `${s.name} ${format(s.value)}, ${Math.round((s.value / total) * 100)}%`).join("; ")}`, onMouseLeave: () => setActive(null), children: [_jsx("svg", { viewBox: "0 0 100 100", className: "size-full -rotate-90", children: arcs.map(({ seg, i, start: at, len, tone }) => (_jsx("circle", { cx: "50", cy: "50", r: r, fill: "none", strokeWidth: "11", className: `transition-opacity duration-150 ${SERIES_STROKE[tone]} ${active !== null && active !== i ? "opacity-40" : ""}`, strokeDasharray: `${len * sweep} ${C}`, strokeDashoffset: -at * sweep, style: { transition: `stroke-dasharray ${drawing ? 1100 : 520}ms var(--ease-out-quint), stroke-dashoffset ${drawing ? 1100 : 520}ms var(--ease-out-quint), opacity 150ms` }, onMouseEnter: () => setActive(i) }, `${seg.name}-${i}`))) }), center !== undefined && active === null ? (_jsx("span", { className: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center", children: center })) : (_jsxs("span", { className: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-4 text-center", children: [_jsx("span", { className: "text-title font-semibold text-ink tabular-nums", children: format(lead.seg.value) }), _jsx("span", { className: "max-w-full truncate text-caption text-ink-2", children: lead.seg.name }), lead.seg.detail && _jsx("span", { className: "max-w-full truncate text-caption text-ink-3", children: lead.seg.detail })] }))] }), legend && (_jsx("ul", { className: list ? "flex min-w-44 flex-1 flex-col gap-0.5" : "flex w-full flex-wrap justify-center gap-x-3.5 gap-y-1.5", children: arcs.map(rowFor) }))] }));
    }
    const pct = Math.max(0, Math.min(1, max === 0 ? 0 : value / max));
    const shown = settled ? pct : 0;
    return (_jsxs("div", { className: `relative shrink-0 ${className}`, style: { width: dense(size), height: dense(size), maxWidth: "100%" }, role: "img", "aria-label": `${label}: ${value.toLocaleString()} of ${max.toLocaleString()}, ${Math.round(pct * 100)}%`, children: [_jsxs("svg", { viewBox: "0 0 100 100", className: "size-full -rotate-90", children: [_jsx("circle", { cx: "50", cy: "50", r: r, fill: "none", strokeWidth: size < 80 ? 7 : 11, className: "stroke-chart-track" }), _jsx("circle", { cx: "50", cy: "50", r: r, fill: "none", strokeWidth: size < 80 ? 7 : 11, strokeLinecap: "round", className: SERIES_STROKE[color], strokeDasharray: `${shown * C} ${C}`, style: { transition: `stroke-dasharray ${drawing ? 1100 : 520}ms var(--ease-out-quint)` } })] }), size < 80 ? (_jsx("span", { className: "absolute inset-0 flex items-center justify-center text-caption font-semibold text-ink tabular-nums", children: format(value) })) : (_jsxs("span", { className: "absolute inset-0 flex flex-col items-center justify-center gap-0.5", children: [_jsx("span", { className: "text-title font-semibold text-ink tabular-nums", children: drawing ? _jsx(CountUp, { value: value, format: compact, duration: 1100 }) : compact(value) }), _jsx("span", { className: "text-caption text-ink-3", children: label })] }))] }));
}
const DEFAULT_RADAR_AXES = ["Brand", "Web", "Product", "Motion", "Print"];
const DEFAULT_RADAR_SERIES = [{ name: "Share of work", values: [34, 27, 21, 11, 7] }];
export function RadarChart({ axes = DEFAULT_RADAR_AXES, series = DEFAULT_RADAR_SERIES, max, rings = 4, size = 300, format = (n) => String(n), detail, legend = true, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { tip, show, hide } = useTip();
    const { settled, drawing } = useEntrance(animate);
    const n = Math.max(3, axes.length);
    const ceiling = max ?? niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
    const R = 32, CX = 50, CY = 50;
    const labelR = 37;
    const angle = (i) => -Math.PI / 2 + (i / n) * Math.PI * 2;
    const at = (i, k) => ({ x: CX + Math.cos(angle(i)) * R * k, y: CY + Math.sin(angle(i)) * R * k });
    const ring = (k) => Array.from({ length: n }, (_, i) => { const p = at(i, k); return `${p.x},${p.y}`; }).join(" ");
    const onVertex = (event, node) => {
        const [x, y] = anchorOf(event);
        show(x, y, node);
    };
    return (_jsxs("div", { className: `flex w-full flex-col items-center gap-3 ${className}`, children: [_jsxs("div", { className: "relative aspect-square w-full", style: { maxWidth: size }, onMouseLeave: hide, children: [_jsxs("svg", { viewBox: "0 0 100 100", className: "block size-full overflow-visible", role: "img", "aria-label": series.map((s) => `${s.name}: ${axes.map((a, i) => `${a} ${format(s.values[i] ?? 0)}`).join(", ")}`).join(". "), children: [Array.from({ length: rings }, (_, i) => (_jsx("polygon", { points: ring((i + 1) / rings), fill: "none", className: "stroke-chart-track", strokeWidth: "1", vectorEffect: "non-scaling-stroke" }, i))), axes.map((a, i) => {
                                const p = at(i, 1);
                                return _jsx("line", { x1: CX, y1: CY, x2: p.x, y2: p.y, className: "stroke-chart-track", strokeWidth: "1", vectorEffect: "non-scaling-stroke" }, `${a}-${i}`);
                            }), series.map((s, si) => {
                                const tone = toneOf(s.color, si);
                                const pts = axes.map((_, i) => { const p = at(i, Math.max(0, Math.min(1, (s.values[i] ?? 0) / ceiling))); return `${p.x},${p.y}`; }).join(" ");
                                return (_jsxs("g", { className: SERIES_TEXT[tone], style: { transform: settled ? "scale(1)" : "scale(0)", transformOrigin: "50% 50%", transformBox: "view-box", transition: drawing ? `transform 1100ms var(--ease-out-quint) ${si * 120}ms` : undefined }, children: [_jsx("polygon", { points: pts, fill: "currentColor", fillOpacity: "0.24" }), _jsx("polygon", { points: pts, fill: "none", className: SERIES_STROKE[tone], strokeWidth: "2", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" })] }, `${s.name}-${si}`));
                            })] }), axes.map((a, i) => {
                        const c = Math.cos(angle(i)), sn = Math.sin(angle(i));
                        const x = CX + c * labelR, y = CY + sn * labelR;
                        const tx = c > 0.2 ? "0" : c < -0.2 ? "-100%" : "-50%";
                        const ty = sn > 0.2 ? "0" : sn < -0.2 ? "-100%" : "-50%";
                        return (_jsx("span", { "aria-hidden": true, className: "absolute max-w-[30%] truncate text-caption text-ink-3", style: { left: `${x}%`, top: `${y}%`, transform: `translate(${tx}, ${ty})` }, children: a }, `${a}-${i}`));
                    }), series.map((s, si) => {
                        const tone = toneOf(s.color, si);
                        return axes.map((a, i) => {
                            const v = s.values[i] ?? 0;
                            const p = at(i, Math.max(0, Math.min(1, v / ceiling)));
                            const node = detail
                                ? _jsxs("span", { className: "flex flex-col gap-0.5", children: [_jsxs("span", { children: [s.name, " \u00B7 ", format(v)] }), _jsx("span", { className: "text-ink-3", children: detail(v, i, s) })] })
                                : `${s.name} · ${format(v)}`;
                            return (_jsx("button", { type: "button", "aria-label": `${s.name}, ${a}: ${format(v)}`, onMouseEnter: (e) => onVertex(e, node), onFocus: (e) => onVertex(e, node), onBlur: hide, className: "group absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full", style: { width: HIT, height: HIT, left: `${p.x}%`, top: `${p.y}%`, opacity: settled ? 1 : 0, transition: drawing ? `opacity 400ms var(--ease-out-quint) ${900 + i * 40}ms` : undefined }, children: _jsx("span", { className: `size-2.5 rounded-full border-2 border-surface transition-transform duration-150 group-hover:scale-125 group-focus-visible:scale-125 ${SERIES_BG[tone]}` }) }, `${s.name}-${si}-${i}`));
                        });
                    }), _jsx(ChartTip, { tip: tip })] }), legend && series.length > 1 && _jsx(ChartLegend, { series: series })] }));
}
const DEFAULT_POINTS = [
    { name: "Referrals", x: 184_000, y: 31, size: 22 }, { name: "Website", x: 96_000, y: 48, size: 34 },
    { name: "Repeat clients", x: 212_000, y: 19, size: 15 }, { name: "Events", x: 58_000, y: 62, size: 9 }, { name: "Directories", x: 41_000, y: 74, size: 6 },
];
export function ScatterChart({ points = DEFAULT_POINTS, xLabel = "Average project value", yLabel = "Days to sign", sizeLabel = "Projects", formatX = (n) => `ETB ${compact(n)}`, formatY = (n) => `${n}d`, height = 220, legend = true, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { tip, show, hide } = useTip();
    const { settled, drawing } = useEntrance(animate);
    const [cross, setCross] = useState(null);
    const maxX = niceMax(Math.max(0, ...points.map((p) => p.x)));
    const maxY = niceMax(Math.max(0, ...points.map((p) => p.y)));
    const maxS = Math.max(1, ...points.map((p) => p.size ?? 1));
    const xTicks = niceTicks(0, maxX), yTicks = niceTicks(0, maxY);
    const px = (p) => (p.x / maxX) * 100;
    const py = (p) => 100 - (p.y / maxY) * 100;
    const r = (p) => 6 + Math.sqrt((p.size ?? 1) / maxS) * 10;
    return (_jsxs("div", { className: `flex w-full flex-col gap-3 ${className}`, children: [_jsxs("div", { className: "grid grid-cols-[auto_1fr] grid-rows-[auto_auto]", children: [_jsx("div", { "aria-hidden": true, className: "relative w-14 pr-2 text-right text-caption text-ink-3 tabular-nums", children: yTicks.map((v) => _jsx("span", { className: "absolute right-2 leading-none", style: { top: `${100 - (v / maxY) * 100}%`, transform: `translateY(-${100 - (v / maxY) * 100}%)` }, children: formatY(v) }, v)) }), _jsxs("div", { className: "relative", style: { height: dense(height) }, onMouseLeave: () => { hide(); setCross(null); }, children: [_jsxs("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", className: "absolute inset-0 size-full overflow-visible", role: "img", "aria-label": `${yLabel} against ${xLabel}. ${points.map((p) => `${p.name}: ${formatX(p.x)}, ${formatY(p.y)}${p.size !== undefined ? `, ${sizeLabel} ${p.size}` : ""}`).join(". ")}`, children: [yTicks.map((v) => _jsx("line", { x1: "0", x2: "100", y1: 100 - (v / maxY) * 100, y2: 100 - (v / maxY) * 100, className: "stroke-chart-track", strokeWidth: "1", strokeDasharray: "3 3", vectorEffect: "non-scaling-stroke" }, `h${v}`)), xTicks.map((v) => _jsx("line", { x1: (v / maxX) * 100, x2: (v / maxX) * 100, y1: "0", y2: "100", className: "stroke-chart-track", strokeWidth: "1", strokeDasharray: "3 3", vectorEffect: "non-scaling-stroke" }, `v${v}`)), cross !== null && points[cross] && (_jsxs(_Fragment, { children: [_jsx("line", { x1: px(points[cross]), x2: px(points[cross]), y1: "0", y2: "100", className: "stroke-ink-3", strokeWidth: "1", strokeDasharray: "3 3", vectorEffect: "non-scaling-stroke" }), _jsx("line", { x1: "0", x2: "100", y1: py(points[cross]), y2: py(points[cross]), className: "stroke-ink-3", strokeWidth: "1", strokeDasharray: "3 3", vectorEffect: "non-scaling-stroke" })] }))] }), points.map((p, i) => {
                                const tone = toneOf(p.color, i);
                                const node = (_jsxs("span", { className: "flex flex-col gap-0.5", children: [_jsx("span", { className: "font-medium text-ink", children: p.name }), _jsxs("span", { className: "text-ink-2", children: [xLabel, ": ", _jsx("span", { className: "text-ink tabular-nums", children: formatX(p.x) })] }), _jsxs("span", { className: "text-ink-2", children: [yLabel, ": ", _jsx("span", { className: "text-ink tabular-nums", children: formatY(p.y) })] }), p.size !== undefined && _jsxs("span", { className: "text-ink-2", children: [sizeLabel, ": ", _jsx("span", { className: "text-ink tabular-nums", children: p.size })] })] }));
                                const enter = (e) => { setCross(i); const [x, y] = anchorOf(e); show(x, y, node); };
                                return (_jsx("button", { type: "button", "aria-label": `${p.name}: ${xLabel} ${formatX(p.x)}, ${yLabel} ${formatY(p.y)}${p.size !== undefined ? `, ${sizeLabel} ${p.size}` : ""}`, onMouseEnter: enter, onFocus: enter, onBlur: () => { setCross(null); hide(); }, className: "group absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full", style: { left: `${px(p)}%`, top: `${py(p)}%`, width: Math.max(HIT, r(p) * 2), height: Math.max(HIT, r(p) * 2) }, children: _jsx("span", { className: `rounded-full transition-transform duration-150 group-hover:scale-110 ${SERIES_BG[tone]} ${cross !== null && cross !== i ? "opacity-50" : ""}`, style: { width: r(p) * 2, height: r(p) * 2, transform: settled ? "scale(1)" : "scale(0)", transition: drawing ? `transform 700ms var(--ease-out-quint) ${i * 80}ms` : undefined } }) }, `${p.name}-${i}`));
                            }), _jsx(ChartTip, { tip: tip })] }), _jsx("span", {}), _jsx("div", { "aria-hidden": true, className: "relative mt-2 h-5", children: xTicks.map((v) => (_jsx("span", { className: `absolute top-0 text-caption text-ink-3 tabular-nums ${v === 0 ? "" : v === maxX ? "-translate-x-full" : "-translate-x-1/2"}`, style: { left: `${(v / maxX) * 100}%` }, children: formatX(v) }, v))) })] }), legend && _jsx(ChartLegend, { series: points.map((p, i) => ({ name: p.name, color: toneOf(p.color, i), values: [] })) })] }));
}
const DAY_MS = 86_400_000;
const isoDay = (d) => d.toISOString().slice(0, 10);
export function seedActivity(days = 364, end = new Date("2026-09-06T00:00:00Z")) {
    const out = [];
    for (let i = days - 1; i >= 0; i -= 1) {
        const d = new Date(end.getTime() - i * DAY_MS);
        const dow = d.getUTCDay();
        const h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        const season = 1 + 0.6 * Math.sin(((d.getUTCMonth() + 1) / 12) * Math.PI * 2);
        const base = dow === 0 || dow === 6 ? 0.25 : 1;
        out.push({ date: isoDay(d), value: h < 0.18 ? 0 : Math.round(h * 8 * base * season) });
    }
    return out;
}
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LEVEL_CLASS = ["bg-chart-track", "bg-accent opacity-30", "bg-accent opacity-55", "bg-accent opacity-80", "bg-accent"];
export function ActivityCalendar({ data, weeks = 52, end, label = "Deliveries", format = (n) => `${n} ${n === 1 ? "delivery" : "deliveries"}`, weekStart = 1, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { tip, show, hide } = useTip();
    const { settled, drawing } = useEntrance(animate);
    const [active, setActive] = useState(null);
    const days = data ?? seedActivity(weeks * 7);
    const byDate = new Map(days.map((d) => [d.date, d.value]));
    const last = new Date(`${end ?? days[days.length - 1]?.date ?? isoDay(new Date())}T00:00:00Z`);
    const tailPad = ((7 + last.getUTCDay() - weekStart) % 7);
    const total = weeks * 7;
    const first = new Date(last.getTime() - (total - 1 - (6 - tailPad)) * DAY_MS);
    const cells = Array.from({ length: total }, (_, i) => {
        const d = new Date(first.getTime() + i * DAY_MS);
        const future = d.getTime() > last.getTime();
        const key = isoDay(d);
        return { key, date: d, value: future ? -1 : (byDate.get(key) ?? 0) };
    });
    const peak = Math.max(1, ...cells.map((c) => c.value));
    const levelOf = (v) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / peak) * 4)));
    const sum = cells.reduce((n, c) => n + Math.max(0, c.value), 0);
    const months = cells.map((c, i) => (i % 7 === 0 && (i === 0 || c.date.getUTCMonth() !== cells[i - 7].date.getUTCMonth()) ? { col: i / 7, name: MONTHS_SHORT[c.date.getUTCMonth()] } : null)).filter((m) => !!m && m.col < weeks - 2);
    const dayNames = weekStart === 1 ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const nice = (d) => `${dayNames[(7 + d.getUTCDay() - weekStart) % 7]}, ${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`;
    const CELL = 11, GAP = 3;
    const tipFor = (i, el) => {
        const c = cells[i];
        if (c.value < 0) {
            hide();
            return;
        }
        const r = el.getBoundingClientRect();
        show(r.left + r.width / 2, r.top, _jsxs("span", { className: "flex flex-col gap-0.5", children: [_jsx("span", { className: "font-medium text-ink", children: format(c.value) }), _jsx("span", { className: "text-ink-3", children: nice(c.date) })] }));
    };
    const onKey = (e) => {
        const step = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 };
        if (!(e.key in step))
            return;
        e.preventDefault();
        let next = (active ?? total - 1 - (6 - tailPad)) + step[e.key];
        next = Math.max(0, Math.min(total - 1, next));
        if (cells[next].value < 0)
            next = total - 1 - (6 - tailPad);
        setActive(next);
        const el = e.currentTarget.querySelector(`[data-i="${next}"]`);
        if (el)
            tipFor(next, el);
    };
    return (_jsxs("div", { className: `flex w-full flex-col gap-3 ${className}`, children: [_jsxs("div", { className: "overflow-x-auto", onMouseLeave: () => { hide(); setActive(null); }, children: [_jsxs("div", { role: "img", tabIndex: 0, "aria-label": `${label} by day, ${cells.filter((c) => c.value >= 0).length} days: ${format(sum)} in total. Use the arrow keys to read a day.`, onKeyDown: onKey, onBlur: () => { hide(); setActive(null); }, className: "grid w-full rounded-sm", style: { gridTemplateColumns: `auto repeat(${weeks}, minmax(0, 1fr))`, gap: GAP, minWidth: weeks * (CELL - 2), maxWidth: weeks * (CELL + 3 + GAP) + 44 }, children: [_jsx("span", {}), Array.from({ length: weeks }, (_, col) => {
                                const m = months.find((x) => x.col === col);
                                return _jsx("span", { "aria-hidden": true, className: "relative h-5 text-caption text-ink-3", children: m && _jsx("span", { className: "absolute left-0 whitespace-nowrap", children: m.name }) }, col);
                            }), Array.from({ length: 7 }, (_, row) => (_jsx("span", { "aria-hidden": true, className: "self-center pr-1.5 text-right text-caption leading-none text-ink-3", style: { gridColumn: 1, gridRow: row + 2 }, children: row % 2 === 0 ? dayNames[row] : "" }, `d${row}`))), cells.map((c, i) => {
                                const col = Math.floor(i / 7), row = i % 7;
                                const lvl = levelOf(c.value);
                                return (_jsx("span", { "data-i": i, "aria-hidden": true, onMouseEnter: (e) => { setActive(i); tipFor(i, e.currentTarget); }, className: `aspect-square w-full rounded-[2px] transition-opacity duration-150 ${c.value < 0 ? "" : LEVEL_CLASS[lvl]} ${active === i ? "ring-1 ring-ink" : ""}`, style: { gridColumn: col + 2, gridRow: row + 2, opacity: settled ? undefined : 0, transition: drawing ? `opacity 400ms var(--ease-out-quint) ${col * 12}ms` : undefined } }, c.key));
                            })] }), _jsx(ChartTip, { tip: tip })] }), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-caption text-ink-3", children: [_jsxs("span", { children: [format(sum), " in the last ", weeks === 52 ? "year" : `${weeks} weeks`] }), _jsxs("span", { "aria-hidden": true, className: "flex items-center gap-1", children: ["Less", LEVEL_CLASS.map((cls, i) => _jsx("span", { className: `size-2.5 rounded-[2px] ${cls}` }, i)), "More"] })] })] }));
}
const DEFAULT_SHARES = [
    { name: "Design", value: 38 }, { name: "Client calls", value: 22 }, { name: "Reviews", value: 21 }, { name: "Admin", value: 19 },
];
export function ShareBar({ parts = DEFAULT_SHARES, labels = true, format = (share) => `${Math.round(share)}%`, height = 40, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { tip, show, hide } = useTip();
    const { settled, drawing } = useEntrance(animate);
    const total = parts.reduce((n, p) => n + p.value, 0) || 1;
    const shares = parts.map((p) => (p.value / total) * 100);
    return (_jsxs("div", { className: `flex w-full flex-col gap-2 ${className}`, onMouseLeave: hide, children: [labels && (_jsx("div", { "aria-hidden": true, className: "flex", children: parts.map((p, i) => (_jsxs("span", { className: "flex min-w-0 flex-col gap-1 pr-2", style: { width: `${shares[i]}%` }, children: [_jsxs("span", { className: "truncate text-caption text-ink-3", children: [_jsx("span", { className: "font-medium text-ink-2", children: format(shares[i]) }), " ", p.name] }), _jsx("span", { className: "h-1.5 w-px bg-ink-3" })] }, `${p.name}-${i}`))) })), _jsx("div", { role: "group", "aria-label": parts.map((p, i) => `${p.name} ${format(shares[i])}`).join(", "), className: "flex w-full gap-0.5 overflow-hidden rounded-control", style: { height: dense(height) }, children: parts.map((p, i) => {
                    const tone = toneOf(p.color, i);
                    const text = `${p.name} · ${format(shares[i])}`;
                    return (_jsx("button", { type: "button", "aria-label": `${p.name}: ${format(shares[i])}`, onMouseEnter: (e) => { const [x, y] = anchorOf(e); show(x, y, text); }, onFocus: (e) => { const [x, y] = anchorOf(e); show(x, y, text); }, onBlur: hide, className: `min-w-0 transition-opacity duration-150 hover:opacity-85 ${SERIES_BG[tone]}`, style: { width: `${shares[i]}%`, minWidth: HIT, transform: settled ? "scaleX(1)" : "scaleX(0)", transformOrigin: "left", transition: drawing ? `transform 900ms var(--ease-out-quint) ${i * 80}ms` : undefined } }, `${p.name}-${i}`));
                }) }), _jsx(ChartTip, { tip: tip })] }));
}
function smoothPath(pts) {
    if (pts.length < 2)
        return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6}, ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6}, ${p2.x} ${p2.y}`;
    }
    return d;
}
export function Sparkline({ values = [4, 7, 5, 9, 8, 12, 10, 15], color = 1, area = true, smooth = false, animate = FORMIC_CONFIG.motion, className = "", }) {
    const gradientId = useId();
    const reduced = useReducedMotion();
    const W = 100, H = 28, PAD = 2;
    if (values.length < 2)
        return null;
    const max = Math.max(...values), min = Math.min(...values);
    const span = max - min || 1;
    const step = W / (values.length - 1);
    const pts = values.map((v, i) => ({ x: i * step, y: PAD + (H - PAD * 2) - ((v - min) / span) * (H - PAD * 2) }));
    const d = smooth ? smoothPath(pts) : pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
    const drawing = animate && !reduced;
    return (_jsxs("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true", className: `h-8 w-full overflow-visible ${SERIES_TEXT[color]} ${className}`, style: drawing ? { animation: "reveal-x 1700ms var(--ease-out-quint) both" } : undefined, children: [area && (_jsxs(_Fragment, { children: [_jsx("defs", { children: _jsxs("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "currentColor", stopOpacity: "0.24" }), _jsx("stop", { offset: "100%", stopColor: "currentColor", stopOpacity: "0" })] }) }), _jsx("path", { d: `${d} L${W} ${H} L0 ${H} Z`, fill: `url(#${gradientId})` })] })), _jsx("path", { d: d, fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" })] }));
}
export function MiniBars({ values = [12, 18, 9, 22, 16, 25, 14], split, names = ["Value", "Second"], labels, track = true, color = 1, height = 64, legend = false, format = (v) => v.toLocaleString(), animate = FORMIC_CONFIG.motion, className = "", }) {
    const { settled, drawing } = useEntrance(animate);
    const { tip, show, hide } = useTip();
    const max = niceMax(Math.max(1, ...values.map((v, i) => v + (split?.[i] ?? 0))));
    const second = (color % 5 + 1);
    const bar = (i, v, top) => {
        const at = labels?.[i] ? `${labels[i]} · ` : "";
        return split ? `${at}${names[0]} ${format(v)}, ${names[1]} ${format(top)}` : `${at}${format(v)}`;
    };
    const tipNode = (i, v, top) => split ? (_jsxs("span", { className: "flex flex-col gap-0.5", children: [labels?.[i] && _jsx("span", { className: "opacity-70", children: labels[i] }), _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: `size-1.5 rounded-full ${SERIES_BG[second]}` }), names[1], " \u00B7 ", format(top)] }), _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: `size-1.5 rounded-full ${SERIES_BG[color]}` }), names[0], " \u00B7 ", format(v)] })] })) : bar(i, v, top);
    return (_jsxs("div", { className: `flex w-full flex-col gap-2 ${className}`, children: [_jsxs("div", { role: "img", "aria-label": values.map((v, i) => bar(i, v, split?.[i] ?? 0)).join("; "), className: "relative flex w-full items-end justify-between gap-1.5", style: { height: dense(height) }, onMouseLeave: hide, children: [values.map((v, i) => {
                        const top = split?.[i] ?? 0;
                        return (_jsx("button", { type: "button", "aria-label": bar(i, v, top), onMouseEnter: (e) => show(...anchorOf(e), tipNode(i, v, top)), onFocus: (e) => show(...anchorOf(e), tipNode(i, v, top)), onBlur: hide, className: `relative flex h-full w-full max-w-4 min-w-1.5 flex-col justify-end overflow-hidden rounded-full transition-opacity duration-150 hover:opacity-80 ${track ? "bg-chart-track" : ""}`, children: split ? (_jsxs(_Fragment, { children: [_jsx("span", { className: `w-full rounded-t-full ${SERIES_BG[second]}`, style: { height: `${(top / max) * 100}%`, transform: settled ? "scaleY(1)" : "scaleY(0)", transformOrigin: "bottom", transition: drawing ? `transform 700ms var(--ease-out-quint) ${i * 40}ms` : undefined } }), _jsx("span", { className: `w-full rounded-b-full ${SERIES_BG[color]}`, style: { height: `${(v / max) * 100}%`, transform: settled ? "scaleY(1)" : "scaleY(0)", transformOrigin: "bottom", transition: drawing ? `transform 700ms var(--ease-out-quint) ${i * 40}ms` : undefined } })] })) : (_jsx("span", { className: `w-full rounded-full ${SERIES_BG[color]}`, style: { height: `${(v / max) * 100}%`, transform: settled ? "scaleY(1)" : "scaleY(0)", transformOrigin: "bottom", transition: drawing ? `transform 700ms var(--ease-out-quint) ${i * 40}ms` : undefined } })) }, i));
                    }), _jsx(ChartTip, { tip: tip })] }), legend && split && (_jsxs("div", { className: "flex flex-wrap gap-x-3 gap-y-1", children: [_jsxs("span", { className: "flex items-center gap-1.5 text-caption text-ink-3", children: [_jsx("span", { className: `size-1.5 rounded-full ${SERIES_BG[color]}` }), names[0]] }), _jsxs("span", { className: "flex items-center gap-1.5 text-caption text-ink-3", children: [_jsx("span", { className: `size-1.5 rounded-full ${SERIES_BG[second]}` }), names[1]] })] }))] }));
}
export function CountUp({ value, duration = 1400, format = (n) => n.toLocaleString(), }) {
    const reduced = useReducedMotion();
    const [shown, setShown] = useState(reduced ? value : 0);
    useEffect(() => {
        if (reduced || duration <= 0) {
            setShown(value);
            return;
        }
        const from = shown, t0 = performance.now();
        let raf = 0;
        const tick = (t) => {
            const p = Math.min(1, (t - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setShown(Math.round(from + (value - from) * eased));
            if (p < 1)
                raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [value, reduced, duration]);
    return _jsx("span", { className: "tabular-nums", children: format(reduced ? value : shown) });
}
export function Gauge({ percent = 64, label = "of people become clients", ticks = 36, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { drawing } = useEntrance(animate);
    const p = Math.max(0, Math.min(100, percent));
    const n = Math.max(2, Math.round(ticks));
    const lit = Math.round((p / 100) * n);
    const START = 150, SWEEP = 240, CX = 110, CY = 96, R1 = 74, R2 = 92;
    return (_jsxs("div", { className: `relative mx-auto w-full max-w-55 ${className}`, role: "img", "aria-label": `${Math.round(p)} percent ${label}`, children: [_jsx("svg", { viewBox: "0 0 220 150", className: "block w-full", "aria-hidden": "true", children: Array.from({ length: n }, (_, i) => {
                    const a = ((START + (i / (n - 1)) * SWEEP) * Math.PI) / 180;
                    const on = i < lit;
                    return (_jsx("line", { x1: CX + R1 * Math.cos(a), y1: CY + R1 * Math.sin(a), x2: CX + R2 * Math.cos(a), y2: CY + R2 * Math.sin(a), strokeWidth: "4", strokeLinecap: "round", className: on ? "stroke-accent" : "stroke-chart-track", style: on && drawing ? { animation: `fade-in 300ms var(--ease-out-quint) ${i * 34}ms both` } : undefined }, i));
                }) }), _jsxs("div", { className: "absolute inset-x-0 top-[38%] text-center", children: [_jsxs("p", { className: "text-display-lg font-semibold text-ink", children: [drawing ? _jsx(CountUp, { value: Math.round(p) }) : Math.round(p), "%"] }), _jsx("p", { className: "mx-auto mt-1 max-w-28 text-caption leading-snug text-pretty text-ink-3", children: label })] })] }));
}
const DEFAULT_BARS = [
    { label: "Brand Identity", value: 48 }, { label: "Website", value: 31 },
    { label: "Company Profile", value: 24 }, { label: "Graphic Design", value: 17 },
];
export function BarList({ items = DEFAULT_BARS, max, format = (n) => n.toLocaleString(), stagger = 90, fill = false, rank = false, axis = false, animate = FORMIC_CONFIG.motion, className = "", }) {
    const { settled: on, drawing } = useEntrance(animate);
    const ceiling = max ?? Math.max(1, ...items.map((i) => i.value));
    const ticks = [0, 0.25, 0.5, 0.75, 1];
    return (_jsxs("div", { className: `flex w-full flex-col gap-2.5 ${fill ? "h-full justify-between" : ""} ${className}`, children: [items.map((item, i) => {
                const pct = Math.max(2, (item.value / ceiling) * 100);
                const leader = i === 0;
                return (_jsxs("div", { className: "flex items-center gap-3", children: [rank && _jsx("span", { className: "w-4 shrink-0 text-right text-caption text-ink-3 tabular-nums", children: i + 1 }), _jsx("span", { className: `w-28 shrink-0 truncate text-body sm:w-36 ${leader ? "font-medium text-ink" : "text-ink-2"}`, title: item.label, children: item.label }), _jsxs("div", { className: `relative h-2.5 min-w-0 flex-1 rounded-sm ${axis ? "" : "overflow-hidden bg-chart-track"}`, children: [axis && ticks.map((t) => (_jsx("span", { "aria-hidden": true, className: "absolute -inset-y-1 border-l border-dashed border-chart-track", style: { left: `${t * 100}%` } }, t))), _jsx("div", { className: `absolute inset-y-0 left-0 origin-left rounded-sm ${leader ? "bg-accent" : "bg-ink-3"}`, style: {
                                        width: `${pct}%`,
                                        transform: on ? "scaleX(1)" : "scaleX(0)",
                                        transition: drawing ? `transform 1400ms var(--ease-out-quint) ${i * stagger}ms` : undefined,
                                    } })] }), _jsx("span", { className: "w-14 shrink-0 text-right text-body font-semibold text-ink tabular-nums", children: format(item.value) })] }, `${item.label}-${i}`));
            }), axis && (_jsxs("div", { "aria-hidden": true, className: "flex items-center gap-3", children: [rank && _jsx("span", { className: "w-4 shrink-0" }), _jsx("span", { className: "w-28 shrink-0 sm:w-36" }), _jsx("div", { className: "relative h-5 min-w-0 flex-1", children: ticks.map((t) => (_jsx("span", { className: `absolute top-0 text-caption text-ink-3 tabular-nums ${t === 0 ? "" : t === 1 ? "-translate-x-full" : "-translate-x-1/2"}`, style: { left: `${t * 100}%` }, children: format(ceiling * t) }, t))) }), _jsx("span", { className: "w-14 shrink-0" })] }))] }));
}
