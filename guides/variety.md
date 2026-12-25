# Dashboards that look modern, and not alike

Read this before building an app's first screen (a dashboard, an overview, an admin home) when the config has `"look": "bold"` or the app has no look yet. A page added to an app that has one follows its config and skips step 1.

## 1. Get a look for this app

Never pick it by taste: the same favourite comes out every time. Name the subject, then let the script choose:

```
python3 src/formic/scripts/pick_look.py --list
python3 src/formic/scripts/pick_look.py --category energy --name "Wattly" --write
python3 src/formic/scripts/apply_config.py
```

Use the app's full name, as the person wrote it. The answer is an **opening**, a **lead**, and the config (mood, accent, ground, pattern, menu, font, corners). The lead is an idea: use it with the things the person named, and leave out what they do not have. What they asked for wins over the script: change that key. "Show me something different" is `--other 1 --again`. If no category fits, take the one whose question is closest.

If `src/formic/guides/references/<category>.md` exists, read it: it says what a set of reference pictures taught. A reference is a direction. Never copy a layout, name, logo or photo from one.

Add the opening to the brief: `Opening: day (from pick_look: education, Timetable)`.

## 2. Build the opening

The opening is how the first screen is arranged. Use the one you were given, not the row of four figure cards you were about to write. The rest of the page serves the lead.

| Opening | The screen | Grid |
|---|---|---|
| **stage** | One chart or figure across the whole page, 340px tall or more. Two or three small facts under it. | lead full width, then `lg:grid-cols-3` |
| **split** | One tall piece on the left, painted or not, as high as everything beside it. | `lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`, the right side stacks |
| **tiles** | Tiles of different sizes; one leads with two columns and two rows (`LevelTile size="lg"`). No two rows are cut the same: after the tiles, one wide piece and one narrow one. A set of four is the lead and three beside it, never three and one left over. | `lg:grid-cols-4`, lead `lg:col-span-2 lg:row-span-2` |
| **day** | `DayPlan` across the page, then what needs doing today beside a short list. | lead full width, then `lg:grid-cols-[7fr_5fr]` |
| **board** | `Board` as the page. One line of figures above it at most (`StatStrip`). | full width, no panel around the board |
| **list** | The things themselves (rows or pictures), the chosen one open beside them (`PickList`). | `lg:grid-cols-[7fr_5fr]`, both the same height, the open one `tone="ink"` or plain |
| **queue** | Three columns: what waits (`PickList`), the one being handled, what helps decide. | `lg:grid-cols-[3fr_6fr_3fr]` |
| **figures** | Three or four figures of unequal width, one bright, then the chart. | `lg:grid-cols-[5fr_3fr_3fr]` |

## 3. Rules that hold in every look

- **One thing is bright.** One card, tile or block per view takes the bright fill (`tone="bright"`, `lead`). At most one more piece is ink. The page you are on in the menu, the one main button and the marked bar of a chart are small and do not count.
- **One shape per card, few words.** A title of one to three words, one large number, one chart. No caption that repeats the title, no icon for decoration.
- **Say which one matters.** A chart points at one mark: `highlight` with `callout`, and `rest="stripes"` for the others.
- **Real words.** Name the subject's own things (rooms, pupils, tanks), with numbers that add up across the page.
- **As many pages as they asked for.** One dashboard is one page; the menu then holds the things they named, each a real page, or is left out. Never a menu row that goes nowhere.
- **Same app, same look.** Every later page keeps the config. Only the opening may change with the page's question.
- **Phone.** Everything becomes one column, the lead first. A `Board` or a `DayPlan` scrolls sideways there, so put what is late or on now in a short list above it.

Before you finish, compare with this list. If three are true, it is the old template: start again from step 2.

- a row of four equal cards at the top
- a line or bar chart at two thirds, something round at one third
- every panel the same height
- a rail on the left although the config says `top`
- it would suit another subject after changing the words
- the lead is a row of the same tile you would use for anything: one of them has to be larger, or different

## 4. Pieces made for this

All in `src/formic/components/`.

- **DayPlan** `rows` [{key, name, detail?, person?, blocks: [{id, title, start, end, detail?, tone?, people?}]}], `from`, `to`, `now`, `hour12`, `onPick`. Hours are numbers (9.5 is 9:30). Block `tone`: plain, bright, ink, rest (tentative).
- **Board** `defaultColumns` [{key, title, count?, cards: [{id, title, detail?, badge?, badgeTone?, progress?, people?, lead?}]}], `onMove`, `onOpen`.
- **LevelTiles** `items` [{key, label, value, max?, display?, caption?, icon?, tone?}], `onPick`; **LevelTile** for one, with `size="lg"`, `action`, and `className` to size it.
- **PickList** `items` [{key, title, detail?, value?, extra?, leading?}], `active`, `onPick`, `tone`: rows where the whole row is the button.
- **Funnel** `steps` [{name, value}], `highlight`, `format`, `height`, `fill`.
- **HeatGrid** (`charts.tsx`) `rows`, `columns`, `values[row][column]`, `label`, `height`, `fill`, `legend`.
- **TopNav** is mounted by `AppShell` when the config's `sidebar` is `top`.
- **BarChart** `shape="capsule"`, `rest="stripes"` (drawn as the config's `pattern` says), `highlight`, `callout="432K"`. **LineChart** `callout={{ index, label }}`, a series with `color: "bright"`. **DonutChart** `thick`, segments with `color: "bright" | "ink" | "rest"`.
- **StatCard** `layout="figure"`, `tone="bright" | "ink"`, `onOpen`, `deltaArrow`. **StatStrip** `items` [{label, display, icon?, tone?}]. **Panel** `tone`, `onOpen`. **Tabs** `variant="pill"` for the period. **Progress** `size="lg" tone="bright" rest="stripes"`.

## 5. Adding a subject or a reference

Everything is in `looks.json`; these rules stay as they are. A category holds several directions, and ten pictures should give four or more: group them by what leads the screen, write one direction per group (`opening`, `lead`, `menus`, `moods`, `accents`, `corners`, `fonts`) and set `from` to `pictures`. Give five accents and five fonts or more: the name picks one, and a short list makes two apps look alike. What the pictures taught beyond that goes in `references/<category>.md`, one page.
