# Changelog

Formic is vendored, so a version is the state of `main` you copied. `src/formic/VERSION` in an app records which one; re-running the installer moves it forward. Versions follow semver: while 0.x, a minor bump can change an API.

## Unreleased

### Added

- **A new look, `look: "bold"`:** white cards on a soft grey page, one card painted in your colour, patterns for the quiet parts of a chart, large light figures and softer corners. `mood` says where the colour goes and `pattern` how the rest is drawn. An app that does not set it keeps its look.
- **Dashboards that do not look alike.** `guides/variety.md` has an AI run `scripts/pick_look.py`, which picks the colour, font, menu, background, pattern and layout from the app's subject and name (20 subjects in `guides/looks.json`). An app keeps its look on every page.
- The customizer has a Look topic: the look, where the colour goes and the pattern in charts, plus a top menu in Navigation. The gallery opens in the bold look, with a switch back to the classic one, and has five new pages.
- `compose_check.py` counts the level of a first screen: four kinds of card or more, one painted card, no table.
- Components: `TopNav` (`sidebar: "top"`), `DayPlan`, `Board`, `PickList`, `LevelTile`, `Funnel`, and `HeatGrid` in `charts`.
- Components for money: `BankCards`, payment cards drawn as real ones; `Money` and `MoneyList`; `QuickActions`; `FlowBars`, in and out by day; `RulerBar`, a target on a scale. `Gauge` has `shape="half"`, and `useScrub` in `hooks.ts` reads a long chart by pointer or arrow keys.
- **Depth, `depth: "layered"`:** with the bold look, a page built in layers: a soft light behind it, cards in two surfaces, a gradient on the card that leads, wide shadows. Flat stays the default, the customizer has the choice under Look, and `pick_look.py` gives it only to products it suits.
- Charts: `GlowArea`, `BandChart`, `BlockBars`, `DotGrid`, and `Gauge` with `shape="fan"`. `Panel` has `icon` and `tone="deep"`; `AppShell` has `profile="name"` and `menuCard`.
- `Tooltip` has `side="right"`, and every tooltip is centred over its button.
- `Panel` has `tone` and `onOpen`; `Tabs` has `variant="pill"`.
- "Buy me a coffee" is a button with its words, in the top bar of the gallery and Ready UI, and in the menu on a phone.
- Ready UI has the new look, light and dark, and four more pieces, each as React, HTML and an AI prompt, with no packages: `VoiceRoom`, a pill of people that opens into a call card; `CardDeck`, a fan of cards that turns; `SpotlightRow`, a row of photos where the middle one grows into a card; `ScatterHero`, a pile of cards that opens around the headline as you scroll. One search in the top bar finds them. The photos are real places in Ethiopia, each free to use and credited in `assets/places/CREDITS.txt`.
- **Motion for each place.** `guides/motion.md` tells an AI what to move, when and for how long, in three groups that never mix: UI interaction, dashboard and landing page. No library is needed.
- Classes in `tokens.css`: `motion-enter`, `motion-from-right` and `motion-swap` for apps; `motion-line`, `motion-uncover`, `motion-reveal`, `motion-parallax`, `motion-tilt` and `motion-zoom` for landing pages.
- `useMorph` in `hooks.ts`: a card opens into its detail, and a chart zooms into the bar you press. `BarChart` has `onSelect` for it.
- `usePresence` in `hooks.ts`: an exit for a layer you build.
- Tokens: `--ease-move`, `--duration-quick`, `--duration-draw`, `--stagger` and `--shift`.
- `formic_check.py` refuses landing page motion in a file that mounts `AppShell`.

### Changed

- `AppShell` with an `inset` or `edge` rail and your own `sections` no longer shows the demo's New project button and row menus, and shows a search box only with `onSearch` or more than seven pages.
- `Tabs`: the chosen tab keeps the same room on all four sides, whatever padding its list has, and with the bold look it shows on every surface. `ScatterChart` draws smaller dots when there are more than twelve without a size.
- Small changes in every look: menu icons are 18px, three figures in a `StatStrip` sit side by side sooner, a donut's list has more room, and `BarChart` writes its values with your `format`.
- `AppShell`: a new page starts at its top, and the demo person no longer shows in an app with its own menu.
- `ProjectSidebar` starts closed on a phone, and closes after you choose a page. Its search box filters the rows by itself when you give no `search`.
- The label over a chart has more room, softer corners and stands out in dark mode.
- `Modal` and `Drawer` fade or slide away when they close, instead of vanishing. A closed one stays in the page for 150ms, so a test that checks it is gone has to wait for that.

