"use client";
import { useCallback, useEffect, useState } from "./react.js";
import { flushSync } from "./react-dom.js";
import { useReducedMotion } from "./components-hooks.js";
const switchedOff = () => document.documentElement.dataset.motion === "off";
const EXIT_MS = 150;
export function usePresence(open, exitMs = EXIT_MS) {
    const reduced = useReducedMotion();
    const [kept, setKept] = useState(open);
    useEffect(() => {
        if (open) {
            setKept(true);
            return;
        }
        const t = setTimeout(() => setKept(false), reduced || switchedOff() ? 0 : exitMs);
        return () => clearTimeout(t);
    }, [open, exitMs, reduced]);
    return { mounted: open || kept, closing: !open && kept };
}
const PIECE = "motion-piece";
let release = () => { };
export function useMorph() {
    const reduced = useReducedMotion();
    return useCallback(async ({ from, to, update, kind = "open", follow, originX = 0.5 }) => {
        const root = document.documentElement;
        if (reduced || !from || !("startViewTransition" in document) || switchedOff()) {
            flushSync(update);
            return;
        }
        release();
        root.dataset.morph = kind;
        root.style.setProperty("--zoom-x", `${originX * 100}%`);
        from.style.viewTransitionName = PIECE;
        if (follow)
            follow.style.viewTransitionName = "motion-follow";
        let target = null;
        const transition = document.startViewTransition(() => {
            from.style.viewTransitionName = "";
            flushSync(update);
            target = to();
            if (target)
                target.style.viewTransitionName = PIECE;
        });
        const clean = () => {
            if (release !== clean)
                return;
            release = () => { };
            from.style.viewTransitionName = "";
            if (target)
                target.style.viewTransitionName = "";
            if (follow)
                follow.style.viewTransitionName = "";
            delete root.dataset.morph;
            root.style.removeProperty("--zoom-x");
        };
        release = clean;
        transition.ready.catch(() => { });
        transition.finished.then(clean, clean);
        await transition.updateCallbackDone;
    }, [reduced]);
}
