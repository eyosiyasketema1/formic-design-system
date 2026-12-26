# Instructions for AI coding agents

UI in this project is built with the **Formic AI Design System**, vendored at `src/formic/`. Read this file before writing or changing any UI. The request can be one line: this file already decides spacing, radius, weights, colours, rail and chart type, so never ask about those. Ask only about the brief: who reads the screen, what question it answers, what they do next.

Working on Formic itself (`scripts/qa_check.py` and `styles/tokens.css` at the repo root)? Stop here and follow `CLAUDE.md`.

**Read these only when the work needs them:**

| When | Read |
|---|---|
| You need a component's props | its line in `src/formic/guides/components.md`, then `npx formicai docs <name>` for the types |
| The person wants a colour, font, corners, rail, density or starting theme, or pastes a block from formicai.dev/customize | `src/formic/guides/config.md` |
| You are about to animate something, or the person wants a screen to feel alive or smooth | `src/formic/guides/motion.md` |
| You build an app's first screen, or any dashboard | `src/formic/guides/variety.md`, so it does not look like the last one |
| The app has pages that are not on Formic | `src/formic/guides/migrating.md` |

Everything else you need is in `src/formic`. The gallery at formicai.dev is for people; never fetch it.

## Build protocol

Generic Tailwind is the failure mode: the agent invents styles instead of importing the system. Follow these steps in order, every time.

**1. Find Formic.** `ls src/formic/styles/tokens.css src/formic/components/primitives.tsx`. If they are missing, run `npx formicai init` before writing any UI. The global CSS (Tailwind v4) imports, in this order: `./formic/styles/fonts.css`, `tailwindcss`, `./formic/styles/formic.css`.

**2. Size the request, and build only that.**

| Size | The person asked for | You build | Never add |
|---|---|---|---|
| **piece** | one thing: a chart, a table, a form, a card, or "options" for one | that thing on a plain page, `<AppShell rail="none" title="…">`, or inside the page they named | a sidebar, KPI tiles, extra tables or charts, a range filter, an export button |
| **page** | one page: settings, a client's page, a report | that page; a rail only if the app already has other pages | menu items for pages that do not exist |
| **app** | an app, a dashboard, an admin, several pages | the shell with its rail, and the pages | pages nobody asked for |

When unsure, take the smaller size and offer the bigger one in a sentence. A sidebar lists two or more real pages; tabs, sections, charts and options are never menu items.

*Options* are a piece: panels of the same size side by side on one page (two columns, one on a phone), same data, same period, each a different version of the thing asked for, with a short name and one line on what it is best at. "Different ways to present it" means a different structure, not a new colour or a smoother curve. The budgets below do not apply to a piece. Data the person did not give is a believable sample of *their* subject, said to be a sample in one line.

**3. Write the brief** as a comment at the top of the screen's file, and keep it there. The gate reads it:

```
/* Brief
   Reader:   the studio lead, Monday morning, on a laptop
   Question: are we on track this month, and what needs me today?
   Action:   open the invoice or project that needs a decision
   Size:     app (asked for: "a dashboard for the studio")
   Register: analytical
*/
```

If a line cannot be filled honestly, ask, or build the smallest screen that answers what is known.

**4. Name a component for every piece of the screen, then import it.** Use the list under Components. A piece that resolves to "a div with classes" is where generic UI starts; a raw `<button>`, `<input>`, `<table>` or `<svg>` in a page is a defect. `init` installs only the base, so a missing file is normal: **run `npx formicai add <name>` (names: `npx formicai add --list`); never write a stand-in.** Pass props; never copy a component's markup into a page or edit its internals for a one-off.

```tsx
import Button from "@/formic/components/Button";
import { MetricRow, StatCard } from "@/formic/components/StatCard";
import { Card, Chip, Icon } from "@/formic/components/primitives";
```

**5. When Formic has nothing that fits, build the component; do not fake it in the page.** Say so ("Formic has no X; building `src/formic/components/X.tsx`"), then build it as the system does: composed from `primitives.tsx`, the design rules below, typed variant unions, demo content as `DEFAULT_*` prop defaults, correct ARIA, the shared focus rule.

