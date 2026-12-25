# Motion draft: what it would change

A draft. Nothing here is imported by Formic, the installer, the registry or the site.

## What moves today (main at 55e184d)

- One curve, `--ease-out-quint`, used consistently.
- Three duration tokens that no component reads. Timings are typed by hand instead: about 30 different values, from 80ms to 1700ms. The same `pop-in` runs at nine speeds between 140ms and 300ms.
- `Modal` and `Drawer` animate in and disappear on close, because they return `null` the moment `open` is false.
- Stagger exists (`fadeUp`, 80ms apart by default) but has no cap, so a long list keeps people waiting.
- Reduced motion shortens every duration but leaves the delays, so staggered items still pop in one by one.
- That rule would not stop scroll-linked motion either, since a scroll timeline ignores durations. The new classes handle it.

## Existing lines the rules replace

`AGENTS.md`, `CLAUDE.md`, the skill files and the llms files belong to the task that trims the AI rules, so they are not edited here. Line numbers are main at 55e184d.

| File | Today | Becomes |
| --- | --- | --- |
| `AGENTS.md` 239 (rule 5) | one easing, 150ms hover, no literals | the short rule below |
| `AGENTS.md` 170 (rule 12) | charts move in once | keep the first sentence; the rest is in MOTION.md |
| `skill/SKILL.md` 85, 112 and the copy in `skills/formic-design-system/` | the same two rules | the same short rule |
| `CLAUDE.md` rules 4 and 18 | the same two rules, for contributors | a pointer to MOTION.md |

The short rule, for the file an AI always reads:

> **Motion.** Read `MOTION.md` before you animate anything. Decide the place first: UI interaction (press, fade, small morph), dashboard (stagger, slide-in, card to detail, chart zoom) or landing page (mask, parallax, dimension, big zoom), and never mix them. Tokens only, exits faster than entrances, no motion library, and everything still under reduced motion.

## If it is approved

1. Move the tokens into `styles/tokens.css` and its mirror in `preview.html`, the classes after them, and add `ease-move` to `tailwind-theme.css`.
2. Move `usePresence` and `useMorph` into `components/hooks.ts`, and copy the exits in `Modal.tsx` and `Drawer.tsx` here into the real ones.
3. Give `BarChart` an `onSelect(index)` prop, so a zoom does not have to read the pressed bar from its label (the example does).
4. Bring the hand-typed timings onto the tokens. Charts that draw in 1100 to 1700ms come down to 900ms. `fadeUp` gets the cap.
5. Teach `qa_check.py` and `formic_check.py` to refuse typed milliseconds and landing classes inside an app page.
6. Rebuild the registry, add the changelog entry, run the gate.

## Browser support

- Card to detail and chart zoom use same-document view transitions, in all major browsers since October 2025.
- Landing effects use scroll-driven animations: Chrome and Edge 115, Safari 26, Firefox 159.
- An older browser gets the same screen with no movement.

## The examples

`examples/App.tsx` uses Formic's real components. `node drafts/motion/examples/build.mjs` compiles it, with the components it needs, into `examples/site/`. It needs TypeScript, on the machine or in the project.
