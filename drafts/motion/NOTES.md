# Motion draft: what it would change

A draft. Nothing here is imported by Formic, the installer, the registry or the site.

## What moves today (main at 55e184d)

- One curve, `--ease-out-quint`, used consistently.
- Three duration tokens that no component reads. Timings are typed by hand instead: about 30 different values, from 80ms to 1700ms. The same `pop-in` runs at nine speeds between 140ms and 300ms.
- `Modal` and `Drawer` animate in and disappear on close, because they return `null` the moment `open` is false.
- Stagger exists (`fadeUp`, 80ms apart by default) but has no cap, so a long list keeps people waiting.
- Reduced motion shortens every duration but leaves the delays, so staggered items still pop in one by one.
- That rule would not stop scroll-linked motion either, since a scroll timeline ignores durations. The new classes handle it.

## Where it goes in the lighter AI rules

The task that trims the AI rules owns `AGENTS.md`, `CLAUDE.md`, the skill files and the llms files, so they are not edited here. Its branch, `claude/lighter-ai-rules-icjnkj`, already has the right places: a short **Motion** section in `AGENTS.md`, and a `guides/` folder that an AI opens only when it needs to.

`MOTION.md` becomes `guides/motion.md`, read only by an AI that is about to animate something. The three motion bullets in `AGENTS.md` (lines 145, 146 and 148 there) become:

> - Before you animate anything, read `src/formic/guides/motion.md` and decide the place first: UI interaction, dashboard or landing page. Their motion never mixes.
> - Timings and curves are tokens: no typed milliseconds, no `cubic-bezier()` of your own, no motion library. Hover colours are `duration-150`.
> - Charts animate in once, by themselves. Pass `animate={false}` only for live data.
> - Reduced motion is read only through `useReducedMotion()`, and everything then shows in its final place.

| Also | Lines on that branch | On main at 55e184d |
| --- | --- | --- |
| `CLAUDE.md` rule 4, one easing | 36: point to the guide | 13 |
| `CLAUDE.md` rule 18, charts | 50: stays | 30 |
| `AGENTS.md` motion rule | 145 to 148: above | 170 and 239 |
| `skill/SKILL.md` | nothing left to change | 85 and 112 |

## If it is approved

1. Move the tokens into `styles/tokens.css` and its mirror in `preview.html`, the classes after them, and add `ease-move` to `tailwind-theme.css`.
2. Move `usePresence` and `useMorph` into `components/hooks.ts`, and copy the exits in `Modal.tsx` and `Drawer.tsx` here into the real ones.
3. Give `BarChart` an `onSelect(index)` prop, so a zoom does not have to read the pressed bar from its label (the example does).
4. Bring the hand-typed timings onto the tokens. Charts that draw in 1100 to 1700ms come down to 900ms. `fadeUp` gets the cap.
5. Teach `qa_check.py` and `formic_check.py` to refuse typed milliseconds and landing classes inside an app page.
6. Add the guide and the new `AGENTS.md` lines, after the lighter rules are in.
7. Rebuild the registry, add the changelog entry, run the gate.

## Browser support

- Card to detail and chart zoom use same-document view transitions, in all major browsers since October 2025.
- Landing effects use scroll-driven animations: Chrome and Edge 115, Safari 26, Firefox 159.
- An older browser gets the same screen with no movement.

## The examples

`examples/App.tsx` uses Formic's real components. `node drafts/motion/examples/build.mjs` compiles it, with the components it needs, into `examples/site/`. It needs TypeScript, on the machine or in the project.