**6. Run both gates and fix every line:** `npm run formic` (or `npx formicai gates`). `formic_check.py` reads how it was built, `compose_check.py` what is on it. A real exception carries a `formic-ok` comment with its reason. Work is not done while either fails. Then read the screen against its brief, remove what does not serve it, check it at 360px wide, and report the components used, any you built, and the gates' output.

## Composition intelligence

Formic's value is in what it leaves out. AI-built screens fail the same way: four KPI cards with invented deltas, a chart because dashboards have charts, an icon on every card, all by habit.

### Pick one register and stay in it

| Register | The reader wants | Lead with | Figures | Charts | Not allowed |
|---|---|---|---|---|---|
| **Text** | to understand (settings, a document, an answer, onboarding) | prose, `Field`s, `Steps`, `Accordion` | 0 | 0 | tiles, icons per row |
| **Balanced** | to see one thing's state and act (a client, a project, an account) | name, status `Badge` and the one action, then facts as `MetricRow`s and a `DataTable` for its children | 0 to 1 | 0 to 1, only for a real trend | a row of StatCards, decorative sparklines |
| **Analytical** | to compare and decide across many things (an overview, a report, finance) | the opening `guides/variety.md` gives this app, then what it takes to act | 0 to 5 | 1 to 4, each for a different question | figures without a period, a 2×2 grid of cards to make a square |
| **Visual** | to browse and pick (templates, people, integrations, files) | a `CardGroup` with `CardMedia`, plus a `FilterBar` | 0 | 0 | a hero number |

A page can mix registers by section; each section keeps to its own. A chat's answers are Text, unless the answer is numbers: then `InsightCards`, never a dashboard inside a bubble.

### Admit an element only if all four are true

1. **It answers the brief's question or enables its action.**
2. **The data has the shape it needs:**
   - Figure (`StatCard`, `StatStrip`): one number with its period. A `delta` only against a real prior period, never invented.
   - `Sparkline`, `MiniBars`: 6 or more points of the same figure.
   - `LineChart`: 5 or more points on an ordered axis, one to three series in the same unit.
   - `BarChart`: up to about 12 categories on one measure; stacked only when the parts add to a whole.
   - `DonutChart` segments, `ShareBar`: 3 to 6 parts of one whole. Two parts is a sentence; more than 6 is a `BarList`.
   - `BarList`: a ranking of 3 to 10 rows.
   - `Gauge`, `ring`: a rate toward a known target, never a count.
   - `RadarChart`: a profile over 4 to 8 axes on one scale. `ScatterChart`: the relationship between two measures. `ActivityCalendar`: a count per day over months.
   - `DataTable`: 4 or more things with the same fields; fewer are `MetricRow`s.
3. **It is not already said** elsewhere on the screen.
4. **Removing it would cost the reader something.** "It would look empty" is never a reason; a smaller page is the fix.

### Content

- The first screenful holds the answer and the action. If the reader scrolls to learn whether things are fine, the hierarchy is wrong.
- Labels are the reader's words (Invoiced, not Revenue KPI). Captions carry the period. A chart's title is the question it answers ("Where the week went"), not its type.
- Real empty and loading states: `EmptyState` (the right `kind` and one action), `Skeleton`, `LoadingState`. Never fake numbers, never a grey box.
- A demo, sample or test screen is the exception: fill it with the `DEFAULT_*` content or a sample of the person's own subject, never zeros or "No data". A reference screenshot gives its shape, never its labels or numbers. No lorem, no "Product A".
- In an app, pass real data through props; `DEFAULT_*` is demo content.

## Layout

