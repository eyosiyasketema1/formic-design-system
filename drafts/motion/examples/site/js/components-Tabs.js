"use client";
import { jsx as _jsx, jsxs as _jsxs } from "./react-jsx.js";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "./react.js";
import { Icon } from "./components-primitives.js";
const PILL = {
    list: "inline-flex max-w-full items-center gap-1",
    tab: "corner-smooth h-8 rounded-control px-3",
    indicator: "corner-smooth top-0 bottom-0 rounded-control bg-hover-2",
};
const LIST = {
    underline: "flex w-full items-center gap-1 border-b border-line",
    segmented: PILL.list,
    subtle: PILL.list,
};
const TAB = {
    underline: "h-9 px-2.5",
    segmented: PILL.tab,
    subtle: PILL.tab,
};
const INDICATOR = {
    underline: "bottom-0 h-0.5 rounded-full bg-ink",
    segmented: PILL.indicator,
    subtle: PILL.indicator,
};
const DEFAULT_TABS = [
    {
        key: "overview",
        label: "Overview",
        content: "Northwind Bank leads the quarter: ETB 724,000 open, the largest proposal on the board.",
    },
    {
        key: "invoices",
        label: "Invoices",
        content: "Two batches churned Friday night; the second finishes setting by Saturday open.",
    },
    {
        key: "team",
        label: "Team",
        content: "Two designers on the brand phase; the web team joins when the identity is signed off.",
    },
];
export default function Tabs({ tabs = DEFAULT_TABS, value, defaultValue, onChange, variant = "underline", className = "", } = {}) {
    const id = useId();
    const [internal, setInternal] = useState(defaultValue ?? tabs[0]?.key);
    const activeKey = value !== undefined ? value : internal;
    const active = tabs.find((tab) => tab.key === activeKey);
    const listRef = useRef(null);
    const [bar, setBar] = useState(null);
    const tabId = (key) => `${id}-tab-${key}`;
    const panelId = (key) => `${id}-panel-${key}`;
    const select = (key, focus = false) => {
        if (value === undefined)
            setInternal(key);
        onChange?.(key);
        if (focus)
            document.getElementById(tabId(key))?.focus();
    };
    const measure = () => {
        const el = activeKey === undefined ? null : document.getElementById(tabId(activeKey));
        if (el)
            setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    useLayoutEffect(measure, [activeKey, tabs]);
    useEffect(() => {
        const list = listRef.current;
        if (!list)
            return;
        const observer = new ResizeObserver(measure);
        observer.observe(list);
        return () => observer.disconnect();
    }, [activeKey]);
    const onKeyDown = (event) => {
        const index = tabs.findIndex((tab) => tab.key === activeKey);
        if (index < 0)
            return;
        let next = index;
        if (event.key === "ArrowRight")
            next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft")
            next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home")
            next = 0;
        else if (event.key === "End")
            next = tabs.length - 1;
        else
            return;
        event.preventDefault();
        select(tabs[next].key, true);
    };
    return (_jsxs("div", { className: `w-full ${className}`, children: [_jsxs("div", { ref: listRef, role: "tablist", onKeyDown: onKeyDown, className: `relative overflow-x-auto [scrollbar-width:none] ${LIST[variant]}`, children: [bar && (_jsx("span", { "aria-hidden": true, className: `absolute ${INDICATOR[variant]}`, style: {
                            left: bar.left,
                            width: bar.width,
                            transition: "left 250ms var(--ease-out-quint), width 250ms var(--ease-out-quint)",
                        } })), tabs.map((tab) => {
                        const isActive = tab.key === activeKey;
                        return (_jsxs("button", { id: tabId(tab.key), type: "button", role: "tab", "aria-selected": isActive, "aria-controls": tab.content !== undefined ? panelId(tab.key) : undefined, tabIndex: isActive ? 0 : -1, onClick: () => select(tab.key), className: `relative flex shrink-0 items-center gap-1.5 text-body font-medium whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2! ${TAB[variant]} ${isActive ? "text-ink" : "text-ink-3 hover:text-ink-2"}`, children: [tab.icon && _jsx(Icon, { name: tab.icon, size: 14, strokeWidth: 2 }), tab.label] }, tab.key));
                    })] }), active?.content !== undefined && (_jsx("div", { role: "tabpanel", id: panelId(active.key), "aria-labelledby": tabId(active.key), tabIndex: 0, className: "pt-3 text-body leading-relaxed text-ink-2", style: { animation: "fade-in 200ms ease-out both" }, children: active.content }, active.key))] }));
}
