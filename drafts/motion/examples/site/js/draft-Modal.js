"use client";
import { jsx as _jsx, jsxs as _jsxs } from "./react-jsx.js";
import { useId, useRef } from "./react.js";
import { createPortal } from "./react-dom.js";
import { useModalLayer } from "./components-hooks.js";
import { Icon, IconButton, inertWhen } from "./components-primitives.js";
import { usePresence } from "./draft-motion.js";
const MODAL_WIDTHS = {
    sm: "max-w-80",
    md: "max-w-105",
    lg: "max-w-130",
    xl: "max-w-170",
};
export default function Modal({ open, onClose, title, size = "md", dismissible = true, footer, children, }) {
    const titleId = useId();
    const dialogRef = useRef(null);
    useModalLayer(dialogRef, open, { onClose, closeOnEscape: dismissible });
    const { mounted, closing } = usePresence(open);
    if (!mounted || typeof document === "undefined")
        return null;
    return createPortal(_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", ...inertWhen(closing), style: { background: "var(--scrim)", animation: `${closing ? "motion-fade-out" : "fade-in"} var(--duration-fast) ease-out both` }, onMouseDown: (event) => {
            if (dismissible && event.target === event.currentTarget)
                onClose();
        }, children: _jsxs("div", { ref: dialogRef, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, tabIndex: -1, className: `flex max-h-full w-full flex-col overflow-hidden rounded-card bg-surface shadow-overlay outline-none ${MODAL_WIDTHS[size]}`, style: { animation: closing ? "motion-pop-out var(--duration-fast) ease-out both" : "pop-in var(--duration-quick) var(--ease-out-quint) both" }, children: [_jsxs("div", { className: "flex items-center justify-between gap-3 border-b border-line py-3 pr-3 pl-4", children: [_jsx("h2", { id: titleId, className: "min-w-0 truncate text-title font-semibold text-ink", children: title }), dismissible && (_jsx(IconButton, { label: "Close dialog", onClick: onClose, className: "text-ink-3 hover:bg-hover hover:text-ink", children: _jsx(Icon, { name: "close", size: 14, strokeWidth: 2.2 }) }))] }), _jsx("div", { className: "min-h-0 flex-1 overflow-y-auto px-4 py-3.5 text-body leading-relaxed text-ink-2", children: children }), footer && (_jsx("div", { className: "flex items-center justify-end gap-2 border-t border-line px-4 py-3", children: footer }))] }) }), document.body);
}