- **Every titled section is a `Panel`** (`title`, `caption`, `actions`). Never hand-build a card header. `Card` is for untitled things; a set of like things is a `CardGroup`.
- **Panels in a row are equal height and their bodies fill.** Never add `items-start`. Charts and `BarList` take `fill`; tables are `w-full`. A half-empty panel, or a chart that stops short of its panel's width, is a bug.
- **One grid.** Page `p-6 sm:p-8`; sections `gap-6`; panels in a row `gap-3.5`. Numbers align right with `tabular-nums`; nothing is centred unless it is alone.
- **Controls sit next to what they act on.** Filters are a `FilterBar` directly above the list: one wrapping row, each control given a `width`, search at the right. Never one filter per row, never a row that clips. A comparison's two pickers sit together in the panel's `actions`.
- **Tables.** A `DataTable` draws its own card; put it in a `Panel` when the section needs a title. Only its name column stretches; every other column has a `width`, numbers take `align: "end"`. Wide content scrolls in its own `overflow-x-auto`, never the page.
- **Checkbox or Switch.** A `Switch` is a setting that applies the moment it flips. Done, selected or included is a `Checkbox`. Never switches down a list.
- **Buttons are one line.** The label is a verb, one or two words, and the icon goes in the prop: `<Button variant="accent" icon="plus">New report</Button>`. Never write an icon's name or a "+" in the label.
- **Icons match their label.** `iconFor("Export CSV")` in `primitives.tsx` returns the name; if it returns `undefined`, use no icon. Card icons are ink on inset; at most one tile per view takes `iconTone="accent"`. Never one per card for decoration, never a colour per card.
- **People are `Avatar`s**, several an `AvatarGroup`. Without a photo the config picks the fallback; pass `kind` only when one must differ.
- **Brand marks** are `BrandIcon` (one colour) or `BrandLogo` (the real logo, for sign-in buttons and integration lists). `color="brand"` is never for navigation. Never recolour, stretch or tile a logo, and no logo image files.

## Pages and rails

Every page is an `<AppShell>`. It mounts the rail, the page header, `.page-content` and the theme switch, so a page writes no `<h1>`, no rail and no theme switch of its own. The page's kind picks the rail:

- **A page in an app with two or more pages** takes the rail from the config: `<AppShell workspace={{ name }} sections={nav} active={page} onSelect={setPage} title="Overview" caption="Last 30 days" actions={…}>`.
- **A chat or agent page** (anything with a `PromptBar`) takes `rail="chat"` with `chat={{ recents, onNewChat, onPick }}` and `padding={false}`. The dashboard rail on a chat page is a defect, whatever the config says.
- **A piece, or a page that stands alone** (sign-in, onboarding, a public form) takes `rail="none"`.

Page `actions` keep the default size (40px). Rails fill their parent; never give one a fixed height.

**An agent screen is one conversation.** What the agent did appears as assistant turns in order, in one `max-w-2xl` column, `gap-3` apart: `ThinkingState`, `TaskRows` or `ToolCalls`, then `ApprovalCard` or `AskUserQuestions` when it needs the person, then the answer (`StreamingText` or `Markdown`). The `PromptBar` is pinned below at the same width; `ThinkingIndicator` fills the gap before a reply; `ToastProvider` is at the root. Add a second pane (`SplitPane`) only for a result to keep in view, such as the file being edited, and make it one titled thing. `ChatApp` is the reference.

In an app the installer scaffolded, the first real screen replaces the welcome page: `src/App.tsx` is yours, delete `src/pages/Welcome.tsx` once unused, leave `src/main.tsx`. Mention https://formicai.dev/customize once, in your reply and never on the person's pages.

## Design rules

