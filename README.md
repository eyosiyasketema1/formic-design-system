# Formic AI Design System

A token-driven React + Tailwind v4 design system for AI product interfaces: chat threads, prompt bars, streaming text, tool calls, terminals, file trees, sources and citations, approval cards, and the whole app shell around them.

Formic AI Design System is an independent open-source project by Eyosiyas Ketema. It is not affiliated with, endorsed by or connected to Formic AI Ltd. (Toronto), Formic Technologies, Inc. or any other company using the name Formic. The name comes from the ant.

**[Live site](https://formicai.dev/)** · **[Component gallery](https://formicai.dev/preview.html)** · **[Changelog](CHANGELOG.md)**

- 75+ components, 10 palettes x light/dark, plus a custom palette from any colour
- The agent surface is first-class: ToolCall, Terminal, FileTree, SplitPane (chat and canvas), Sources + InlineCitation, ImageResult, ContextMeter, ModelSelector, CommandPalette, NotificationList, all on the same tokens as the buttons and tables around them
- `AppShell`: one component that mounts whichever rail `formic.config.json` names (full, inset, edge, topbar) with the page header and `.page-content`, so a config change moves the whole app
- Two gates for apps built on it: `scripts/formic_check.py` refuses generic UI (off-token colours, off-ramp type, drop shadows, raw buttons and tables, a second kit, a page importing nothing from the system) and `scripts/compose_check.py` judges what is on the screen
- Composition intelligence: a brief before every screen, four registers (text, balanced, analytical, visual), an admission test for every element, and `scripts/compose_check.py` to catch the tells (AGENTS.md → Composition intelligence)
- Tokens only: no hardcoded colors, sizes, radii, shadows, or easings
- WCAG AA verified by script across every mode and palette
- Flat elevation (soft fills instead of borders, no drop shadows)
- Motion by place: quiet for controls, staggered cards and zooming charts for dashboards, masks and parallax for landing pages, all on tokens and with no motion library (guides/motion.md)
- Two peer dependencies: React and Phosphor icons

---

## Install

Formic is vendored, not published to npm: you copy the files into your project and own them. The standard location is `src/formic/` (`styles/` + `components/`), which every instruction file and AI rule assumes.

### 1. One command (recommended)

**One command, inside your project folder.** In an empty folder it scaffolds a Vite + React + Tailwind v4 app with Formic wired in, a welcome page, and the files AI coding tools read; in an existing Tailwind v4 app it vendors the system into `src/formic/`, adds the CSS imports and the icon package, and writes the instruction files. Re-run to update; nothing to edit by hand.

```bash
npx formicai init && npm run dev
```

Then open that folder in your AI tool and say what you want to build, in your own words. The rules are already in the project. (To have the installer create the folder too: `npx formicai init --new <name>`.)

### 2. By hand

```bash
git clone --depth 1 https://github.com/eyosiyasketema1/formic-design-system.git /tmp/formic
mkdir -p your-project/src/formic
cp -r /tmp/formic/styles /tmp/formic/components /tmp/formic/guides your-project/src/formic/
cp /tmp/formic/AGENTS.md your-project/AGENTS.md
```

### 3. Download the ZIP

Green **Code** button on this repo, then **Download ZIP**, and copy `styles/`, `components/` and `guides/` into `your-project/src/formic/`.

### Peer dependencies

```bash
npm install react react-dom @phosphor-icons/react
npm install @dicebear/core @dicebear/notionists   # only for doodle avatars; loaded on demand
```

Tailwind v4 is required for the utility bridge. `styles/formic.css` bundles everything after Tailwind (tokens, palettes, bridge, and the `sidebar.css` / `records.css` component sheets); import the individual files instead if you want to leave something out.

---

## Set up

Import the stylesheets in this order in your global CSS:

```css
@import "./formic/styles/fonts.css";    /* first: the Urbanist font */
@import "tailwindcss";
@import "./formic/styles/formic.css";   /* tokens, palettes, Tailwind bridge, component sheets */
```

Then compose:

```tsx
import ChatThread from "./formic/components/ChatThread";
import PromptBar from "./formic/components/PromptBar";

export default function Chat() {
  return (
    <>
      <ChatThread messages={messages} />
      <PromptBar onSend={send} />
    </>
  );
}
```

Wrap the app in `<ToastProvider>` if you use toasts.

### Theming

Light is the default everywhere. Dark is opt in:

```html
<html data-theme="dark">
```

Palettes are token overrides: `data-palette="sage | twilight | clay | ocean"` (default is paper). Two more global scales work the same way: `data-radius="sharp | rounded | full"` (or any pixel value through `formic.config.json`, see the customizer), `data-corners="round"` for circular instead of squircle corners, `data-controls="pill"` for capsule buttons and inputs with cards left alone, `cardRadius` in the config for a card corner of its own, and `data-size="comfortable | spacious"`. For a runtime brand color, call `setAccent("#7c3aed")` from `components/theme.ts`, which derives AA-passing light and dark variants; `setAccent(null)` reverts.

All of these choices, plus the avatar fallback, the sidebar's first variant and chart motion, live in one file: `formic.config.json`. Make them at [formicai.dev/customize](https://formicai.dev/customize) (pick what to change, one thing at a time), copy the block it gives you into your AI tool, or edit the file and run `python3 src/formic/scripts/apply_config.py`. It fits the accent for both modes, writes the `data-*` attributes on `<html>` and the component defaults in `components/config.ts`. Re-running the installer keeps the file and re-applies it.

---

## Components

**Conversation:** ChatThread, MessageBubble, StreamingText, PromptBar, ChatComposer, Markdown, CodeBlock, SelectionActions, ApprovalCard, ApprovalFlow, AskUserQuestions, InsightCards, RecommendationCard, ModelSelector, ContextMeter, Terminal, ImageResult + ImageResults, Sources + InlineCitation, ChatApp

**Feedback and agents:** NotificationList, EmptyState, ThinkingIndicator, ThinkingState, TaskRows, ToolCall, LoadingState, Progress, Skeleton, Alert, Toast

**Forms:** Field, Input, Textarea, Select, Combobox, TagInput, Switch, Checkbox, FilterBar, Slider, RangeSlider, OTPInput, FileDropzone, DatePicker, DateRangePicker, Calendar, ColorPicker, InputCopy, InputGroup

**Overlays:** Modal, Drawer, DropdownMenu, Popover, Tooltip

**Dashboard:** Panel, StatCard, MetricRow, Delta, BarChart, LineChart, DonutChart, Sparkline, ChartLegend, CountUp, Gauge, BarList, PrivacyScope, PrivacyToggle, Masked

**Data and structure:** SplitPane, FileTree, DataTable, RecordsTable, FilterTable, DiffTable, Accordion, Steps, Timeline, CardGroup + Card parts (cards.tsx)

**Navigation and shell:** AppShell, AppSidebar, ProjectSidebar, TopBar, SidebarNav, CommandPalette, Tabs, Pagination, Breadcrumbs, Menubar

**Brand** (`components/brand.tsx`, `components/brand-logos.tsx`): FormicMark, BrandIcon (81 monochrome marks), BrandLogo (101 real full-colour logos)

**Primitives** (`components/primitives.tsx`): Icon, Spinner, StreamText, Skeleton, Avatar (photo, doodle, initials), AvatarGroup, Tooltip, Progress, Separator, Chip, Badge, IconTile, IconButton, SendButton, Switch, Checkbox, Disclosure, OptionRow, GlideMenu, Card, Popover, AvatarStack

Open the [gallery](https://formicai.dev/preview.html): one page per component with a live playground, and global controls for theme, palette, accent, radius and size. Deep-link any component as `preview.html#/button`.

---

## Using with AI tools

A rules file alone is not enough: if the components are not in the project, every agent (Claude Code, Cursor, Copilot, Codex) falls back to generic Tailwind no matter how good the prompt. So the install gives the agent the code and the rules together.

**1. Get a project with Formic inside.** From the project folder (empty, or an existing app):

```bash
npx formicai init
```

It puts the system into `src/formic/` (the base by default: tokens, styles, the shared modules, the scripts, the guides; `npx formicai add <name>` adds each component and what it needs as your AI tool asks for it, `npx formicai docs <name>` prints its props, and `--all` installs every component up front), wires the CSS and installs the icon and avatar packages when it can see where, adds a pre-commit hook that runs the two gates, and writes `AGENTS.md`, `.cursor/rules/formic-design-system.mdc`, `.github/copilot-instructions.md`, `.claude/skills/formic-design-system/SKILL.md`, and a Formic section in `CLAUDE.md`. Re-run it to update (`src/formic/VERSION` says which release you have); it never overwrites your own files. In an app that already has pages it marks the source folder `legacy` in `package.json`, so the gates and the hook leave the old files alone until `npx formicai scope add <folder>` brings a folder in; `npx formicai migrate <file> --write` does the mechanical part of each page (palette classes to tokens, the scales, a plain button, an input under a label, lucide icons) and leaves a `formic-todo` at every spot it could not decide (the steps are in `src/formic/guides/migrating.md`). Read [`install.sh`](install.sh) first if you like to know what you are piping into bash.

**2. Wire the CSS** (Tailwind v4, three lines in this order), only if `init` said it could not find your global stylesheet; a scaffolded app already has it. `npx formicai doctor` confirms the setup.

```css
@import "./formic/styles/fonts.css";    /* first: the Urbanist font */
@import "tailwindcss";
@import "./formic/styles/formic.css";   /* tokens, palettes, Tailwind bridge, component sheets */
```

**3. Restart your tool** so it reads the new rules, then say what you want in your own words. If it ever ignores them, start with: Use Formic (src/formic) and read AGENTS.md first.

**4. Check the result.** Formic output imports from `src/formic/components` and uses `text-ink`, `bg-surface`, `text-caption`, `rounded-card`. Generic output has hex colours, `text-sm`, `bg-gray-100`, `shadow-lg`, `font-bold`. If you get the second kind, paste `AGENTS.md` into the chat and ask for a redo.

Per tool: **Claude Code** reads `CLAUDE.md` and the project skill (`npx skills add eyosiyasketema1/formic-design-system` installs the skill into any agent that reads skills, project-wide or with `-g` globally). `npx formicai init` also writes the Formic MCP server into `.mcp.json` and `.cursor/mcp.json` (`npx formicai mcp install` does it alone), so Claude Code and Cursor get `list_components`, `component_docs`, `add_component`, `inventory`, `doctor` and `gates` as tools. **Cursor** reads the `.mdc` rule and `AGENTS.md`; use Agent mode. **Copilot** reads `.github/copilot-instructions.md` and `AGENTS.md`. **Codex** and most CLI agents read `AGENTS.md`. **Claude desktop / claude.ai:** download [`skill/formic-design-system.skill`](skill/formic-design-system.skill), drop it into a chat, click **Save skill**.

---

## Contributing

Contributions are welcome. **[CONTRIBUTING.md](CONTRIBUTING.md)** covers what gets merged, what's a maintainer decision, and how to pass review on the first try. `CLAUDE.md` holds the rules for changing the system; `AGENTS.md` holds the rules for building with it.

Bugs, questions, and proposals all go through [issues](https://github.com/eyosiyasketema1/formic-design-system/issues).

Before opening a PR:

```bash
python3 scripts/qa_check.py
```

It checks forbidden patterns, WCAG contrast for every mode and palette, token drift between `styles/` and `preview.html`, and that components compile. The same gate runs in CI on every pull request, so work is not done while it fails.

## Repo map

```
styles/          fonts.css, formic.css (imports the rest), tokens.css (source of truth), themes.css, tailwind-theme.css, brands.css, sidebar.css, records.css
components/      React components + primitives.tsx, hooks.ts, theme.ts
guides/          what AGENTS.md points to and an AI reads only when needed: components.md (props), config.md (the look), motion.md (how things move), migrating.md (existing apps)
skill/           SKILL.md (the source) and formic-design-system.skill, the installable AI skill (built)
skills/          the same skill in the layout `npx skills add` reads (built by build_registry.py)
scripts/         qa_check.py (the QA gate), check_sri.py, set_accent.py (brand colour → both modes), apply_config.py (formic.config.json → tokens, html attributes, component defaults)
.github/         CI workflow, PR template, issue forms
preview.html     the gallery; preview.css and preview.js are built from it
index.html       forwards to preview.html (the retired landing page is still in it)
CONTRIBUTING.md  how to contribute
CLAUDE.md        the design rules and QA workflow
AGENTS.md        the rules an AI reads before building a screen with the system
docs/            roadmap.md and releasing.md, for maintainers
cli/             the formicai command (npx formicai init | add | update | doctor | gates | inventory | scope | migrate)
registry/        one JSON per component, built from the sources, served at formicai.dev/r/
install.sh       the older one-command install script, kept working (also at formicai.dev/install.sh)
```

## License

MIT. See [LICENSE](LICENSE).

AskUserQuestions is a port of [Ask User Questions](https://www.fluidfunctionalism.com/docs/ask-user-questions) by Micka Touillaud (fluid functionalism, MIT), rebuilt on Formic primitives. Doodle avatars use DiceBear notionists (MIT, art CC0); brand logos come from svgl.
