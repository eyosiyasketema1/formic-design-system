# Motion

Read this before you animate anything, and when the person asks for a screen to feel alive, smooth or modern. Motion says what changed, where it went, or what to look at next. If it says none of these, leave it out.

**First decide the place.** Each has its own kinds of motion, and they never mix: nothing from the landing list goes on a screen people work in.

| Place | Kinds | Longest wait |
|---|---|---|
| UI interaction | press, fade, small morph | 220ms |
| Dashboard | stagger, slide-in, card to detail, chart zoom | 500ms |
| Landing page | mask, parallax, dimension, big zoom | 900ms, or tied to the scroll |

## Timing

| Use | Token |
|---|---|
| Hover, press, colour, an exit | `--duration-fast` 150ms |
| Menu, dialog, toast, small morph | `--duration-quick` 220ms |
| Drawer, panel, one staggered item | `--duration-base` 300ms |
| Card to detail, chart zoom | `--duration-slow` 500ms |
| A landing headline | `--duration-draw` 900ms |

- Arriving: `--ease-out-quint`, the default. Moving or resizing on screen: `--ease-move`. Leaving: `ease-out`, and faster than it arrived. Tied to the scroll, and spinners: `linear`.
- Neighbours start `--stagger` (40ms) apart. Things travel `--shift` (8px) as they fade in.
- No typed milliseconds, no curve of your own, no bounce, no motion library. The classes below come with `tokens.css` and use these tokens.

## UI interaction

- **Press and hover** are built into every Formic control. Hover changes colour only, never size or position.
- **Layers:** Formic's own already move. `Modal`, `Drawer` and `Toast` fade out when they close; a menu or tooltip simply goes. A dialog-like layer you build gets its exit from `usePresence`.
- **Small morph:** when a control changes in place (Save to Saved), give the new icon or word a new `key` and `className="motion-swap"`. Keep the control's width.
- **Not for** typing, arrow keys through a list, or anything done many times an hour. Those are instant.

## Dashboard

- **Stagger:** each card sits in a wrapper with `className="motion-enter" style={{ "--i": index } as CSSProperties}`, once, on first load. Never after a filter, sort, refresh or tab change. A table arrives as one block, never row by row.
- **Slide-in:** a panel comes from the edge it lives on: `Drawer`, or `motion-from-right` inside the page.
- **Card to detail:** an `IconButton` on the card opens it; the card grows into its detail, and shrinks back the same way. One at a time. The refs go on wrapping `<div>`s.
- **Chart zoom:** pressing a bar opens the finer view from that bar (`BarChart` `onSelect`), and a Back button returns to it. Never take over the scroll wheel.
- **Not for** live numbers, which change in place, or loops other than loading.

```tsx
const morph = useMorph(); // from hooks.ts
// a card opens into its detail; swap from and to on the way back
await morph({ from: cardRef.current, to: () => detailRef.current, update: () => setOpen(id), follow: belowRef.current });
// a chart zooms into a pressed bar; the way back is kind "zoom-out"
await morph({ from: plotRef.current, to: () => plotRef.current, update: () => setMonth(i), kind: "zoom-in", originX: 0.4 });
```

Move focus after the `await`: into the detail when it opens, back to the card or bar when it closes. `follow` is the content below, which makes room at the same pace.

## Landing page

- One effect to a section, and at most three of the four on a page. The rest uses `motion-reveal` or stays still.
- **Mask:** headline lines rise, `<span className="motion-line [--i:0]"><span>First line</span></span>`, then `[--i:1]`. A picture uncovers with `motion-uncover`.
- **Parallax:** two or three small decorative layers with `motion-parallax [--depth:1.5]`, 0.5 to 2. Never on text someone is reading.
- **Dimension:** a product shot tilts, and is flat once it is fully in view, `motion-tilt`.
- **Big zoom:** one key picture grows to full size as it comes into view, `motion-zoom`.
- Never slow, lock or redirect the scroll. Clip a section with `overflow-clip`; `overflow-hidden` freezes these effects.

## Always

- **Reduced motion:** everything shows in its final place at once. The classes and hooks do this; in your own code read it only through `useReducedMotion()`.
- **Keyboard:** focus moves when the change starts, never after it. A detail or a zoom opens with Enter and closes with Escape or its button, and focus returns to where it came from.
- **Never block:** keys, Escape and a new choice work while something moves. A card or chart may ignore the pointer while it travels, so keep `follow` small and never make a morph longer.
- **Speed:** animate `transform` and `opacity`, and `clip-path` on landing pages. Never `transition-all`, width, height, top or left.
- **Loops:** anything that moves by itself for over five seconds gets a pause button. Nothing flashes.
- If a screen needs dragging with momentum, ask the person before adding a library.
