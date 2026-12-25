"use client";
import { useCallback, useEffect, useState } from "./react.js";
import { flushSync } from "./react-dom.js";
import { useReducedMotion } from "./components-hooks.js";
const EXIT_MS = 150;
export function usePresence(open, exitMs = EXIT_MS) {
    const reduced = useReducedMotion();
    const [kept, setKept] = useState(open);
    useEffect(() => {
        if (open) {
            setKept(true);
            return;
        }
        const t = setTimeout(() => setKept(false), reduced ? 0 : exitMs);
        return () => clearTimeout(t);
    }, [open, exitMs, reduced]);
    return { mounted: open || kept, closing: !open && kept };
}
const PIECE = "motion-piece";
let run = 0;
export function useMorph() {
    const reduced = useReducedMotion();
    return useCallback(async ({ from, to, update, kind = "open", originX = 0.5 }) => {
        const root = document.documentElement;
        if (reduced || !from || !("startViewTransition" in document) || root.dataset.motion === "off") {
            flushSync(update);
            return;
        }
        const id = ++run;
        root.dataset.morph = kind;
        root.style.setProperty("--zoom-x", `${originX * 100}%`);
        from.style.viewTransitionName = PIECE;
        let target = null;
        const transition = document.startViewTransition(() => {
            from.style.viewTransitionName = "";
            flushSync(update);
            target = to();
            if (target)
                target.style.viewTransitionName = PIECE;
        });
        const clean = () => {
            if (id !== run)
                return;
            if (target)
                target.style.viewTransitionName = "";
            delete root.dataset.morph;
            root.style.removeProperty("--zoom-x");
        };
        transition.ready.catch(() => { });
        transition.finished.then(clean, clean);
        await transition.updateCallbackDone;
    }, [reduced]);
}
