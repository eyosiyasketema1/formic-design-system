"use client";
import { useCallback, useEffect, useRef, useState } from "./react.js";
export function useSequence(steps) {
    const [stage, setStage] = useState(0);
    useEffect(() => {
        if (stage >= steps.length - 1)
            return;
        const t = setTimeout(() => setStage((s) => s + 1), steps[stage]);
        return () => clearTimeout(t);
    }, [stage, steps]);
    return stage;
}
export function useStream(length, { intervalMs = 55, holdMs = 3400, loop = false, onDone, } = {}) {
    const [count, setCount] = useState(0);
    const done = count >= length;
    useEffect(() => {
        if (done && !loop) {
            onDone?.();
            return;
        }
        const t = setTimeout(() => setCount((c) => (c >= length ? 0 : c + 1)), done ? holdMs : intervalMs);
        return () => clearTimeout(t);
    }, [count, done, loop, length]);
    return { count, done };
}
export function useAnchoredLayer(layerId) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState(null);
    const anchorRef = useRef(null);
    const close = useCallback(() => setOpen(false), []);
    const openAt = useCallback(({ estimatedHeight, width, matchWidth = false, align = "start", }) => {
        const rect = anchorRef.current?.getBoundingClientRect();
        if (!rect)
            return false;
        const layerWidth = matchWidth ? rect.width : width;
        const rawX = align === "end" && layerWidth !== undefined ? rect.right - layerWidth : rect.left;
        const fitsBelow = rect.bottom + 4 + estimatedHeight < window.innerHeight - 8;
        setPosition({
            x: Math.max(8, Math.min(rawX, window.innerWidth - (layerWidth ?? rect.width) - 8)),
            width: layerWidth,
            ...(fitsBelow
                ? { top: rect.bottom + 4 }
                : { bottom: window.innerHeight - rect.top + 4 }),
        });
        setOpen(true);
        return true;
    }, []);
    useEffect(() => {
        if (!open)
            return;
        const layer = () => document.getElementById(layerId);
        const onScroll = (event) => {
            if (layer()?.contains(event.target))
                return;
            setOpen(false);
        };
        const onResize = () => setOpen(false);
        const onDown = (event) => {
            const target = event.target;
            if (anchorRef.current?.contains(target) || layer()?.contains(target))
                return;
            setOpen(false);
        };
        window.addEventListener("scroll", onScroll, true);
        window.addEventListener("resize", onResize);
        window.addEventListener("mousedown", onDown);
        return () => {
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("mousedown", onDown);
        };
    }, [open, layerId]);
    return { open, setOpen, position, anchorRef, openAt, close };
}
const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
let scrollLocks = 0;
let previousOverflow = "";
const lockScroll = () => {
    if (scrollLocks === 0) {
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
    }
    scrollLocks += 1;
};
const unlockScroll = () => {
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0)
        document.body.style.overflow = previousOverflow;
};
export function useModalLayer(ref, open, { onClose, closeOnEscape = true }) {
    useEffect(() => {
        if (!open)
            return;
        const container = ref.current;
        const restore = document.activeElement;
        const focusables = () => Array.from(container?.querySelectorAll(FOCUSABLE) ?? []);
        (focusables()[0] ?? container)?.focus();
        const onKey = (event) => {
            if (event.key === "Escape" && closeOnEscape) {
                if (event.defaultPrevented || document.querySelector("[data-popover-layer]"))
                    return;
                onClose();
                return;
            }
            if (event.key !== "Tab")
                return;
            const list = focusables();
            if (list.length === 0) {
                event.preventDefault();
                return;
            }
            const first = list[0];
            const last = list[list.length - 1];
            const activeElement = document.activeElement;
            if (!container?.contains(activeElement)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
            else if (event.shiftKey && (activeElement === first || activeElement === container)) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", onKey);
        lockScroll();
        return () => {
            document.removeEventListener("keydown", onKey);
            unlockScroll();
            restore?.focus();
        };
    }, [open, closeOnEscape]);
}
export function useElapsed() {
    const [ds, setDs] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setDs((d) => d + 1), 100);
        return () => clearInterval(t);
    }, []);
    const total = ds / 10;
    if (total < 60)
        return `${total.toFixed(1)}s`;
    return `${Math.floor(total / 60)}m ${(total % 60).toFixed(1)}s`;
}
export function useTheme() {
    const read = () => (typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
    const [theme, setTheme] = useState(read);
    useEffect(() => {
        let stored = null;
        try {
            stored = localStorage.getItem("formic-theme");
        }
        catch { }
        if (stored === "dark" || stored === "light") {
            document.documentElement.setAttribute("data-theme", stored);
            setTheme(stored);
        }
        else
            setTheme(read());
    }, []);
    const set = useCallback((next) => {
        document.documentElement.setAttribute("data-theme", next);
        try {
            localStorage.setItem("formic-theme", next);
        }
        catch { }
        setTheme(next);
    }, []);
    const toggle = useCallback(() => set(read() === "dark" ? "light" : "dark"), [set]);
    return { theme, toggle, set };
}
export function useReducedMotion() {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        const sync = () => setReduced(mq.matches);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    }, []);
    return reduced;
}
export function useWidth() {
    const ref = useRef(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof ResizeObserver === "undefined")
            return;
        const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return [ref, width];
}
