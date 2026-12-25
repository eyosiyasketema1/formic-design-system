# Dashboards that look modern, and not alike

Read this once, before an app's first screen, whatever `look` a fresh install's config has. A later page follows the config: read only sections 2 and 3.

## 1. Get a look for this app

Never pick one by taste, because the same favourite comes out every time. Name the subject and let the script choose:

```
python3 src/formic/scripts/pick_look.py --list
python3 src/formic/scripts/pick_look.py --category energy --name "Wattly" --write
python3 src/formic/scripts/apply_config.py
```

Use the app's full name. You get an **opening**, a **lead** and the config. A colour, font or menu the person asked for wins: change that key. If the opening cannot show what they asked for, take the subject's direction that can: `--direction "Late first"`. "Something different" is `--other 1 --again`. If `src/formic/guides/references/<category>.md` exists, read it; a reference is a direction, never a layout, name or logo to copy. Write the opening into the brief.

## 2. Build the opening

It replaces the row of four figure cards you were about to write. Everything else on the page serves it.

| Opening | The screen | Grid |
|---|---|---|
| **stage** | One chart or figure across the page, 340px or taller, two or three small facts under it | full width, then `lg:grid-cols-3` |
| **split** | One tall piece on the left, as high as everything beside it | `lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]` |
| **tiles** | Tiles of different sizes, one leading (`LevelTile size="lg"`); no two rows cut the same | `lg:grid-cols-4`, lead `lg:col-span-2 lg:row-span-2` |
| **day** | `DayPlan` across the page, then what to do today beside a short list | full width, then `lg:grid-cols-[7fr_5fr]` |
| **board** | `Board` is the page; above it one `StatStrip` or one short `Panel` | full width, no panel around it |
| **list** | The things themselves (`PickList`), the chosen one open beside them | `lg:grid-cols-[7fr_5fr]`, equal height |
| **queue** | What waits, the one being handled, what helps decide | `xl:grid-cols-[3fr_6fr_3fr]` |
| **figures** | Three or four figures of unequal width, one bright, then the chart | `lg:grid-cols-[5fr_3fr_3fr]` |

## 3. Rules in every look

- **One bright piece per view** (`tone="bright"`, `lead`), and at most one more in ink.
- **One shape per card.** A title of one to three words, one large number, one chart. No caption that repeats the title.
- **A chart points at one mark:** `highlight`, `callout` and `rest="stripes"` on `BarChart`; `callout={{ index, label }}` and a `color: "bright"` series on `LineChart`.
- **Real words and numbers:** the subject's own things, adding up across the page.
- **The menu** has the dashboard and one list page for each thing the person named (parcels, riders). Give `AppShell` its `workspace={{ name }}`. Nothing to list means no menu: `rail="none"`.
- **On a phone** the lead comes first. `Board` and `DayPlan` scroll sideways there, so put what is late or on now in a short list above.

It is the old template again, so go back to step 2, when three of these are true: four equal cards on top; a wide chart beside something round; every panel the same height; the rail ignores the config; it would suit another subject with the words changed.

Pieces made for this: `DayPlan`, `Board`, `LevelTile`, `PickList`, `Funnel`, `HeatGrid`. `npx formicai docs <name>` prints their props.
