"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { flushSync } from "react-dom";
/* ─────────────────────────────────────────────────────────
 * HOOKS — shared timing utilities
 *
 *   useSequence      advance a stage counter through timed steps
 *   useElapsed       live elapsed clock, "4.2s" / "1m 12.5s"
 *   useStream        reveal N items one-by-one (streamed text)
 *   useAnchoredLayer anchored popover state: measure, clamp,
 *                    flip, close on outside press/scroll/resize
 *   useModalLayer    dialog machinery: focus trap + restore,
 *                    layered Escape, ref-counted scroll lock
 *   useReducedMotion live prefers-reduced-motion flag for JS-driven
 *                    motion (count-ups, staggers) that CSS can't gate
 *   usePresence      keep a closing layer rendered while it leaves
 *   useMorph         card to detail, and zooming into a chart
 *   useScrub         read a long chart one column at a time
 * ───────────────────────────────────────────────────────── */

/** Steps through 0..steps.length-1, waiting steps[i] ms at each stage.
 *  Pass a stable array (module constant or memoized) — a new array each
 *  render restarts the pending timeout. */
export function useSequence(steps: number[]) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (stage >= steps.length - 1) return;
    const t = setTimeout(() => setStage((s) => s + 1), steps[stage]);
    return () => clearTimeout(t);
  }, [stage, steps]);
  return stage;
}

/** Reveals `length` items one every `intervalMs` — the timing engine behind
 *  streamed text (StreamText primitive, StreamingText). With `loop` the count
 *  resets after `holdMs`; without it `onDone` fires once when the stream ends. */
export function useStream(
  length: number,
  {
    intervalMs = 55,
    holdMs = 3400,
    loop = false,
    onDone,
  }: { intervalMs?: number; holdMs?: number; loop?: boolean; onDone?: () => void } = {},
) {
  const [count, setCount] = useState(0);
  const done = count >= length;
  useEffect(() => {
    if (done && !loop) {
      onDone?.();
      return;
    }
    const t = setTimeout(
      () => setCount((c) => (c >= length ? 0 : c + 1)),
      done ? holdMs : intervalMs,
    );
    return () => clearTimeout(t);
  }, [count, done, loop, length]);
  return { count, done };
}

export type AnchoredPosition = { x: number; width?: number; top?: number; bottom?: number };
/** Shared engine for anchored floating layers (Select's listbox,
 *  DropdownMenu). Measures the anchor, clamps x inside the viewport,
 *  flips above when the estimated height doesn't fit below, and closes
 *  on outside press, page scroll (scrolls inside the layer excepted),
 *  and resize. The caller renders the layer with `id={layerId}`. */
export function useAnchoredLayer<T extends HTMLElement>(layerId: string) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<AnchoredPosition | null>(null);
  const anchorRef = useRef<T>(null);
  const close = useCallback(() => setOpen(false), []);
  const openAt = useCallback(
    ({
      estimatedHeight,
      width,
      matchWidth = false,
      align = "start",
    }: {
      estimatedHeight: number;
      /** fixed layer width in px (for clamping and end-alignment) */
      width?: number;
      /** size the layer to the anchor (Select) */
      matchWidth?: boolean;
      align?: "start" | "end";
    }) => {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return false;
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
    },
    [],
  );
  useEffect(() => {
    if (!open) return;
    const layer = () => document.getElementById(layerId);
    const onScroll = (event: Event) => {
      if (layer()?.contains(event.target as Node)) return;
      setOpen(false);
    };
    const onResize = () => setOpen(false);
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target) || layer()?.contains(target)) return;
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

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
/* one shared scroll lock so stacked modal layers don't unlock early */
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
  if (scrollLocks === 0) document.body.style.overflow = previousOverflow;
};
/** The machinery every modal surface shares (Modal, Drawer):
 *  saves and restores focus, traps Tab inside the container,
 *  locks page scroll (ref-counted for stacking), and closes on
 *  Escape — deferring to open popover layers so only the
 *  innermost layer dismisses. */
