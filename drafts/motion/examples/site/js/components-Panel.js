"use client";
import { jsx as _jsx, jsxs as _jsxs } from "./react-jsx.js";
import { Card } from "./components-primitives.js";
export default function Panel({ title, caption, actions, children, padding = "md", className = "", bodyClassName = "", }) {
    const hasHeader = title || caption || actions;
    return (_jsxs(Card, { className: `flex h-full min-w-0 flex-col ${padding === "lg" ? "p-5" : "p-4"} ${className}`, children: [hasHeader && (_jsxs("div", { className: "flex shrink-0 items-start justify-between gap-3", children: [_jsxs("div", { className: "min-w-0", children: [title && _jsx("h3", { className: "truncate text-body font-medium text-ink", children: title }), caption && _jsx("p", { className: "mt-0.5 text-body text-ink-2", children: caption })] }), actions && _jsx("div", { className: "flex shrink-0 items-center gap-2", children: actions })] })), _jsx("div", { className: `flex min-h-0 flex-1 flex-col ${hasHeader ? "mt-3" : ""} ${bodyClassName}`, children: children })] }));
}
