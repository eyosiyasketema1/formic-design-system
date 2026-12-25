"use client";
import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useReducedMotion } from "../../components/hooks";
/* ─────────────────────────────────────────────────────────
 * MOTION HOOKS (draft) — the two things CSS cannot do alone
 *
 *   usePresence   keeps a closing layer on the page while it leaves
 *   useMorph      one element becomes another (card to detail),
 *                 or a chart zooms into the part that was pressed
 *
 * Both finish at once under reduced motion. On approval they
 * move into components/hooks.ts.
 * ───────────────────────────────────────────────────────── */

/** the app's own switch, <html data-motion="off"> */
const switchedOff = () => document.documentElement.dataset.motion === "off";

/** --duration-fast, as a number: every exit takes this long */
const EXIT_MS = 150;

/** `mounted` says whether to render, `closing` whether to play the exit. */
export function usePresence(open: boolean, exitMs = EXIT_MS): { mounted: boolean; closing: boolean } {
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

export type MorphKind = "open" | "zoom-in" | "zoom-out";
type Morph = {
  /** the element on screen now */
  from: HTMLElement | null;
  /** finds the element it becomes, read after `update` has rendered */
  to: () => HTMLElement | null;
  /** the state change that swaps one for the other */
  update: () => void;
  kind?: MorphKind;
  /** the content below, which makes room at the same pace */
  follow?: HTMLElement | null;
  /** where a zoom is aimed, 0 to 1 across the element */
  originX?: number;
};

const PIECE = "motion-piece";
/** takes the names off the last morph's elements, so a quick second press starts clean */
let release = () => {};

/** Returns a function that swaps `from` for `to`. It resolves once the new
 *  element is on the page, so focus can move there without waiting. */
export function useMorph() {
  const reduced = useReducedMotion();
  return useCallback(
    async ({ from, to, update, kind = "open", follow, originX = 0.5 }: Morph) => {
      const root = document.documentElement;
      if (reduced || !from || !("startViewTransition" in document) || switchedOff()) {
        flushSync(update);
        return;
      }
      release();
      root.dataset.morph = kind;
      root.style.setProperty("--zoom-x", `${originX * 100}%`);
      from.style.viewTransitionName = PIECE;
      if (follow) follow.style.viewTransitionName = "motion-follow";
      let target: HTMLElement | null = null;
      const transition = document.startViewTransition(() => {
        from.style.viewTransitionName = "";
        flushSync(update);
        target = to();
        if (target) target.style.viewTransitionName = PIECE;
      });
      const clean = () => {
        if (release !== clean) return; /* a newer morph took over */
        release = () => {};
        from.style.viewTransitionName = "";
        if (target) target.style.viewTransitionName = "";
        if (follow) follow.style.viewTransitionName = "";
        delete root.dataset.morph;
        root.style.removeProperty("--zoom-x");
      };
      release = clean;
      transition.ready.catch(() => {}); /* skipped by a newer one: the swap still happened */
      transition.finished.then(clean, clean);
      await transition.updateCallbackDone;
    },
    [reduced],
  );
}