export function useModalLayer(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  { onClose, closeOnEscape = true }: { onClose: () => void; closeOnEscape?: boolean },
) {
  useEffect(() => {
    if (!open) return;
    const container = ref.current;
    const restore = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(container?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    (focusables()[0] ?? container)?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && closeOnEscape) {
        /* an open popover layer (Select listbox, menu) owns this Escape */
        if (event.defaultPrevented || document.querySelector("[data-popover-layer]")) return;
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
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
      } else if (event.shiftKey && (activeElement === first || activeElement === container)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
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

/** Ticks every 100ms from mount; returns a formatted elapsed string. */
export function useElapsed() {
  const [ds, setDs] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDs((d) => d + 1), 100);
    return () => clearInterval(t);
  }, []);
  const total = ds / 10;
  if (total < 60) return `${total.toFixed(1)}s`;
  return `${Math.floor(total / 60)}m ${(total % 60).toFixed(1)}s`;
}

/* ── useTheme ───────────────────────────────────────────── */
/* The app's theme, read from and written to <html data-theme>. Light is the
 * default (rule 8: no OS auto-detect); a choice is kept in localStorage under
 * "formic-theme" so a reload keeps it. AppShell uses this when the app does
 * not manage the theme itself, so the switch beside the profile always works.
 * With `restore` false the kept choice is left alone: the app has its own. */
export function useTheme(restore = true): { theme: "light" | "dark"; toggle: () => void; set: (next: "light" | "dark") => void } {
  const read = (): "light" | "dark" => (typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  const [theme, setTheme] = useState<"light" | "dark">(read);
  useEffect(() => {
    if (!restore) return;
    let stored: string | null = null;
    try { stored = localStorage.getItem("formic-theme"); } catch { /* storage unavailable */ }
    if (stored === "dark" || stored === "light") { document.documentElement.setAttribute("data-theme", stored); setTheme(stored); }
    else setTheme(read());
  }, [restore]);
  const set = useCallback((next: "light" | "dark") => {
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("formic-theme", next); } catch { /* storage unavailable */ }
    setTheme(next);
  }, []);
  const toggle = useCallback(() => set(read() === "dark" ? "light" : "dark"), [set]);
  return { theme, toggle, set };
}

/* ── useReducedMotion ────────────────────────────────────── */
/* The global CSS rule already collapses every CSS animation under
 * prefers-reduced-motion. This is for motion driven from JavaScript —
 * count-ups, staggered reveals, rAF loops — which CSS can't reach.
 * Live: flips if the user changes the setting mid-session. SSR-safe
 * (false on the server, corrected before paint on the client). */
export function useReducedMotion(): boolean {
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

/* ── usePresence ─────────────────────────────────────────── */
/** --duration-fast, as a number: every exit takes this long */
const EXIT_MS = 150;
/** true inside a layer that is leaving, so a layer nested in it leaves too */
export const LayerClosing = createContext(false);
/** Keeps a closing layer on the page while it leaves. `mounted` says whether
 *  to render, `closing` whether to play the exit, and `shown` is the content as
 *  it was while open, so a title that empties on close does not flash blank.
 *  Give `active`, not `open`, to useModalLayer, and wrap what you render in
 *  <LayerClosing.Provider value={closing}>. */
export function usePresence<T>(wanted: boolean, content: T, exitMs = EXIT_MS): { active: boolean; mounted: boolean; closing: boolean; shown: T } {
  const open = !useContext(LayerClosing) && wanted;
  const reduced = useReducedMotion();
  const [kept, setKept] = useState(open);
  const last = useRef(content);
  useEffect(() => {
    if (open) last.current = content;
  });
  useEffect(() => {
    if (open) {
      setKept(true);
      return;
    }
    const t = setTimeout(() => setKept(false), reduced ? 0 : exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs, reduced]);
  const closing = !open && kept;
  return { active: open, mounted: open || kept, closing, shown: closing ? last.current : content };
}

/* ── useMorph ────────────────────────────────────────────── */
/* One element becomes another (a card opens into its detail), or a chart zooms
 * into the mark that was pressed. The movement is a browser view transition,
 * styled by the motion block in tokens.css; where the browser has none, or
 * under reduced motion, the change simply happens. */
export type MorphKind = "open" | "zoom-in" | "zoom-out";
export type Morph = {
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
type Transition = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> };
const nameFor = (el: HTMLElement | null | undefined, name: string) => {
  if (name) el?.style.setProperty("view-transition-name", name);
  else el?.style.removeProperty("view-transition-name");
};
/* takes the names off the last morph's elements, so a quick second press starts clean */
let releaseMorph = () => {};
/** Returns a function that swaps `from` for `to`. It resolves once the new
 *  element is on the page, so focus can move there without waiting. */
export function useMorph() {
  const reduced = useReducedMotion();
  return useCallback(
    async ({ from, to, update, kind = "open", follow, originX = 0.5 }: Morph) => {
      const start = (document as unknown as { startViewTransition?: (update: () => void) => Transition }).startViewTransition;
      if (reduced || !from || !start) {
        flushSync(update);
        return;
      }
      const root = document.documentElement;
      releaseMorph();
      root.dataset.morph = kind;
      root.style.setProperty("--zoom-x", `${originX * 100}%`);
      nameFor(from, "motion-piece");
      nameFor(follow, "motion-follow");
      let target: HTMLElement | null = null;
      const release = () => {
        if (releaseMorph !== release) return; /* a newer morph took over */
        releaseMorph = () => {};
        for (const el of [from, target, follow]) nameFor(el, "");
        delete root.dataset.morph;
        root.style.removeProperty("--zoom-x");
      };
      releaseMorph = release;
      const transition = start.call(document, () => {
        if (releaseMorph !== release) return flushSync(update); /* overtaken before it began: change, but do not name */
        nameFor(from, "");
        flushSync(update);
        target = to();
        nameFor(target, "motion-piece");
      });
      transition.ready.catch(() => {}); /* skipped by a newer one: the change still happened */
      transition.finished.then(release, release);
      await transition.updateCallbackDone;
    },
    [reduced],
  );
}

/* The measured width of an element, live through ResizeObserver, so a
 * chart can decide how many of its labels fit rather than truncating
 * every one to "O…". 0 until measured (and on the server). */
export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/* Reading a long chart one column at a time: point at it, or use the arrow
 * keys. `shown` falls back to `rest` when nobody is pointing. Spread `props`
 * on the plot: it is one tab stop, whatever the number of columns. */
export function useScrub(count: number, rest: number, label: string, read: (i: number) => string, jump = 7) {
  const [at, setAt] = useState<number | null>(null);
  const clamp = (n: number) => Math.max(0, Math.min(count - 1, n));
  const shown = clamp(at ?? rest);
  const point = (e: ReactPointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(clamp(Math.floor(((e.clientX - box.left) / box.width) * count)));
  };
  return {
    at,
    shown,
    /** where the column stands, in percent of the width */
    place: ((shown + 0.5) / Math.max(1, count)) * 100,
    props: {
      role: "slider",
      tabIndex: 0,
      "aria-label": label,
      "aria-valuemin": 1,
      "aria-valuemax": count,
      "aria-valuenow": shown + 1,
      "aria-valuetext": count ? read(shown) : undefined,
      onPointerMove: point,
      onPointerDown: point,
      onPointerLeave: () => setAt(null),
      onBlur: () => setAt(null),
      onKeyDown: (e: ReactKeyboardEvent) => {
        const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -jump, PageDown: jump }[e.key];
        if (e.key !== "Home" && e.key !== "End" && !step) return;
        e.preventDefault();
        setAt(e.key === "Home" ? 0 : e.key === "End" ? count - 1 : clamp(shown + (step ?? 0)));
      },
    } as const,
  };
}