### Fixed

- `BarChart` writes a value below zero at its bar. On a phone, `TopBar` shortens a long title instead of pushing the buttons away. An `accent` button on a card painted in your colour is dark there, so it shows.
- In the bold look, light, the chosen tab shows on the grey page: it is white there, and grey on a white card.
- In the bold look, text and icons keep their distance from the round corners: tables, accordions, code blocks, cards with rows, lists and chat panels have more room inside, and an open accordion item or any other control taller than one line has the corners of a card. The corners themselves and the classic look are unchanged.
- The gallery, the customizer and Ready UI always open with their styling. They were compiled in the visitor's browser, and a cached visit could stop that halfway; they now ship compiled, with every script from Formic's own site, and show a Reload button if a file does not arrive.
- `AppShell` no longer brings back an old light or dark choice when your app sets `theme` itself.
- With reduced motion on, staggered items appear together. They used to pop in one by one, because delays were kept.

## 0.6.1 · 2026-12-25

### Changed

- **Lighter rules for AI tools.** An AI used to read about 14,200 words before it built a screen, because the skill repeated most of `AGENTS.md`. It now reads about 3,900. The rules are the same ones, each said once. To get them in an existing app, run `npx formicai@latest update`; a file you edited is shown as a diff and kept unless you say otherwise.
- Detail an AI needs only sometimes is in three guides, installed at `src/formic/guides/`: `components.md` (props), `config.md` (colour, font, corners and the other choices) and `migrating.md` (moving an existing app to Formic).
- The Formic notes that `formicai init` writes for Claude Code, Cursor and Copilot are shorter and point to `AGENTS.md`. Notes already in your app stay as they are.
- The skill works without a project: the downloadable `.skill` file and `npx skills add` now carry `AGENTS.md` and the guides.

### Fixed

- The rules disagreed in a few places, and now say one thing: a brand colour is a change to `formic.config.json` (setting it with `set_accent.py` alone was undone by the next update), a button's icon goes in the `icon` prop, and a page that stands alone has no sidebar.
- `AGENTS.md` says which file holds which component, so `npx formicai add` and `docs` are asked for `charts` or `stat-card` instead of a name they do not know.

### Site

- Quick Setup has the video tutorial, played in the page, under Install and run; a button beside the Components title leads to it. YouTube loads only when play is pressed; Privacy and Cookies say so.
- Controls start open where they sit beside the content (1280px and wider), and stay hidden once hidden.

## 0.6.0 · 2026-12-24

### Breaking

- Removed three components that repeated another: `ToolChips` (use `ToolCalls`), `ContextCards` (use `Sources`) and `SearchList` (use `CommandPalette`). A copy already in your app keeps working; it just gets no more updates. Run `npx formicai@latest update`: older versions of the command stop when they meet a component that is gone.

### Added

- `sidebarLines` in `formic.config.json`: `false` removes every line the sidebar and the `TopBar` draw.
- `.nested-corner` in `tokens.css`: concentric corners. A row or button inside a rounded, padded container gets inner = outer − border − padding, never below half the outer radius, at every radius and size setting.

### Fixed

- Controls inside a `corner-tight` container take its plain arc, so the gap stays even all the way round the corner.
- `size` now reaches the whole page: the sidebars keep their width instead of taking the room, and chart heights grow with the rest.
- Palettes now tint the sidebar too. Every palette except `paper` left it plain grey beside a tinted page; custom palettes as well.
- `TopBar`: every control is 40px, including the rail's collapse button and the theme switch in the slim strip, and the account avatar is the button itself instead of a box in a box. `AppSidebar` draws no empty strip at its foot when it has no account row.
- AppShell: the page title keeps its top padding (the hidden sticky bar was cancelling it).
- `PromptBar` could switch between its one-line and two-line layouts without end and crash the page when the two measured differently, for example while styles were still loading.
- `corners: "round"` now reaches buttons and cards, and tooltip text colours apply everywhere. A comment had been pasted into the middle of that rule in `tokens.css`.

### Changed

