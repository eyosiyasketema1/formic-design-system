"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "./react-jsx.js";
import { useEffect, useId, useRef, useState } from "./react.js";
import { Disclosure, Icon, Popover } from "./components-primitives.js";
import { BrandIcon } from "./components-brand.js";
import { useAnchoredLayer } from "./components-hooks.js";
export const DEFAULT_SOURCES = [
    {
        id: 1,
        title: "Brand guidelines, second edition",
        url: "https://formicai.dev/preview.html#/sources",
        domain: "northwindbank.et",
        quote: "Use the wordmark on white or on Northwind blue only. On photography, use the reversed mark inside the safe area.",
        meta: "Northwind Bank · Aug 2026",
    },
    {
        id: 2,
        title: "Site analytics, July to August",
        url: "https://formicai.dev/preview.html#/sources",
        domain: "selamcoffee.com",
        quote: "Mobile is 71% of sessions; the menu page carries 38% of exits, most of them on the price table.",
        meta: "Selam Coffee · 2 Sep 2026",
    },
    {
        id: 3,
        title: "Rate card, Q3",
        url: "https://formicai.dev/preview.html#/sources",
        domain: "northwindbank.et",
        quote: "Print rates rise 12% from 1 October; web retainers hold until the December review.",
        meta: "Northwind Bank · 28 Aug 2026",
    },
];
const domainOf = (source) => {
    if (source.domain)
        return source.domain;
    try {
        return new URL(source.url).hostname.replace(/^www\./, "");
    }
    catch {
        return source.url;
    }
};
export function SourceMark({ source, className = "" }) {
    if (source.favicon)
        return _jsx("img", { src: source.favicon, alt: "", className: `size-5 shrink-0 rounded-full bg-surface ${className}` });
    if (source.brand)
        return _jsx("span", { className: `flex size-5 shrink-0 items-center justify-center rounded-full bg-inset text-ink-2 ${className}`, children: _jsx(BrandIcon, { name: source.brand, size: 12 }) });
    const initial = source.title.trim()[0]?.toUpperCase() ?? "";
    return _jsx("span", { "aria-hidden": true, className: `flex size-5 shrink-0 items-center justify-center rounded-full bg-inset text-caption leading-none font-semibold text-ink ${className}`, children: initial });
}
export function InlineCitation({ source, className = "", }) {
    const sources = Array.isArray(source) ? source : [source];
    const layerId = useId();
    const { open, position, anchorRef, openAt, close } = useAnchoredLayer(layerId);
    const leave = useRef(null);
    const show = () => { if (leave.current)
        window.clearTimeout(leave.current); if (!open)
        openAt({ estimatedHeight: 200, width: 288 }); };
    const hide = () => { if (leave.current)
        window.clearTimeout(leave.current); leave.current = window.setTimeout(close, 160); };
    useEffect(() => () => { if (leave.current)
        window.clearTimeout(leave.current); }, []);
    if (sources.length === 0)
        return null;
    const label = sources.map((s) => s.id).join(", ");
    return (_jsxs(_Fragment, { children: [_jsx("button", { ref: anchorRef, type: "button", "aria-label": `Source ${label}`, "aria-expanded": open, "aria-controls": open ? layerId : undefined, onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onClick: () => (open ? close() : show()), className: `relative -top-0.5 ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-inset px-1 align-baseline text-caption leading-none font-medium text-ink-2 transition-colors duration-150 hover:bg-hover-2 hover:text-ink ${className}`, children: label }), open && position && (_jsx(Popover, { id: layerId, role: "dialog", x: position.x, top: position.top, bottom: position.bottom, width: 288, onClose: close, onMouseEnter: show, onMouseLeave: hide, className: "p-3", children: _jsx("div", { className: "flex flex-col gap-3", children: sources.map((s) => (_jsx(SourceCard, { source: s }, s.id))) }) }))] }));
}
function SourceCard({ source }) {
    return (_jsxs("div", { className: "flex min-w-0 flex-col gap-1.5", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(SourceMark, { source: source }), _jsx("span", { className: "min-w-0 truncate text-caption text-ink-2", children: domainOf(source) }), _jsx("span", { className: "ml-auto shrink-0 text-caption tabular-nums text-ink-3", children: source.id })] }), _jsx("p", { className: "text-body font-semibold leading-snug text-ink", children: source.title }), source.quote && _jsxs("p", { className: "rounded-sm bg-inset px-2.5 py-2 text-body leading-relaxed text-ink-2", children: ["\u201C", source.quote, "\u201D"] }), _jsxs("div", { className: "flex items-center justify-between gap-2", children: [source.meta ? _jsx("span", { className: "min-w-0 truncate text-caption text-ink-3", children: source.meta }) : _jsx("span", {}), _jsxs("a", { href: source.url, target: "_blank", rel: "noreferrer", className: "animated-underline inline-flex shrink-0 items-center gap-1 text-caption font-medium text-accent", children: ["Open ", _jsx(Icon, { name: "external", size: 12, strokeWidth: 2 })] })] })] }));
}
export default function Sources({ sources = DEFAULT_SOURCES, defaultOpen = false, label, onOpenSource, className = "", }) {
    const [open, setOpen] = useState(defaultOpen);
    const listId = useId();
    if (sources.length === 0)
        return null;
    return (_jsxs("div", { className: `w-full min-w-0 ${className}`, children: [_jsxs("button", { type: "button", "aria-expanded": open, "aria-controls": listId, onClick: () => setOpen((o) => !o), className: "corner-smooth flex h-8 items-center gap-2 rounded-control px-2 text-caption font-medium text-ink-2 transition-colors duration-150 hover:bg-hover hover:text-ink", children: [_jsx("span", { className: "flex -space-x-1", children: sources.slice(0, 4).map((s) => _jsx(SourceMark, { source: s, className: "ring-2 ring-canvas" }, s.id)) }), _jsx("span", { children: label ?? `${sources.length} ${sources.length === 1 ? "source" : "sources"}` }), _jsx(Icon, { name: "chevron", size: 14, strokeWidth: 2, className: `text-ink-3 transition-transform duration-150 ${open ? "rotate-180" : ""}` })] }), _jsx(Disclosure, { open: open, live: true, children: _jsx("ol", { id: listId, className: "mt-1 flex flex-col divide-y divide-line", children: sources.map((s) => (_jsx("li", { children: _jsxs("a", { href: s.url, target: "_blank", rel: "noreferrer", onClick: () => onOpenSource?.(s), className: "group flex min-h-10 items-center gap-3 rounded-control px-2 py-2 transition-colors duration-150 hover:bg-hover", children: [_jsx("span", { className: "w-4 shrink-0 text-caption tabular-nums text-ink-3", children: s.id }), _jsx(SourceMark, { source: s }), _jsxs("span", { className: "min-w-0 flex-1", children: [_jsx("span", { className: "block truncate text-body font-medium text-ink", children: s.title }), _jsxs("span", { className: "block truncate text-caption text-ink-3", children: [domainOf(s), s.meta ? ` · ${s.meta}` : ""] })] }), _jsx(Icon, { name: "external", size: 14, strokeWidth: 2, className: "shrink-0 text-ink-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" })] }) }, s.id))) }) })] }));
}
