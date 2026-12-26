# Changing how the app looks: colour and `formic.config.json`

Read this when the person gives a colour, asks for a different look ("rounder corners", "start in dark mode"), or pastes a block from https://formicai.dev/customize. Every such request is an edit to one file plus one script. Nothing is changed by hand in the tokens, the pages or the props.

## The procedure

1. Set exactly the keys that change in `src/formic/formic.config.json` and leave the rest. If the file does not exist, create it with just those keys; the script fills the defaults.
2. Run `python3 src/formic/scripts/apply_config.py`.
3. Restart the dev server and reply with the contrast ratios it printed.

A block from the customizer looks like this, and carries only the keys the person changed (a "Copy all" block carries every key and says "save it as"):

```
Change these Formic choices and keep the config as the source of truth:
set these keys in src/formic/formic.config.json (leave the others as
they are), then run
  python3 src/formic/scripts/apply_config.py
{ "accent": "#29E0C2", "radius": "rounded" }
```

The script fits the accent for both modes, swaps the font in `tokens.css` and `fonts.css`, writes the `data-*` attributes on `<html>` in `index.html`, and writes `components/config.ts`, which `Avatar`, the rails and the charts read as prop defaults. Re-running the installer keeps the config and applies it again.

Do not undo it inline: no `doodle={false}` because you prefer initials, no `defaultVariant="expanded"` when the config says `rail`, no second accent. A page that mounts `AppSidebar`, `ProjectSidebar` or `TopBar` itself has bypassed the config; move it onto `AppShell`.

## Brand colour

One hex cannot serve both modes: a bright colour is unreadable on white, a deep one vanishes on dark. So never write a colour into `tokens.css`. Set `accent` in the config and run the script: it keeps the hue and saturation, darkens for light mode and lightens for dark mode until each holds 4.5:1 on its own surfaces, writes both `--accent` values and prints the ratios. `accent-tint` and `chart-1` follow, and the brand accent replaces each palette's own.

For a colour chosen at runtime (a theme picker), call `setAccent(hex)` from `components/theme.ts`, which uses the same algorithm.

## The keys

| Key | Values |
|---|---|
| `accent` | any hex |
| `palette` | paper, sage, twilight, clay, ocean, slate, sand, rose, plum, forest, or `custom` with `paletteColor`, the colour the neutrals are tinted toward |
| `radius` | `sharp`, `default`, `rounded`, `full`, or 0 to 32 (pixels) for buttons, fields and chips; the other radii scale from it |
| `cardRadius` | `auto`, or 0 to 32 (pixels) for cards and panels on their own |
| `look` | `classic` or `bold`: larger corners and type, one bright card; `scripts/pick_look.py` sets it for a new app (`guides/variety.md`) |
| `mood` | with `bold`, where the colour goes: `spark` (one card), `wash` (the page too), `frame` (a dark menu), `plain` (only the marks) |
| `pattern` | with `bold`, how a chart draws the rest: `stripes`, `dots`, `lines`, `tint` |
| `depth` | with `bold`, `flat` (default) or `layered`: a light behind the page, cards in two surfaces, a gradient on the lead card (`guides/variety.md`, section 4) |
| `corners` | `smooth` (squircle) or `round` (plain arcs) |
| `controls` | `scale`, or `pill`: buttons, inputs and chips become capsules, cards stay as they are |
| `size` | `default`, `comfortable`, `spacious` |
| `theme` | `light` or `dark`, the starting theme |
| `avatar` | for people without a `src`: `initials`, `doodle` (an illustrated face from the name; needs `@dicebear/core` and `@dicebear/notionists` 9) or `photo` (a placeholder picture) |
| `sidebar` | `full` (AppSidebar with sub-menus), `inset` (ProjectSidebar with the page as a card), `edge` (ProjectSidebar with a hairline and a flat page), `topbar` (the full rail plus a TopBar) or `top` (no rail: the pages across the top). The pages in it are the same on every rail |
| `sidebarState` | `expanded` or `rail`: full collapses to icons, inset and edge hide behind a trigger |
| `sidebarLines` | `true`, or `false`: the rail and TopBar draw no lines |
| `font` | Urbanist, Inter, Manrope, Plus Jakarta Sans, DM Sans, Outfit, Figtree, Sora, Geist, Onest, Public Sans, Nunito Sans, Work Sans, Rubik, Lexend, Albert Sans, Hanken Grotesk, Montserrat, Jost, Karla, Archivo, Mulish, Raleway, Bricolage Grotesque, Host Grotesk |
| `type` | `base`, `lg` or `xl`: a 14, 15 or 16px base for all text; control heights do not change |
| `layout` | `compact` (64rem), `medium` (80rem) or `full`, applied through `.page-content` |
| `motion` | `true` or `false`: chart entrances |
