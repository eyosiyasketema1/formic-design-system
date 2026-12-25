# Motion

Motion says what changed, where it went, or what to look at next. If it says none of these, leave it out.

**First decide where you are.** Each place has its own kinds of motion, and they do not mix: nothing from the landing list goes on a screen people work in.

| Place | Kinds | Longest wait |
| --- | --- | --- |
| UI interaction | press, fade, small morph | 220ms |
| Dashboard | stagger, slide-in, card to detail, chart zoom | 500ms, first chart draw 900ms |
| Landing page | mask, parallax, dimension, big zoom | 900ms, or tied to the scroll |

## Timing

| Use | Token |
| --- | --- |
| Hover, press, colour, every exit | `--duration-fast` 150ms |
| Menu, tooltip, dialog, toast, small morph | `--duration-quick` 220ms |
| Drawer, panel, accordion, one staggered item | `--duration-base` 300ms |
| Card to detail, chart zoom | `--duration-slow` 500ms |
| A chart's first draw, a landing headline | `--duration-draw` 900ms |

- **Arriving:** `--ease-out-quint`. This is the default.
- **Moving or resizing on screen:** `--ease-move`.
- **Leaving:** `ease-out`, fade only, always faster than it arrived.
- **Scroll-linked and spinners:** `linear`.
- Neighbours start `--stagger` (40ms) apart; the sixth is the last to wait. Items travel `--shift` (8px).
- No typed milliseconds, no curves of your own, no bounce.

## UI interaction

- **Press:** the control dips to 0.97. Hover changes colour only, never size or position.
- **Layers:** a menu grows from its trigger and a dialog from the centre, 0.95 to 1 with a fade. Both have an exit (`usePresence`).
- **Small morph:** when a control changes state in place (Save to Saved, play to pause), swap the icon or word with `.motion-swap`. Keep the control's width.
- **Not for:** typing, arrow keys through a list, or anything done many times an hour. Those are instant.

## Dashboard

- **Stagger:** cards arrive with `.motion-enter`, once, on first load. Not after a filter, sort, refresh or tab change. A table arrives as one block, never row by row.
- **Slide-in:** a panel comes from the edge it lives on (`Drawer`, or `.motion-from-right` inside a page).
- **Card to detail:** the pressed card grows into its detail and shrinks back the same way (`useMorph`). One at a time.
- **Chart zoom:** pressing a mark opens the finer view from that mark, and Back returns to it (`useMorph` with `zoom-in` / `zoom-out`). Never take over the scroll wheel.
- **Not for:** live numbers, which change in place without counting up, or loops other than loading.

## Landing page

- One effect to a section, and three of the four on a page at most. The rest is `.motion-reveal` or still.
- **Mask:** headline lines rise with `.motion-line`; a picture uncovers with `.motion-uncover`. The first line starts at once.
- **Parallax:** two or three decorative layers, `--depth` 0.5 to 2. Never on text someone is reading.
- **Dimension:** a product shot tilts 12 degrees and is flat by mid-screen (`.motion-tilt`).
- **Big zoom:** one key picture grows to full size by mid-screen (`.motion-zoom`).
- Never slow, lock or redirect the scroll. Clip sections with `overflow-clip`; `overflow-hidden` freezes these effects.

## Always

- **Reduced motion:** everything shows in its final place at once. In JS, read it only through `useReducedMotion()`. Scroll effects sit inside `prefers-reduced-motion: no-preference`.
- **Keyboard:** focus moves when the change starts, never after it. Every zoom and morph opens with Enter and closes with Escape or Back, and focus returns to where it came from.
- **Never block:** a press, Escape or a new choice works mid-motion.
- **Speed:** animate `transform` and `opacity`; `clip-path` on landing pages. Never `transition-all`, or width, height, top and left. `Disclosure`, the rails, `Tabs` and `GlideMenu` already handle those cases.
- **Loops:** anything that moves by itself for over five seconds gets a pause button. Nothing flashes.
- **No library.** The browser does all of this. If a screen needs dragging with momentum, ask first.
