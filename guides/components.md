# Component reference

Find the line for the component you need; there is no need to read the whole file. `npx formicai docs <file>` prints the typed props of a file's main component (`npx formicai docs data-table`). For a component that shares a file (a chart, `MetricRow`, a table cell, a primitive), read its props type in that file in `src/formic/components/`. Every component ships demo content as `DEFAULT_*` prop defaults, so pass real data in an app.

## Shell and navigation

- **AppShell**: `rail` (defaults to the config; `"chat"` and `"none"` are the page's choice), `sections`, `active`, `onSelect`, `title`, `caption`, `actions`, `user`, `theme` / `onTheme`, `notifications`, `onSearch`, `profile` photo | name (the TopBar shows the name and detail), `menuCard` (a small card at the foot of the full rail), `padding`, `fill`; `chat` {activeTitle, recents, navItems, onNewChat, onPick}.
- **AppSidebar** (dashboard rail): `sections` with optional `children` sub-menus, or `submenus="none"` for a flat rail; `active`, `onSelect`, `user`, `workspace.logo` (the Formic mark by default), `card` (over the account row); expanded or rail.
- **ProjectSidebar** (workspace rail): `workspaces`, `groups` with `items[].status` unread | live | error, `items[].children` for a second level (opened in place; the parent is not a page) and `onAdd`; `itemActions` + `onItemAction`, `user` + `userMenu`, `onSettings`, `onTheme`, `layout` edge | inset, `open` from `useProjectSidebar()`; with `ProjectSidebarTrigger` and `ProjectInset`.
- **SidebarNav** (chat rail, mounted by `AppShell rail="chat"`): new chat, recents, search, account row; `theme` / `onTheme`.
- **TopBar**: `title`, `leading`, `search` / `onSearch`, `theme` / `onTheme`, `notifications`, `user` (with `detail`, the name shows) / `userMenu` / `onUserAction`, `actions`.
- **CommandPalette**: `open`, `onClose`, `groups` of {key, label, hint?, icon?, keys?, data?}, `onSelect(item, group)`, `search={(q) => groups}` for your own index. A `recent` group shows on an empty query. `useCommandPalette()` wires ⌘K and returns `open` / `show` / `close`.
- **TopNav** (mounted by `AppShell` for `sidebar: "top"`): the same `sections`; `trailing`.
- **Tabs**: `variant` pill (a period, in the bold look) | underline (page sections) | subtle (views of one thing, filters, a chart's range picker).
- **Pagination**, **Breadcrumbs**, **Menubar**.

## Containers and structure

- **Panel**: `title`, `icon`, `caption`, `actions`, `padding`, `tone` plain | bright | ink | deep, `bodyClassName` (`panel-flush` for a table to its edges), `onOpen` (the round arrow).
- **DayPlan**: `rows` {key, name, detail?, blocks: {id, title, start, end, detail?, tone?}[]}, `from`, `to`, `now` (hours as numbers, 9.5 is 9:30), `hour12`, `onPick`.
- **Board**: `columns` or `defaultColumns` {key, title, count?, cards: {id, title, detail?, badge?, badgeTone?, progress?, people?, lead?, action?}[]}, `onMove` (return false to refuse), `onOpen`.
- **PickList**: `items` {key, title, detail?, value?, extra?, leading?}, `active`, `onPick`, `tone`; the whole row is the button.
- **CardGroup**: `columns` 1 to 4 for a choice, or `orientation="inline"` for one surface with divided rows. Holds `Card` + `CardHeader`, `CardMedia` (`icon` + `tone` neutral | accent, or `src` with `aspect` video | banner, banner being the short image above a form), `CardTitle`, `CardDescription`, `CardFooter`, `CardButton` (`variant="accent"` for the one lead). The same markup works in a grid and in a list.
- **SplitPane**: `children` [first, second], `direction` horizontal | vertical, `defaultSize` (share or px), `size` / `onResize`, `min`, `max`, `minSecond`, `collapsible`, `storageKey`, `stackBelow` (default 640). The divider works from the keyboard.
- **Accordion** (`variant="grouped"` for rows on the page, `highlight` item | trigger), **Steps**, **Timeline**.

## Figures

- **StatCard**: `layout` label-first | value-first | chart-middle | inline (icon and number on one row) | tile (a `period` chip at the foot) | key (no card, a coloured rule by `keyTone`, doubles as a chart legend); `size="sm"` for a tile inside a panel; `trendKind` line | bars | stacked with `trendSplit`; `ring` {value, max, label}; `align="center"` for a hero; `chart` slot; `iconTone` neutral | accent.
- **StatStrip**: three or four headline figures on one bar; `tone` up | down colours a result that is itself a gain or loss.
- **MetricRow**: `leading` tile or a small `DonutChart`, `detail` (needs a `delta`), `meta` (a muted share after the value), `progress` 0 to 1 beside the value or `progressLayout="under"`, `big`, `trend` as bars or `trendKind="line"`.
- **Delta**, **CountUp**, **Gauge** (`percent`, `shape` arc | half | fan with `center`), **Rating** (stars out of `max`, half stars).
- **LevelTile** (a fill level as a tile): `label`, `value`, `max`, `caption`, `tone`, `size="lg"`, `action`, `onPress`; **LevelTiles** for a set. **Funnel**: `steps` {name, value}, `highlight`, `fill`. **HeatGrid** (in `charts.tsx`): `rows`, `columns`, `values[row][column]`, `label`, `fill`.
- **Progress**: `segments` for a plan in steps, `vertical` for a ladder, `tone` accent | green | ink.
- **BankCards** (one or a stack): `cards` {id, name, holder, last4, expires, finish? black | silver | brand, frozen?}[], `active`, `onPick`, `bank`, `mark`, `network`. Its network is made up; pass a real mark only with the right to use it.
- **Money**: `value`, `currency`, `size` row | md | lg | xl, `cents`, `signed`. **MoneyList**: `rows` {id, name, detail?, amount (below zero went out), icon?, waiting?}[], `onApprove`, `onSkip`, `cents`. **QuickActions**: `actions` {key, label, icon}[], `onAction`; the first is filled.
- **FlowBars** (in and out by day): `days` {label, in, out}[], `from` (first day in colour), `ticks`, `names`, `format`. **RulerBar** (a target on a scale): `value`, `coming`, `max`, `tag`, `steps`, `format`.
- **GlowArea** (one amount on a painted Panel): `points` {label, value, before?}[], `ticks`, `legend`, `format`, `full`, `rise` (the bubble may rise over a figure at the left). **BandChart** (room between two lines): `points` {label, high, low}[], `names`, `axis`, `legend`. **BlockBars** (three to five broad bars): `bars` {name, value, change?}[], `axis`. **DotGrid** (days by kind): `columns`, `rows`, `values[row][column]`, `names`, `start`.
- **PrivacyScope**, **PrivacyToggle**, **Masked** (`Privacy.tsx`): hide figures until the eye is opened. `StatCard`'s `display` and `MetricRow`'s `value` accept a node, so `<CountUp>` and `<Masked>` slot in.

## Charts (`charts.tsx`)

- **LineChart**: `labels`, `series` (a series with `style: "dashed"` is the comparison line), `fill`, `curve` linear | step | smooth, `axis`, `floor={false}` to start at the lowest value, `points` true | "hover" for a long series, `tooltip` point | shared (every series under a crosshair), `endMarker`, `area={false}` for more than two series, `backdrop`, `guides`, `legend`.
- **BarChart**: `highlight`, `onSelect(index, event)` when a bar is pressed, `showValues`, `valuePosition` top | bar, `axis` + `format`, `thin`, `horizontal`; negatives hang below the baseline.
- **DonutChart**: `value` / `max` for a ring, or `segments` [{name, value, detail}]; `legend="list"` for rows beside the ring, `center` for a total.
- **ShareBar**: one bar split into parts, each with its name and share; put `MetricRow`s with `meta` under it.
- **BarList**: `items`, `format`, `rank`, `axis`, `fill`; always one hue.
- **RadarChart**: `axes`, `series`, `max`, `format`, `detail` for a second tooltip line.
- **ScatterChart**: `points` [{name, x, y, size}], `xLabel`, `yLabel`, `sizeLabel`, `formatX`, `formatY`.
- **ActivityCalendar**: `data` [{date, value}], `weeks`, `end`, `label`, `format`, `weekStart` 0 | 1; `seedActivity()` makes demo data.
- **MiniBars** (`track`, `split`, `names`, `legend`), **Sparkline** (`smooth`), **ChartLegend**.

## Tables and lists

- **DataTable**: `columns` [{key, header, render, align, width, muted}], `rows` with `id`, `selectable` + `selected` / `onSelectedChange`, `toolbar`, `actions` (row) => `<RowActions onView onDelete onMore />`, `pageSize` + `total` + `page` / `onPageChange`, `empty` (an `EmptyState` by default). Cells: `PersonCell`, `IconCell` (icon or a `tile` node), `ProgressCell`, `CountCell`, `StatusCell` (tone green | red | orange | neutral).
- **RecordsTable** (an AI spreadsheet), **FilterTable** (tasks filtered by status), **DiffTable** (a proposed edit).
- **FileTree**: `nodes` [{name, children?, status added | modified | deleted, meta?, open?}], `selected` / `defaultSelected` / `onSelect(path, node)`.

## Forms

- **Button**: 10 variants, sizes xs to lg, `icon` / `iconEnd` as a name or an element. **IconButton**: its own default size is `xs`, so beside a button pass the button's `size`.
- **Field**, **Input**, **Textarea**: `width` sets a control's width in a toolbar (`w-full` by default).
- **Select**: `options` [{value, label, swatch?}], `width`.
- **Combobox**: `options` [{value, label, hint?, swatch?, icon?, disabled?}], `value` / `defaultValue` / `onChange(value, option)`, `allowCustom`, `filter`, `loading` + `onQueryChange` for search on a server.
- **TagInput**: `value` / `defaultValue` / `onChange(tags)`, `suggestions`, `allowCustom`, `max`, `validate(tag) => reason`.
- **Slider**: `steps` + `showSteps`, `formatValue`, `editable`, `valuePosition="thumb"`, `thickness` thin | default | thick | px. **RangeSlider**: `value` [lo, hi].
- **InputGroup** + **InputField**: several fields as one block, label inside the row; `icon`, `error`, `trailing`. **InputCopy**: a read-only value with copy, `variant` icon | button.
- **FilterBar**: `leading="Filters"`, the selects as children, `trailing` for a compare toggle or view switch, `search`, `active` + `onClear`.
- **OTPInput**, **FileDropzone**, **DatePicker**, **DateRangePicker**, **Calendar**, **ColorPicker**, **Switch**, **Checkbox**, **RadioCheck**.

## Overlays and feedback

- **Modal**, **Drawer**, **DropdownMenu**, **Popover**, **Tooltip**. **Toast**: `ToastProvider` once at the root.
- **NotificationList**: `notifications` [{id, title, body?, time, section?, read?, kind mention | approval | invoice | agent | system | comment, actor?, actions?}] with `onRead(ids)` / `onDismiss(id)`, or `defaultNotifications`; `onOpen`, `filterable`, `frame` panel | plain, `maxHeight`.
- **EmptyState**: `kind` first | search | filter | error, `query`, `action`, `secondary`, `size` sm (in a panel or table) | md (a page).
- **Alert** (`tone`, `title`, `onDismiss`), **LoadingState**, **Skeleton**, **Spinner**.

## Conversation

- **ChatThread** + **MessageBubble**: embed `Markdown`, `CodeBlock`, `ToolCalls` or `ApprovalCard` as a message's children.
- **PromptBar**: `status="streaming"` + `onStop` (a Stop button, drafts queue through `queue` / `onQueueChange`), `history`, `suggestion` (Tab fills it), `suggestions`, `onSend`.
- **StreamingText** or the `StreamText` primitive for a streaming answer; **Markdown**, **CodeBlock**, **SelectionActions**, **ChatComposer**, **ChatApp**.
- **Sources** + **InlineCitation**: a source is {id, title, url, domain?, favicon?, brand?, quote?, meta?}; the citation is a number in the text that opens a card, `Sources sources={[…]}` one row under the reply.
- **ModelSelector**: `models` [{key, name, provider, brand?, description?, context?, price?, tags?, disabled?}], `value` / `defaultValue` / `onChange(model)`, `size` sm | md, `align`.
- **ContextMeter**: `used`, `max`, `parts` [{label, tokens}], `cost`, `model`, `variant` ring (a toolbar) | bar (a usage panel).
- **ImageResult**: `src`, `prompt`, `state` generating | done | error, `progress`, `aspect` square | landscape | portrait, `meta`, `onDownload`, `onRegenerate`, `onOpen`, `onUse`, `onRetry`. **ImageResults**: `images` [{key, src, meta}], `onPick`, `onUse`.
- **InsightCards**: `pages` [{key, prose, Card, prompt}], `onPrompt`; cards `CompareCard`, `AnomalyCard`, `AllocationCard`; helpers `Entity`, `Delta`. **RecommendationCard**.

## Agent work

- **ThinkingIndicator**: one line before a reply; `words`, `glyph`. **ThinkingState**: steps, reasoning and sources; `working` while the agent runs, a collapsed trace once done.
- **TaskRows**. **ToolCall** + **ToolCalls** (`calls`): `call` {name, label, state pending | running | done | error, input?, output?, error?, duration?, icon?}, `defaultOpen`, `onRetry`; errors open by default.
- **Terminal**: `lines` [{text, kind cmd | out | err | info}], `title`, `status` idle | running | done | error, `exitCode`, `duration`, `stream`, `onStop`.
- **ApprovalCard**, **ApprovalFlow**. **AskUserQuestions**: `questions` with `options`, `multiSelect`, `allowOther`, `freeText`, `skippable`; `onComplete(answers)`.

## Small parts, brand and hooks

- **Icon**: `strokeWidth` 2 and up is the bold weight, under 2 regular; `weight="fill"` for a solid glyph. **iconFor(label)**: verbs outrank nouns ("Remove filter" is a bin), whole words only.
- **Avatar**: `src`, else the config's fallback; `kind` to override one. When it opens a menu the avatar is the button itself, never inside another box. **AvatarGroup**: `people`, `max`, `ring` (the surface it sits on). **AvatarStack**.
- **Badge** (an `orange` tone for pending), **Chip**, **IconTile**, **Separator**, **DiffStat**, **Disclosure**, **OptionRow**, **GlideMenu**, **SendButton**, **ShimmerLabel**, **StreamText**, **StreamCaret**.
- **Shortcut**: `keys={["⇧", "⌘", "N"]}`, `quiet` to show on the row's hover. Never a run of symbols in a mono face.
- **FormicMark**, **BrandIcon** (`name`: github, google, slack, notion, figma, stripe, openai and 70 more; takes text colours, `color="brand"` for its published colour) in `brand.tsx`. **BrandLogo** (`name`; 101 official logos, dark variants automatic; also `BRAND_LOGO_NAMES`, `brandTitle`) in `brand-logos.tsx`.
- **useReducedMotion** (never call `matchMedia` in a component), **useStream**, **useSequence**, **useElapsed**, **useAnchoredLayer**, **useModalLayer**, **usePresence** (an exit for a layer you build), **useMorph** (card to detail, chart zoom: `motion.md`) in `hooks.ts`.
