# Formic AI Design System: working rules

For anyone, human or AI, changing this repo. (Building an app *on* Formic is `AGENTS.md`.)

**Start with `HANDOFF.md`** (local only, git-ignored): where the project stands and where it is going. After every unit of work update its **Where we are** and **Log**. If it is missing on a fresh clone, ask the maintainer for his copy.

**Read these only when the work touches them:** `docs/roadmap.md` (what comes next, and in what order), `docs/releasing.md` (Releases: versions, tags, npm, what CI runs), `registry/README.md`, `cli/README.md`, `api/pro/README.md` (Formic Pro), `fixtures/README.md` (install tests). `QA-REPORT.md`, `AUDIT.md` and `PLAN-adoption.md` are history: search them for a component's accepted exceptions or why the installer and the gates work as they do; do not read them through.

## The loop

1. Branch off fresh `staging`: `git checkout staging && git pull && git checkout -b <topic>`.
2. Make the change, and only that: no new dependency, no reformatting of unrelated files. Mirror it in `preview.html` (rule 9). Rebuild what is generated (below).
3. Run `python3 scripts/qa_check.py`. Work is not done while it fails; CI runs the same gate.
4. For a new component, a token change or a refactor, have a separate QA agent review the diff against this file. It verifies with greps and counts, not with your summary, and always covers rule 15 (fluid root, scroll containers, truncation, the gallery wrapper).
5. Commit, push, and open a PR into `staging`. Look at https://staging.formicai.dev after the merge.

`staging` and `main` are protected: no direct pushes. **`main` is production and only takes PRs from `staging`**; whatever lands there is live at once.

| You changed | Then run |
|---|---|
| `components/`, `styles/`, `AGENTS.md`, `guides/`, `skill/SKILL.md`, a shipped script, `formic.config.json`, the version in `package.json` | `python3 scripts/build_registry.py` (also writes `skills/` and the `.skill` file) |
| `README.md`, `AGENTS.md`, or the guide at the top of `llms-full.txt` | `python3 scripts/build_ai_guide.py` |
| `preview.html`, `ready-ui.html` | `python3 scripts/build_preview.py` |
| `landing.jsx`, `landing.tailwind.css` | `python3 scripts/build_landing.py` |
| `formic.config.json` | `python3 scripts/apply_config.py` |
| a CDN `<script>` tag | `python3 scripts/check_sri.py`; a wrong hash white-screens the live site |
| `cli/`, `install.sh`, `fixtures/` | `npm run test:cli` and `bash scripts/test_install.sh <fixture> [--cli]` |
| a file `install.sh` scaffolds | the same file in `cli/templates/`; the two must match |

## Design rules

The numbers are cited in the code and the gate, so never renumber. **[gate]** means `qa_check.py` catches some breaks of it, not all, so a clean run is not proof.