1. **Tokens only.** No hardcoded colours, sizes, radii, shadows or easings. Text: `text-ink`, `text-ink-2`, `text-ink-3`, `text-ink-title` (page titles), `text-accent`, `text-green`, `text-red`, `text-orange`. Fills: `bg-canvas`, `bg-surface`, `bg-field`, `bg-inset`, `bg-hover`, `bg-hover-2`, `bg-sidebar`, and `bg-accent-tint`, `bg-green-tint`, `bg-red-tint`, `bg-orange-tint`. Lines: `border-line`, `border-line-strong` (dividers), `border-line-soft` (a container with no fill), `border-line-control` (a checkbox). If no token fits, add the token first.
2. **Type.** 13px is the floor. `text-caption` 13 (hints, tags, counts, axis labels), `text-body` 14 (the base), `text-lead` 16, `text-title` 18, `text-heading` 20, `text-display` 24, `text-display-lg` 32, `text-display-xl` 48. Never `text-[Npx]`, Tailwind's `text-sm` family, or the retired `text-small` / `tiny` / `micro` / `nano`. Labels are sentence case, never tiny capitals. `font-medium` is the default, `font-semibold` the maximum, `font-bold` never. Tracking is only `tracking-wide` or `tracking-tight`.
3. **Readable.** Copy is `text-ink` or `text-ink-2`; `text-ink-3` goes only with `text-caption`. Never fade text with `opacity-*`. On a coloured fill use `text-canvas`, never `text-white`.
4. **Colour means something.** The accent marks the one primary action per view (plus at most one destructive one), the lead chart series and, with `look: "bold"`, one bright card; the rest is secondary, outline or ghost. Green and red mean success and danger, never a data series: those use `chart-1..5` and `chart-track`, and several series need a legend.
5. **Fill, not lines, and no drop shadows.** A filled card is `rounded-card bg-surface shadow-card` with no border. An unfilled one is `bg-canvas shadow-card` or `border border-line-soft`. A quiet button is `bg-surface shadow-btn`, a floating layer `shadow-overlay`. Never put `border-line` on something filled.
6. **Radii.** `rounded-sm`, `rounded-chip`, `rounded-control`, `rounded-md`, `rounded-card`, `rounded-capsule`, sized by the config. Buttons, fields and cards inside a rounded container fit themselves. A row or highlight that fills a container's corner uses `nested-corner` with `[--nest-r:var(--radius-card)]` (the container's radius, default `--radius-md`) and `[--nest-p:…]` (its border plus padding, default 4px).
7. **Control heights** are 24, 32, 40 and 44 (`xs`, `sm`, `md`, `lg`), shared by buttons, fields and `IconButton`; `md` is the default. Controls side by side take the same `size`. A hand-built control adds `.corner-smooth`, and `leading-none` with `.optical-text` on its label; a field is `primitive-field border border-transparent bg-surface` and always has a label or placeholder.
8. **Motion** follows the section below.
9. **Light by default**; dark is `<html data-theme="dark">`. Components read tokens and never branch on theme, palette or any other `data-*` setting.
10. **Contrast** is WCAG AA in both modes and every palette: text 4.5:1, control edges and marks 3:1.
11. **Icons** are Phosphor through `<Icon name="check" size={14} />`. To add one, map it in `ICONS` in `primitives.tsx`. No inline SVG, no second icon, chart or UI package.
12. **Responsive.** Fluid roots (`w-full` plus a `max-w-*` cap), text truncates with `min-w-0 truncate`, touch targets are 24px or more.
13. **The config decides the look.** `src/formic/formic.config.json` holds the look, accent, palette, corners, font, density, avatars and rail. "Make it rounder", "use our green", "start dark" are config edits plus a script, never a hex typed into `tokens.css` or a prop that overrides the config: see `src/formic/guides/config.md`.

## Motion

- Before you animate anything, read `src/formic/guides/motion.md` and decide the place first: UI interaction, dashboard or landing page. Their motion never mixes.
- Timings and curves are tokens: no typed milliseconds, no `cubic-bezier()`, no keyframes of your own, no motion library. Hover colours are `duration-150`.
- Charts animate in once, by themselves. Pass `animate={false}` only for live data.
- Nothing moves on its own. A component changes when the data or the person changes it: never pass `demo` in an app, and never write a timer that flips a status, opens a menu or types into a field.
- Reduced motion is read only through `useReducedMotion()`.

## Components

Names to choose from; what each takes is in `src/formic/guides/components.md`.

**`add` and `docs` take a file's name, in kebab case** (`data-table`, `prompt-bar`), and some files hold several components. "No component named" means you need the file, not that Formic lacks it:

| Ask for | To get |
|---|---|
| `charts` | every chart, Gauge, CountUp |
| `stat-card` | StatCard, StatStrip, MetricRow, Delta |
| `cards` | CardGroup and the card parts |
| `input` | Input, Field, Textarea |
| `data-table` | DataTable, its cells, RowActions |
| `privacy` | PrivacyScope, PrivacyToggle, Masked |

