# Dashboards that look modern, and not alike

Read this once, before an app's first screen, whatever `look` a fresh install's config has. A later page follows the config: read only sections 3 to 5. On a first screen this page wins where `AGENTS.md` differs.

Two things pull apart here. **The level is the same every time** (section 3). **The look never is:** colour, face, ground, menu, opening and lead come from the subject and the name.

## 1. Get a look for this app

Never pick one by taste, because the same favourite comes out every time. Name the subject and let the script choose:

```
python3 src/formic/scripts/pick_look.py --list
python3 src/formic/scripts/pick_look.py --category energy --name "Wattly" --write
python3 src/formic/scripts/apply_config.py
```

Use the app's full name. You get an **opening**, a **lead** and the config. A colour, font or menu the person asked for wins: change that key. If the opening cannot show what they asked for, take the subject's direction that can: `--direction "Late first"`. "Something different" is `--other 1 --again`. If `src/formic/guides/references/<category>.md` exists, read it; a reference is a direction, never a layout, name or logo to copy. Write the opening into the brief, as `Opening: tiles`.

## 2. Lay out the opening

The rows of the first screen, top to bottom. "Shape" is a card from section 3; use a different one in each place.

| Opening | Rows |
|---|---|
| **figures** | four figures, the first one painted; a wide chart (3 of 5) and a shape (2 of 5); three cards |
| **stage** | one chart across the page, 320px or taller, its figure on it; then the painted card and two shapes, `lg:grid-cols-[4fr_4fr_5fr]` |
| **split** | the painted card on the left, as tall as the four cards (2 by 2) beside it, `lg:grid-cols-[5fr_7fr]`; then one wide shape |
| **tiles** | `lg:grid-cols-4`: the painted card takes 2 by 2, small plain tiles fill in around it; then a row cut differently |
| **day** | `DayPlan` across the page, what is on now in bright; then three shapes, `lg:grid-cols-[4fr_5fr_4fr]` |
| **board** | a painted figure and two shapes, `lg:grid-cols-[4fr_5fr_4fr]`; then `Board`, three cards or fewer in a column |
| **list** | `PickList` and the chosen one beside it with its own chart, `lg:grid-cols-[5fr_7fr]`; then the painted card and two shapes, `lg:grid-cols-[4fr_4fr_5fr]` |
| **queue** | what waits, the one being handled, what helps decide, `xl:grid-cols-[4fr_5fr_3fr]`; then two shapes |

## 3. The level

**Shapes.** Four or more different ones on the first screen, one to a card:

| It says | The shape |
|---|---|
| one figure and how it moved | `<StatCard layout="figure" display={<><span className="text-title">kWh </span>24</>} delta="+12%" caption="vs Thu" trend={…} trendKind="bars" highlight={5} onOpen={…} />`, seven bars or fewer |
| amounts over time | `<BarChart fill axis shape="capsule" rest="stripes" highlight={5} callout="432K" … />`, eight bars or fewer |
| the one amount that leads | `GlowArea` on a painted card |
| in against out | `BandChart`, `FlowBars` |
| three to five things | `BlockBars` |
| days by kind | `DotGrid` |
| a curve | `<LineChart fill curve="smooth" callout={{ index, label }} … />`, the lead series `color: "bright"` |
| when it is busy | `<HeatGrid fill … />` |
| parts of a whole | `<DonutChart thick legend="list" … />` with `color` `"bright"`, `"ink"`, `3`, `"rest"`, and the total in `center`; the card is 270px or wider |
| how full | `LevelTile`, `<Progress size="lg" tone="bright" rest="stripes" />`, `RulerBar` or `Gauge` |
| who or what next | `PickList`, or five rows: `Avatar`, name over one fact, a `Badge` |
| payments, a wallet | `MoneyList`; `BankCards` with `QuickActions` |
| hours of a day, stages, steps lost | `DayPlan`, `Board`, `Funnel` |

- **One painted card:** `tone="bright"` holds the answer to the screen's question, its number and a small chart. Outside it, bright is only the one mark each chart points at and the main button. `tone="deep"` is the same card in the brand's colour at night. A second card may be `tone="ink"`. So `PickList` takes `tone="ink"` there, and `Board` no `lead`.
- **The rest is quiet:** other bars, cells and slices use the pattern or a grey, never a second bright colour.
- **Large light numbers, small units.** 32px or 48px for the number, `text-title` for `ETB`, `kWh`, `min`.
- **Few words.** A card title is one to three words with no caption, a fact is a `Badge`, and no card holds a sentence. A page title needs no caption either.
- **No table on the first screen**, but for the one section 4 allows. It lives on its list page, which a card opens with `onOpen`, the round arrow.
- **Arrival:** `motion-cards` on each grid of the first screen brings its cards in one after another; the charts draw by themselves. The rest is in `guides/motion.md`.
- **Even spacing:** `gap-3.5` everywhere, cards in a row end on one line (`fill` on the chart, `flex-1 justify-between` on a list), and none is a quarter empty.

## 4. Flat or layered

`depth` in the config says which, and `pick_look.py` sets it: most products stay **flat**. A person who asks for depth, or for a flat app, wins. Never mix the two in one app. With `layered`, the frame, the shadows and the light come by themselves; three things are yours:

- The lead card is `tone="deep"` with `GlowArea` or a large figure, and what belongs to it stands on small panes in it (`fill-pane rounded-md`).
- Every other card is a `Panel` with an `icon`, and its switch or arrow in the title row. Fill the sheet: a figure with its `Delta`, the chart with its values, a legend. No card holds a number alone.
- Marks take `tone-1` to `tone-4` with `shine`, one card may hold a `stacked` slip (`<div className="stacked"><div className="slip rounded-md p-4">`), and one short table with `panel-flush` may close the page.

**What is quiet comes from the surface under it.** On a tinted or layered card a fixed grey disappears. Use the classes that mix themselves in: `bg-inset`, `bg-hover`, `Button`, `Tabs`, `Input`, and for a chart of your own `mark-none` (nothing here), `mark-now` (the column being read) and `tone-edge` with a `tone-*`. Never a hex, a white overlay or a second shadow. Shadows stay small and close, never coloured: the layers make the depth.

## 5. In every look

- **Real words and numbers:** the subject's own things, adding up across the page.
- **The menu** has the dashboard and a list page for each thing on it that has a list (orders, dishes, staff), usually two to four, and every one opens. Give `AppShell` its `workspace={{ name }}`. Nothing to list means no menu: `rail="none"`.
- **On a phone** the painted card comes first (`max-lg:order-first`). `Board` and `DayPlan` scroll sideways there, so put what is late or on now in a card above.
- `compose_check.py` counts the shapes, the painted card and the tables of a screen whose brief names an opening. Then look at it once in light and once in dark, beside this list.