1. **Tokens only.** Components hardcode no colour, size, radius, shadow or easing; everything reads the variables in `styles/tokens.css`. If a value has no token, add the token first. **[gate]**
2. **Type.** 13px is the floor. `text-caption` 13 is for hints, tags, counts, axis labels and keycaps; what people read or press is `text-body` 14; then `text-lead` 16, `text-title` 18, `text-heading` 20, `text-display` 24, `-lg` 32, `-xl` 48. Never `text-[Npx]`, a fractional size, or `text-small` / `tiny` / `micro` / `nano` (kept only so installed apps build). Labels are sentence case. When text grows its box grows: tags and badges 24px or taller, keycaps and citation numbers 20px. On coloured fills use `text-canvas`, never `text-white`. `font-medium` is the default, `font-semibold` the maximum, `font-bold` never; tracking only `tracking-wide` / `tracking-tight`. **[gate]**
3. **Radii.** `rounded-sm` 6, `rounded-control` 8, `rounded-md` 10, `rounded-card` 14; optical radii of 1 to 5px may stay arbitrary. **Nested corners are calculated, never picked**: a row, button or highlight that fills a rounded container's corner uses `.nested-corner` with `--nest-r` (the container's radius token) and `--nest-p` (border + padding). Inside a `rounded-card` or `rounded-md`, `tokens.css` refits controls, avatars and inner cards by itself, so never hand-tune one. `corner-apart` opts out a container whose content sits 2× its radius away; `corner-tight` marks a card with 6px of padding or a panel with 4px. Capsules stay capsules, floating layers start fresh, small marks in a row keep their own radius. The formula is in the `tokens.css` comment. **[gate]**
4. **Motion** follows `guides/motion.md`: UI, dashboard and landing motion never mix. Two curves, `--ease-out-quint` to arrive and `--ease-move` to move on screen; no `cubic-bezier()` literal; keyword easings only for simple fades and spins; hover colours `duration-150`. New code takes its timing from the `--duration-*` tokens. The motion block in `tokens.css` is mirrored whole in `preview.html`. **[gate]**
5. **Contrast is WCAG AA** in light, dark, all ten palettes and a custom one: text 4.5:1, non-text 3:1. A new colour token passes before commit. `--ink-3` goes with `text-caption`; 14px copy is `--ink-2` or `--ink`. Checkboxes, switches and slider thumbs use `--line-control`. Fields are the one exception (maintainer, 2026-12-24): marked by fill alone, so they always carry a visible label or placeholder, and the line appears in `--ink` on focus and `--red` on error. **[gate]**
6. **Accessibility.** Correct ARIA on interactive elements, `aria-live` on streamed content, `prefers-reduced-motion` everywhere. Focus uses the shared `:focus-visible` rule; the one exception is text inside a `.primitive-field`, whose wrapper shifts its border instead. Ring and exception are one block in `tokens.css`: a page that mirrors it copies all of it. Elements focused by script carry `tabindex="-1"` and show no ring. **[gate: the block]**
7. **Props, not hardcoded content.** Demo data lives in `DEFAULT_*` prop defaults. Variant props are typed unions, never `string`.
8. **Light is the default and both themes come free.** Dark is only `<html data-theme="dark">`, with no OS detection; palettes are `data-palette`. Components never branch on either.
9. **`preview.html` mirrors every token and component change.** It holds its own copy, compiled into `preview.css` and `preview.js`. **[gate: drift]**
10. **Urbanist** (variable, 300 to 800) is the default face. Its metrics are symmetric, so labels centre without correction.
11. **Control metrics.** Heights 24 (xs), 32 (sm), 40 (md), 44 (lg); `md` is the default for every button and field, wherever it sits. An `IconButton` beside a button takes the same `size`. Horizontal padding is about height/3. Labels use `leading-none` and `.optical-text`, corners `.corner-smooth`. Fills are flat: no sheen, no bevel. **[gate]**
12. **Fill, not lines, and no drop shadows.** A container with a fill has no line; one without draws `--line-soft`. The soft-surfaces block in `tokens.css` does it from the classes: `bg-surface` with `shadow-card` or `shadow-hairline` is filled, `bg-surface shadow-btn` a quiet button, `.primitive-field` or `.field-fill` with `border border-transparent bg-surface` a field, `bg-canvas shadow-card` unfilled. Never add `border-line` to something filled. Floating layers, checkboxes and row dividers keep their line. `--shadow-*` tokens are rings or nothing. The block is mirrored whole in `preview.html` and `ready-ui.html`. **[gate]**
13. **One accent action per view** (`accent` Button) and at most one destructive one. The ink-filled `primary` variant is secondary emphasis.
14. **Rails sit on `--sidebar`** and draw every line with `--sidebar-line`, never `border-line`. The active item is a flat `bg-hover-2` with ink copy and icon: no border, no accent. SidebarNav is the reference. **[gate]**
15. **Responsive.** Roots are `w-full` plus a `max-w-*` cap, never a fixed width (except rails and popovers, which clamp to the viewport). Wide content scrolls in its own `overflow-x-auto`; text truncates with `min-w-0`; touch targets are 24px or more. Charts, ranked lists and tables carry no cap and take `fill`. Gallery wrappers leave room for the cap (`wide` on cards from `max-w-95`). Reason through 360px before calling it done.
16. **Chart colour is categorical.** Series use `--chart-1..5` (1 is the accent) and `--chart-track`, never green or red, which mean success and danger. Several series need a legend, and every value is reachable as text. No chart library: bars are HTML, lines SVG with `vector-effect="non-scaling-stroke"`. Card icons are ink on inset; `accent` is for the one tile a view leads with.
17. **Scales are token overrides.** `data-radius`, `data-corners`, `data-controls`, `data-size` and `data-type` rewrite tokens; components never read them. Density never goes below default (`xs` is already the 24px touch floor) and never scales type; `data-type` scales type and never control heights. A size given in px is multiplied by `--density`; rails keep `--rail-width`.
18. **Every chart animates in once**, through the shared `useEntrance` in `charts.tsx`: on by default, off with `animate={false}`, skipped under reduced motion.
19. **Icons mean what their label says.** `iconFor(label)` in `primitives.tsx` is the source; extend its table rather than pick by eye. Brand marks come from `BrandIcon` (monochrome) or `BrandLogo` (full colour; about 220KB, so import it only on pages that show logos). Foreign hex is allowed only in `styles/brands.css` and `brand-logos.tsx`.
20. **The accent is derived, never typed.** `scripts/set_accent.py` and `setAccent()` in `theme.ts` share one algorithm that fits a light and a dark value from any colour. Never write a hex into either block. **[gate]**
21. **`formic.config.json` is the source of truth for an app's choices**, applied by `scripts/apply_config.py`; `guides/config.md` lists the keys. Here the config, `tokens.css`, `components/config.ts`, the preview mirror and the customizer's defaults must agree, so change the config and run the script. Components read `FORMIC_CONFIG` only for defaults; a prop still wins. The customizer (`/customize`, inside `preview.html`) keeps its shape: topics in a left rail, one topic's options at the right, one real screen in the middle. It sets one outer corner and derives the control's from it, never two free sliders. **[gate]**
22. **References give shapes, never content or placement.** Rebuild the shape on our tokens and primitives; demo content is Formic's own world (a design studio, its clients, proposals, invoices, agents), and a composed screen gets its own layout, never the reference's grid redrawn tile for tile. A new capability is shown on the page of the component that owns it. The gallery shows components, not finished screens (maintainer, 2026-12-24), and the rails once, inside AppShell; whole pages live in Ready UI.
23. **Nothing on a screen without a reason.** A composed screen follows `AGENTS.md` → Composition intelligence, brief included. A demo that shows one component is exempt.
24. **Short words on the site.** A page note is one plain sentence of 80 characters at most; an example caption is 40 at most and unique on its page, because it is the deep link. How it works lives in the component's header comment. Old search words go in the entry's `keywords`. **[gate]**
25. **The bold look lives in `styles/look.css`** behind `data-look="bold"`; without it nothing changes. It gives its own values where rules 3, 12, 13, 14 and 16 name one: larger corners, white cards on a grey page, `--cta` for the main button, `--nav-on` for the current page, and a pattern or ink as a chart's second signal. `data-depth="layered"` adds soft shadows, gradients and two surfaces to a card, only where the config asks; flat is the default, and what is built must read well both ways. Quiet fills are a share of `--step` or the ink over what lies under them, never a grey picked for white. Larger corners need more room inside: a row or block that reaches the sides of a rounded box takes `edge-x`, `edge-md`, `edge-sm` or `edge-cells`, and `examples/components/curve.html` measures it. `--bright`, `--mark` and `--figure-weight` are written by the accent and config scripts. Which look an app gets comes from `scripts/pick_look.py` and `guides/looks.json`, never from taste; `docs/looks.md` says how to add a subject. Judge a change on two very different apps in `examples/variety/`, never one. **[gate: looks.json, the room]**