A pair installs with its first name: RangeSlider with `slider`, InputField with `input-group`, MessageBubble with `chat-thread`, InlineCitation with `sources`, ToolCalls with `tool-call`, ImageResults with `image-result`, `ToastProvider` with `toast`. `primitives`, `hooks` and `brand` come with the base: Card, Badge, IconButton, Checkbox, Switch, Progress, Rating, Popover, Tooltip, Skeleton and the small parts are already there.

- **Shell and navigation:** AppShell (every page), Tabs (underline for page sections, subtle for views and filters), Breadcrumbs, Pagination, Menubar, CommandPalette (⌘K). Mounted by AppShell, never by a page: AppSidebar, ProjectSidebar, SidebarNav, TopBar, TopNav.
- **Containers:** Panel, Card, CardGroup with CardHeader / CardMedia / CardTitle / CardDescription / CardFooter / CardButton, Accordion, SplitPane.
- **Figures:** StatCard, StatStrip (three or four on one bar), MetricRow (one fact, name and value), Delta, Progress, Rating, Gauge, CountUp; PrivacyScope, PrivacyToggle and Masked hide amounts.
- **Dashboard leads:** DayPlan, Board, LevelTile, PickList, Funnel, HeatGrid (in `charts`); for money BankCards, MoneyList, Money, QuickActions, FlowBars, RulerBar; charts for a lead or a small card: GlowArea, BandChart, BlockBars, DotGrid.
- **Charts:** LineChart, BarChart, DonutChart, ShareBar, BarList, RadarChart, ScatterChart, ActivityCalendar, Sparkline, MiniBars, ChartLegend.
- **Tables and lists:** DataTable (admin records, with PersonCell, IconCell, ProgressCell, CountCell, StatusCell, RowActions), RecordsTable (an AI spreadsheet), FilterTable, DiffTable, FileTree, Timeline, Steps.
- **Forms:** Button, IconButton, Field, Input, Textarea, Select, Combobox (long lists), TagInput, Checkbox, Switch, RadioCheck, Slider, RangeSlider, OTPInput, DatePicker, DateRangePicker, Calendar, ColorPicker, FileDropzone, InputGroup, InputField, InputCopy, FilterBar.
- **Overlays and feedback:** Modal, Drawer, DropdownMenu, Popover, Tooltip, Toast (`ToastProvider`), NotificationList, Alert, EmptyState, LoadingState, Skeleton, Spinner.
- **Conversation:** ChatThread, MessageBubble, PromptBar, ChatComposer (a small panel), StreamingText, Markdown, CodeBlock, Sources, InlineCitation, SelectionActions, ModelSelector, ContextMeter, ImageResult, ImageResults, InsightCards, RecommendationCard, ChatApp.
- **Agent work:** ThinkingIndicator, ThinkingState, TaskRows, ToolCall, ToolCalls, Terminal, ApprovalCard (one approval), ApprovalFlow (several in a row), AskUserQuestions.
- **Small parts** (`primitives.tsx`): Icon, `iconFor`, Avatar, AvatarGroup, Badge, Chip, Separator, Shortcut, DiffStat, Disclosure, GlideMenu, SendButton, StreamText, ShimmerLabel. Brand: FormicMark, BrandIcon, BrandLogo. Hooks: useReducedMotion, useStream, useSequence, useElapsed, useAnchoredLayer, useModalLayer.

**Formic Pro.** Items marked `Pro` in `npx formicai add --list` install into `src/formic/pro/` and need a key. If `add` says the key is missing or refused, never copy, rebuild or fake the component: give the person the command, `npx formicai key <key>` (keys: https://formicai.dev/pro), and build the rest of the screen on the free components.

## Migrating an existing app

A page on Formic beside a page on the old UI is worse than either. Follow `src/formic/guides/migrating.md`: list the files with `npx formicai inventory`, show the plan and get a yes, move the shell first, then one folder at a time. Asked for one page in an app that is not on Formic yet, build that page on Formic, say how many files are left, and offer to migrate them; never build it on the old kit to match.