- **AI tools build what was asked, at the size it was asked.** One chart, or options for one chart, is now a plain page with no sidebar, tiles or extra panels. The brief gains a `Size` line (piece, page or app), and `compose_check` fails a sidebar the request does not call for. A page of yours with a sidebar needs `Size: app` or `Size: page` in its brief the next time you commit it.
- New apps no longer show the "Make it yours" card in the corner of every page; the link is on the welcome page. An older app can delete `src/CustomizeNudge.tsx` and its two lines in `src/main.tsx`.
- Setup needs no prompt. Run `npx formicai init` in an empty folder (the app takes its name) or an existing project, then ask your AI tool in your own words; the welcome page and the installer no longer hand out test prompts.
- `Chip` sizes are 24, 28 and 32px (were 20, 24, 28), and `sm` and `md` use 14px text. Tags in `TagInput` and citation numbers grew with them.
- **A mostly borderless look.** Cards, panels, tables, quiet buttons and fields are told apart by a soft fill instead of a line, in both modes and every palette. A container with no fill of its own draws a very light line (new token `--line-soft`, `border-line-soft`). Fields show a line only when focused (`--ink`) or invalid (`--red`). Menus, dialogs, checkboxes, switches and row dividers keep theirs. It comes from the classes you already use: `bg-surface shadow-card`, `bg-surface shadow-btn` and `.primitive-field`. If you copied field classes into your own code, change `border-line bg-field` to `border-transparent bg-surface`; on your own filled cards, replace `border border-line` with `shadow-card`.
- `Button`: `outline` now looks the same as `secondary`, since only a line told them apart. The name still works.
- **Visible edges on checkboxes, switches and slider thumbs.** A new token, `--line-control`, draws them at 3:1 or better in both modes and all palettes. `--line` is one step stronger. The inline answer fields in `ApprovalCard` and `ApprovalFlow` are real fields now, and `InputGroup` shows focus and errors on its own edge.
- `TagInput`: tags inside the field are fill only, no outline (`Chip` has a new `plain` tone for this).
- **Fields are 40px high by default** (were 36): `Input`, `Select`, `Combobox`, `DatePicker`, `DateRangePicker`, `TagInput`, `InputCopy` and `ModelSelector` at `md`. Buttons share the scale, so a default button is 40 too and `lg` is 44; `TopBar` controls and `FilterBar`'s Clear follow. The hex box in `ColorPicker`, the searches in `SidebarNav` and `ProjectSidebar`, and the typed answers in `AskUserQuestions`, `ApprovalCard` and `ApprovalFlow` are 40 too. `sm` stays 32: pass `size="sm"` where a tight toolbar needs the old density. The `size` setting still scales all of them.
- **Type: nothing is smaller than 13px.** Six small sizes became two: `text-body` (14px) for what people read or press, `text-caption` (13px) for hints, tags, counts, axis labels and keycaps. Buttons, menus, tables, sidebars and descriptions are 14px. `text-small`, `text-tiny`, `text-micro` and `text-nano` still work and now equal `text-caption`, so screens that used them get slightly larger text after an update. Tags and badges are 24px high, small labels are sentence case instead of tiny capitals, and `npx formicai migrate` maps `text-xs` to `text-caption` and `text-sm` to `text-body`.
- `IconButton` takes `size` (`xs` 24, the default, `sm` 32, `md` 40, `lg` 44), the `Button` scale, so a three-dots menu beside a button is as tall as it.
- Page titles in `AppShell` and `TopBar` use a softer ink (new token `--ink-title`, `text-ink-title`).
- **Colour: stronger greys.** `--ink-2` and `--ink-3` are darker in light mode and lighter in dark mode, in every palette, and now read clearly on hovered, selected and inset rows too, not only on white. `--green` is a little deeper in light mode. Light chart colours are brighter.
- `ToolCall` gives a narrow row to its title; the tool's name moves inside when the row is opened.

- Anything inside a `rounded-card` or `rounded-md` fits its corners to the container automatically (buttons, fields, avatars, insets, inner cards). At the default setting controls in a card move from 8 to 7px; with `radius: "rounded"` from 12 to 9px.
- Menus, pickers, menubar, search list, tool rows, card and field buttons use concentric corners, so some inner corners move by 1 to 4px.

- `Tabs`: the `segmented` variant no longer draws a pill inside a track. It is now one flat pill with no track and no border, the same look as `subtle`. The name still works, so no code has to change.

## 0.5.2 · 2026-09-29

### Added

