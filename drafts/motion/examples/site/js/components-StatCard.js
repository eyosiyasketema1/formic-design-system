"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "./react-jsx.js";
import { Card, Chip, Icon, IconTile, Progress } from "./components-primitives.js";
import { DonutChart, MiniBars, Sparkline, compact } from "./components-charts.js";
import { FORMIC_CONFIG } from "./components-config.js";
const DELTA_TONES = {
    up: "bg-green-tint text-green",
    down: "bg-red-tint text-red",
    flat: "bg-inset text-ink-2",
};
const DELTA_ICONS = {
    up: "arrow-up",
    down: "arrow-up",
    flat: "minus",
};
export function Delta({ tone = "up", children }) {
    return (_jsxs("span", { className: `corner-smooth inline-flex h-6 shrink-0 items-center gap-0.5 rounded-chip px-2 text-caption font-medium tabular-nums ${DELTA_TONES[tone]}`, children: [_jsx(Icon, { name: DELTA_ICONS[tone], size: 12, strokeWidth: 2, className: tone === "down" ? "rotate-180" : "" }), children] }));
}
const KEY_TONES = { 1: "bg-chart-1", 2: "bg-chart-2", 3: "bg-chart-3", 4: "bg-chart-4", 5: "bg-chart-5" };
export function StatCard({ label = "Invoiced", value = 1_437_500, display, caption, delta, deltaTone = "up", icon, iconTone = "neutral", trend, trendTone = 1, trendSmooth = false, trendAnimate = FORMIC_CONFIG.motion, trendKind = "line", trendSplit, trendNames, layout = "label-first", align = "start", ring, chart: chartProp, period, keyTone = 1, size = "md", className = "", }) {
    const centred = align === "center";
    const copy = (_jsxs("div", { className: `min-w-0 ${centred ? "text-center" : ""}`, children: [_jsx("div", { className: "truncate text-body font-medium text-ink", children: label }), caption && _jsx("div", { className: "mt-0.5 truncate text-caption text-ink-3", children: caption })] }));
    const number = (_jsxs("div", { className: `flex flex-wrap items-center gap-2 ${centred ? "justify-center" : ""}`, children: [_jsx("span", { className: "text-display font-semibold text-ink tabular-nums", children: display ?? compact(value) }), delta && _jsx(Delta, { tone: deltaTone, children: delta })] }));
    const chart = chartProp ??
        (trend && trend.length > 1
            ? trendKind === "line"
                ? _jsx(Sparkline, { values: trend, color: trendTone, smooth: trendSmooth, animate: trendAnimate })
                : _jsx(MiniBars, { values: trend, split: trendKind === "stacked" ? trendSplit : undefined, names: trendNames, legend: trendKind === "stacked", track: trendKind === "bars", color: trendTone, animate: trendAnimate })
            : null);
    const body = layout === "value-first" ? _jsxs(_Fragment, { children: [number, copy] }) : layout === "chart-middle" ? _jsxs(_Fragment, { children: [copy, chart, number] }) : _jsxs(_Fragment, { children: [copy, number] });
    if (size === "sm") {
        return (_jsxs("div", { className: `flex w-full items-center gap-3 rounded-control bg-inset p-3 shadow-hairline ${className}`, children: [icon && _jsx(IconTile, { icon: icon, tone: iconTone }), _jsxs("span", { className: "min-w-0 flex-1", children: [_jsx("span", { className: "block truncate text-caption text-ink-3", children: label }), _jsx("span", { className: "block truncate text-lead font-semibold text-ink tabular-nums", children: display ?? compact(value) })] }), delta && _jsx(Delta, { tone: deltaTone, children: delta })] }));
    }
    if (layout === "key") {
        return (_jsxs("div", { className: `flex min-w-0 items-stretch gap-2.5 ${className}`, children: [_jsx("span", { "aria-hidden": true, className: `w-0.75 shrink-0 rounded-full ${KEY_TONES[keyTone]}` }), _jsxs("span", { className: "min-w-0", children: [_jsxs("span", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-title font-semibold text-ink tabular-nums", children: display ?? compact(value) }), delta && _jsx(Delta, { tone: deltaTone, children: delta })] }), _jsx("span", { className: "block truncate text-body text-ink-2", children: label })] })] }));
    }
    if (layout === "tile") {
        return (_jsxs(Card, { className: `flex w-full max-w-95 flex-col gap-4 p-4 ${className}`, children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [icon ? _jsx(IconTile, { icon: icon, tone: iconTone }) : _jsx("span", {}), delta && _jsx(Delta, { tone: deltaTone, children: delta })] }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-display font-semibold text-ink tabular-nums", children: display ?? compact(value) }), _jsx("div", { className: "mt-0.5 truncate text-body text-ink-2", children: label }), caption && _jsx("div", { className: "mt-0.5 truncate text-caption text-ink-3", children: caption })] }), chart, period && _jsx("div", { className: "mt-auto", children: _jsx(Chip, { tone: "inset", size: "sm", children: period }) })] }));
    }
    if (layout === "inline") {
        return (_jsxs(Card, { className: `flex w-full max-w-95 flex-col gap-3 p-4 ${className}`, children: [_jsxs("div", { className: "flex items-center gap-3", children: [icon && _jsx(IconTile, { icon: icon, tone: iconTone }), _jsx("span", { className: "text-display font-semibold text-ink tabular-nums", children: display ?? compact(value) })] }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "truncate text-body font-medium text-ink", children: label }), (delta || caption) && (_jsxs("div", { className: "mt-0.5 truncate text-caption text-ink-3", children: [delta && _jsx("span", { className: `font-medium ${deltaTone === "down" ? "text-red" : deltaTone === "flat" ? "text-ink-2" : "text-green"}`, children: delta }), delta && caption ? " " : "", caption] }))] }), chart] }));
    }
    return (_jsxs(Card, { className: `flex w-full max-w-95 flex-col gap-3 p-4 ${centred ? "items-center" : ""} ${className}`, children: [icon && _jsx(IconTile, { icon: icon, tone: iconTone }), ring ? (_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("div", { className: "flex min-w-0 flex-col gap-3", children: body }), _jsx(DonutChart, { value: ring.value, max: ring.max, label: ring.label ?? "", color: ring.color ?? 1, size: 96, animate: trendAnimate, className: "shrink-0" })] })) : body, layout !== "chart-middle" && chart] }));
}
export function MetricRow({ icon, label, detail, value, delta, deltaTone = "up", leading, progress, big = false, trend, trendKind = "bars", progressLayout = "trailing", meta, }) {
    if (progress !== undefined && progressLayout === "under") {
        return (_jsxs("div", { className: "flex w-full flex-col gap-2 border-t border-line py-3 first:border-t-0", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "min-w-0 truncate text-body font-medium text-ink", children: label }), value != null && _jsx("span", { className: "shrink-0 text-body text-ink-2 tabular-nums", children: value })] }), _jsx(Progress, { value: Math.round(progress * 100), label: `${label} progress`, tone: "ink" }), detail && _jsx("span", { className: "block truncate text-caption text-ink-3", children: detail })] }));
    }
    if (big) {
        return (_jsxs("div", { className: "flex w-full items-center gap-4 border-t border-line py-3 first:border-t-0", children: [leading, _jsxs("span", { className: "min-w-0 flex-1", children: [_jsx("span", { className: "block truncate text-caption text-ink-3", children: label }), _jsx("span", { className: "mt-0.5 block text-display font-semibold text-ink tabular-nums", children: value }), detail && _jsx("span", { className: "mt-0.5 block truncate text-caption text-ink-3", children: detail })] }), delta && trendKind === "line" && _jsx(Delta, { tone: deltaTone, children: delta }), trend && (trendKind === "line"
                    ? _jsx("span", { className: "w-36 shrink-0 sm:w-44", children: _jsx(Sparkline, { values: trend, smooth: true, className: "h-12" }) })
                    : _jsx("span", { className: "w-24 shrink-0", children: _jsx(MiniBars, { values: trend, track: false, height: 40 }) })), delta && trendKind !== "line" && _jsx(Delta, { tone: deltaTone, children: delta })] }));
    }
    return (_jsxs("div", { className: `flex w-full items-center gap-2.5 border-t border-line first:border-t-0 ${detail || leading ? "py-3" : "py-2.5"}`, children: [leading, icon && !leading && _jsx(Icon, { name: icon, size: 15, strokeWidth: 2, className: "shrink-0 text-ink-3" }), _jsxs("span", { className: "min-w-0 flex-1", children: [_jsx("span", { className: `block truncate text-body ${detail ? "font-medium text-ink" : "text-ink-2"}`, children: label }), detail && _jsx("span", { className: "block truncate text-caption text-ink-3", children: detail })] }), progress !== undefined ? (_jsxs("span", { className: "flex w-36 shrink-0 flex-col items-end gap-1.5", children: [value != null && _jsx("span", { className: "text-body font-medium text-ink tabular-nums", children: value }), _jsx(Progress, { value: Math.round(progress * 100), label: `${label} progress`, className: "h-1" })] })) : (_jsxs(_Fragment, { children: [trend && _jsx("span", { className: "w-16 shrink-0", children: _jsx(MiniBars, { values: trend, track: false, height: 24 }) }), value != null && _jsx("span", { className: "shrink-0 text-body font-medium text-ink tabular-nums", children: value }), meta && _jsx("span", { className: "w-10 shrink-0 text-right text-caption text-ink-3 tabular-nums", children: meta })] })), delta ? _jsx(Delta, { tone: deltaTone, children: delta }) : detail && progress === undefined && !leading ? _jsx("span", { className: "text-body text-ink-2", children: "\u2014" }) : null] }));
}
const DEFAULT_STRIP = [
    { icon: "receipt", label: "Billed this year", display: "ETB 4.2M" },
    { icon: "wallet", label: "Outstanding", display: "ETB 612k" },
    { icon: "arrow-up", label: "Collected today", display: "+ETB 48k", tone: "up" },
    { icon: "chart-line", label: "Margin this year", display: "+ETB 1.1M", tone: "up" },
];
const STRIP_TONES = {
    neutral: "text-ink", up: "text-green", down: "text-red", flat: "text-ink-2",
};
const STRIP_COLUMNS = {
    1: "grid-cols-1", 2: "grid-cols-1 sm:grid-cols-2", 3: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3", 4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
};
export function StatStrip({ items = DEFAULT_STRIP, className = "" }) {
    const cols = STRIP_COLUMNS[Math.min(4, Math.max(1, items.length))];
    return (_jsx(Card, { className: `grid w-full ${cols} ${className}`, children: items.map((item, i) => (_jsxs("div", { className: `flex items-center gap-3 border-line px-4 py-3 ${i > 0 ? "border-t" : ""} ${i % 2 === 1 ? "sm:border-l" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i > 0 ? "xl:border-t-0 xl:border-l" : ""}`, children: [_jsx(IconTile, { icon: item.icon, tone: item.iconTone ?? "neutral" }), _jsxs("span", { className: "min-w-0 flex-1 text-right", children: [_jsx("span", { className: `block truncate text-heading font-semibold tabular-nums ${STRIP_TONES[item.tone ?? "neutral"]}`, children: item.display ?? compact(item.value ?? 0) }), _jsx("span", { className: "block truncate text-caption text-ink-3", children: item.label })] })] }, `${item.label}-${i}`))) }));
}