## Compose first

1. **Use what exists.** Check `components/primitives.tsx` and `hooks.ts` before writing an expander, chip, badge, spinner, popover, stagger or timer. Read reduced motion only through `useReducedMotion()`.
2. **Extract on second use**, in the same unit of work, and rewire the first consumer. Never leave two copies.
3. **Icons are Phosphor** through `Icon`: map a new name in `ICONS`. No hand-drawn paths, no second icon package. `preview.html` keeps its own small inline renderer, so mirror new names there.
4. **Mirror every primitive in `preview.html`** and show it once in the gallery: on its own page, or on the page of the component it belongs with, or on Primitives.

## Writing rules for AIs

Every line in `AGENTS.md` is read before every screen built on Formic, so it earns its place there. One rule lives in one file. A prop goes in `guides/components.md`, a rare procedure in its own guide, history in the changelog. `CLAUDE.md` holds rules for this repo, never the story of how they came about. The gate holds `AGENTS.md`, `skill/SKILL.md` and this file to a word limit; to add a line, cut or move one.

## Where things are

- `styles/`: `tokens.css` is the source of truth, `themes.css` the palettes (`scripts/palette.py` and `derivePalette` in `theme.ts` make a custom one), `tailwind-theme.css` the bridge that generates the utilities
- `components/`: one file per component, demo content as prop defaults
- `AGENTS.md`, `guides/`, `skill/SKILL.md`: what an AI reads inside a user's project; `registry/`, `skills/`, `skill/*.skill`, `llms-full.txt` and `ai-guide.html` are built from them
- `preview.html`: the gallery and the customizer. `ready-ui.html`: Ready UI. `index.html`, `landing.*`: the retired landing page, which forwards to the gallery and ships compiled (no Babel, no Tailwind browser build)
- `scripts/formic_check.py`, `scripts/compose_check.py`: the two gates users run on their own `src/`
- `cli/`: the `formicai` npm package. The word "shadcn" never appears in what it prints, in its README or in the skill
- `CHANGELOG.md`: one entry per release. `version` in `package.json` and `FORMIC_VERSION` in `preview.html` agree **[gate]**