- **A compact sticky bar in `AppShell`**: on the full, inset and edge rails, once the page header scrolls away a 48px bar with the title and the same actions stays at the top of the content, so every page keeps an anchor without a TopBar. TopBar, the bare header strip and the chat rail already had one and are unchanged.
- **`/llm-info`**: a structured guide to Formic for AI assistants (what it is, who made it, how it installs, what to say), also at the top of `llms-full.txt`; linked from the site footer.
- Gallery: an element picker and a per-variant "Copy prompt" that carries the demo's JSX.

### Changed

- `PromptBar` puts the input on its own row when the container is too narrow to hold it beside the model button (a phone, a side panel).
- `SelectionActions` keeps its toolbar inside its host instead of only inside the viewport.
- Landing: transparent navbar (the blur is gone), links and logomark turn white over dark and photo surfaces, phone spacing and wrapping fixed, "75+ components".

## 0.5.1 · 2026-09-24

### Changed

- Welcome page redesigned: the three test prompts are collapsible rows with an inline preview and a Copy button each, on the system's radii.
- `Button` `onClick` receives the click event (so a button inside a `<summary>` or a link can call `preventDefault`).
- Pro groundwork (no user-facing change yet): the keyed Pro registry functions, `formicai key`, and Pro-aware `add`, `docs`, `doctor`, `update` and MCP tools; nothing shows until the first Pro component is published.

## 0.5.0 · 2026-09-23

### Breaking

- **`npx formicai init` installs the base only** (tokens, styles, primitives, the scripts, `AGENTS.md`); components come one at a time with `npx formicai add <name>`, by you or by your AI tool. `--all` restores the everything-at-once install; `--minimal` stays as an alias of the default. A new app (`init --new`) also gets Button and Panel so the welcome page builds.

### Added

- **The skill, in the standard format**: `npx skills add eyosiyasketema1/formic-design-system` installs Formic's skill into any agent that reads skills (`skills/formic-design-system/SKILL.md`, mirrored from `skill/SKILL.md`; the gate checks). It teaches the commands and the rule that makes the base-only install safe: when a component is not in `src/formic/components`, run `npx formicai add <name>`, never write a stand-in. The same rule is in AGENTS.md, the three test prompts and the CLAUDE.md, Cursor and Copilot files `init` writes.
- **`npx formicai mcp`**: an MCP server (JSON-RPC over stdio, no dependencies) with six tools: list_components, component_docs, add_component, inventory, doctor, gates. `init` registers it in `.mcp.json` and `.cursor/mcp.json` (`--no-mcp` skips; `formicai mcp install` does it later), so Claude Code, Cursor and Codex add a component the moment a screen needs it.
- **`npx formicai docs [<name>]`**: a component's props parsed from its source (unions resolved, defaults, doc comments), its dependencies and a one-line example; works before the component is installed. Without a name, every component with its description.
- **Preset codes**: the customizer shows `npx formicai init --preset <code>` beside the copy block, one string carrying every changed choice (base64url of the changed keys, no server); `formicai preset` prints a project's code.

### Changed

- Landing, README, AGENTS.md and llms files describe the base-only default and `--all`.

## 0.4.0 · 2026-09-22

### Added

- **`npx formicai`, the command line** (npm package `formicai`, no dependencies, Node 20+): `init` (an existing project, or `--new <dir>` for a Vite + React + Tailwind v4 app; `--minimal` for the base only; `--eslint-ignore`; `--dry-run`), `add <name…>` (one component and only what it needs, typo suggestions, `--dry-run`, `--overwrite`), `update` (a sha256 lock tells your edits from upstream changes; diffs shown, edited files kept unless `--force`), `doctor` (one line per check and the exact fix for every ✗), `gates`, `inventory`, `scope add | remove | list`, `migrate <file…>`. It writes `components.json` with the `@formic` registry and a `formic` section in `package.json` (`dir`, `srcDir`, `scope`, `legacy`).
- **The registry**: one JSON per component, built from the sources by `scripts/build_registry.py` (imports become dependencies) and served at `https://formicai.dev/r/<name>.json` with `registry.json` as the index; the gate refuses a stale registry or an undeclared import.
- **Existing projects**: `init` marks the app's source as legacy; the gates, the pre-commit hook and the inventory leave legacy folders alone until `formicai scope add <folder>` moves them into scope. `formicai migrate` runs the mechanical codemods (Tailwind palette classes to tokens, off-scale type, radii and shadows to the scale, raw buttons and inputs to `Button`, `Field` and `Input`, lucide icons to `Icon`) and leaves a `formic-todo` wherever it cannot decide. `doctor` notes a second UI kit (icon set, component or chart library, `components/ui`, colours in `tailwind.config`) with its next step.
- **Proof for migrations**: `scripts/visual_check.sh <app> before | after | compare` screenshots every route at two viewports in light and dark and compares pixels, with an HTML report.
- **CI**: an install matrix (three fixture projects on Ubuntu and macOS, through the CLI and the older install script), a CLI smoke test, and a publish workflow that pushes the CLI to npm on every GitHub release.
- Gates: `formic_check.py --inventory`, `--scope`, `--legacy`, `--config=package.json`; the hook checks only the files being committed.

### Changed

- The install command on the site, in the README, AGENTS.md and the skill is `npx formicai init`; `install.sh` keeps working for the old link.
- The installer (both paths) installs the DiceBear packages, detects `src/` or `app/` instead of assuming `src`, and prints the ESLint ignore to add; the scaffold's `vite.config.ts` resolves the `@` alias its `tsconfig.json` declares.
- AGENTS.md: "Migrating an existing app" rewritten around the commands, with the order (shell first, app kept in light mode until then) and why.
- Removed the dangling `eslint-disable react-hooks/*` comments in components (they error on a host without that plugin).

## 0.3.0 · 2026-09-20

### Breaking

- **Nothing moves on its own.** `PromptBar`, `ThinkingState`, `TaskRows` and `ToolChips` no longer run their gallery walkthroughs by default: menus stay closed, traces show as finished, statuses stay what the row says, rows are all there. Pass `demo` to get the old self-running behaviour (the gallery does); an app never should. `ThinkingState` gains `working` and `expanded` so the real state is a prop.
- Content layout defaults to `full`; `compact` and `medium` are the opt-ins.

### Added

- `Button` `icon` / `iconEnd` take an icon name as well as an element (`icon="plus"`), so a name can never land in the label as text.
- Installer: `FORMIC_BRANCH=staging` installs the staging branch, to try what staging.formicai.dev shows before it is released.
- `AppShell rail="chat"`: the chat rail (`SidebarNav`) with the conversation's title strip beside it, for chat and agent pages; `chat={{ recents, onNewChat, onPick }}` fills it. `SidebarNav` takes `theme` / `onTheme` and shows the switch above the account row.
- Installer: three labelled test prompts on the welcome page (a dashboard, a course registration form, a settings page); the customize nudge is mounted from `main.tsx` and appears on every page the AI tool builds.
- AGENTS.md: which rail a page gets by its kind, how an agent screen is composed (the thread is the spine, a second pane only for a result), and the rule that nothing runs on its own.
- `CardMedia` `aspect="banner"`: a 4:1 header image above a form or a page, beside the 16:9 default.
- `ThinkingState` `working` and `expanded` props; `SidebarNav` `theme` / `onTheme` above the account row.
- Existing apps: AGENTS.md "Migrating an existing app", `formic_check.py --inventory` (every UI file, worst first), and the installer prints the migration prompt and the inventory instead of a dashboard prompt when the project already has pages.
- Installer: the scaffold's `vite.config.ts` resolves the `@` alias `tsconfig.json` already declared, so `@/formic/...` imports build; the customize nudge is mounted from `main.tsx` and survives whatever the AI tool does to `App.tsx`; the gate parses every file the scaffold writes.
- Customizer: the copy block keeps every key touched in the session even when it is back on its default, so "back to full" produces a line; Copy all still hands over everything.
- Tokens: browser autofill is repainted with the field and ink tokens, so an autofilled input no longer turns white in dark mode.
- Landing: precompiled CSS and JS (21 MB to 1.2 MB), WebP images, 3D on demand, GSAP hero and statement motion, FAQ and legal modals, Formic Pro waitlist (`/api/waitlist`, `/api/unsubscribe`, `scripts/announce.py`), SEO and AI-search files (`robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, IndexNow, JSON-LD), Vercel Web Analytics, security headers.
- Repo: `staging` branch deploys to staging.formicai.dev and is the only branch that reaches `main` (CI enforces it); build tools install per platform under `.build/`.

### Changed

- Demo content: `ChatApp`, `Markdown`, `CodeBlock`, `Accordion`, `Tabs`, `Select`, `Breadcrumbs`, `Menubar`, `DropdownMenu`, `Sources`, `RecommendationCard` and `PromptBar` attachments now live in Formic Studio's world.

## 0.2.0 · 2026-09-10

### Breaking

- **Icons come from Phosphor** (`@phosphor-icons/react`), no longer Tabler. The `Icon` API is unchanged (`name`, `size`, `strokeWidth`); `strokeWidth` now picks a Phosphor weight (2 and up bold, under 2 regular) and a new `weight="fill"` gives a solid glyph. Apps: `npm install @phosphor-icons/react` and drop `@tabler/icons-react`, or re-run the installer. Icon names are the same; a project that imported Tabler directly (against the rules) has to move to `<Icon name=…/>`.
- `BrandIcon` draws from Phosphor's logo set: 63 marks, 23 new (Linux, Dropbox, Outlook, Excel, Word, PowerPoint, Twitter, Messenger, WeChat, Skype, Steam, Patreon, Stack Overflow, CodePen, CodeSandbox, Replit, Dev.to, Tumblr, App Store, Angular, Markdown, Coda, Linktree) and 41 removed that Phosphor does not draw (Vercel, AWS, Azure, Docker, Firebase, Supabase, Gmail, Zoom, Trello, Asana, Airtable, WordPress, Webflow, Adobe, Visa, Mastercard, Vue, React, Next.js, Tailwind, TypeScript, JavaScript, Python, PHP, Laravel, Git, Bitbucket, Ubuntu, Office, OneDrive, Google Analytics, Samsung Pass, Tesla, Uber, Airbnb, Booking, Tripadvisor, Vimeo, Netflix, Disney, GitHub Copilot). Every removed one still exists as a full-colour `BrandLogo`.
- `CodeBlock` no longer caps its own width at 420px; it fills its column like `Terminal`. Wrap it if you relied on the cap.

### Added

- Agent surfaces: `ToolCall` + `ToolCalls`, `Terminal`, `FileTree`, `SplitPane`, `ImageResult` + `ImageResults`, `ContextMeter`, `ModelSelector`, `CommandPalette` (the gallery search runs on it), `Sources` + `InlineCitation` (rebuilt on primitives), `NotificationList`.
- Forms: `Combobox`, `TagInput`; `EmptyState` with four kinds, used by `DataTable` by default.
- Shell: `AppShell` mounts the rail named in `formic.config.json` (full, inset, edge, topbar); `TopBar`.
- Config: radius by pixel (0–32) with `corners` smooth or round, `controls` pill, type size base/lg/xl, layout compact/medium/full, font from 25 approved faces, five more palettes and a custom palette derived from any colour.
- Gates for apps: `scripts/formic_check.py` (refuses generic UI) and `scripts/compose_check.py` (judges what is on the screen); `npm run formic` and a pre-commit hook, installed by the installer.
- Installer: scaffolds a Vite + React + Tailwind v4 app in place when there is no `package.json`, writes a welcome page with the test prompt, a customize dock, and the rule files for Claude Code, Cursor, Copilot, Codex and any tool that reads `AGENTS.md`.
- Primitives: `OptionRow`, `IconTile` sizes, `formatDuration`, `Shortcut`, `useWidth`.
- Gallery: theme follows the system until chosen, customizer remembers choices, ⌘K search, play-again on moving demos, favicon; each page has a copyable prompt for your AI tool.
- Chart tooltips read the tooltip's own foreground tokens, so their labels are legible in light mode.
- Config: `cardRadius` gives cards and panels a corner of their own; the customizer sets buttons and cards on two sliders with a Pill switch; avatars follow the control radius through `--radius-avatar` (square on sharp, a circle on pill).
- `AppShell` manages the theme itself when the app does not, and the full rail carries the theme switch beside the profile; a `useTheme` hook in `hooks.ts`.
- The installer's `apply_config.py` runs on Python 3.9 again.

### Removed

- `Flowchart`.

## 0.1.0 · 2026-08-20

First public state: tokens, ten palettes × light/dark, the conversation set (ChatThread, PromptBar, StreamingText, ThinkingState, ToolChips, ApprovalCard, Markdown, CodeBlock), forms, overlays, dashboard charts and tables, the gallery at formicai.dev/preview.html, the customizer, and the one-command installer.
