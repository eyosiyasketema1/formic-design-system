# What the new look asks of the existing rules

`docs/look-rules.patch` holds the exact lines for `AGENTS.md` (3,128 to 3,157 words), `guides/config.md` and `guides/components.md`. Nothing in those files has been edited. To take it in: `patch -p0 < docs/look-rules.patch`, then `python3 scripts/build_ai_guide.py` and `python3 scripts/build_registry.py`. Fresh AIs were given only these rules and one line of request; what they built is in `examples/variety/` (abugida, relay, selam).

Until that patch is in, no rule points an AI to `guides/variety.md`, so the new look and the variety are switched off in practice.

`CLAUDE.md`, for its owner to change:

| Rule | Today | Would become |
|---|---|---|
| 3 | radius steps | the bold look sets 10 / capsule / 18 / 24 |
| 12 | filled cards are a step darker than the page | in the bold look the page is grey and cards are white |
| 13 | the main button uses `accent` | same variant; it reads `--cta` |
| 14 | current page is a flat `hover-2` | reads `--nav-on` / `--on-nav`: ink in the bold look, the brand colour with white text on a dark menu |
| 16 | hue only, legend required | stripes and ink count as a second signal |
| 20 | the accent has two values | and `--bright` with `--nav-bright` / `--on-nav-bright`, written by the same scripts |
| 21 | config keys | add `look`, `mood`, `pattern` |
| 14 | the bar on a scrolled page has a line under it | in the bold look it has no line: it is the page's colour and cards fade out under it |

## The level (Dec 25)

`guides/variety.md` section 3 now fixes the quality: four or more shapes, one painted card with a number and a chart, a pattern for the rest, large light figures, few words, no table on the first screen. `compose_check.py` counts it for any brief with an `Opening:` line. Four dashboards were built from the rules alone by AIs that had not seen the lime one; `examples/variety/compare.html` shows them beside it. Also changed: the `lines` pattern, `--figure-weight` (written by `apply_config.py`), near-neutral grounds and no default face in `pick_look.py`, capsules in `LevelTile`, `MarkColor` in `ShareBar`, a bright `Gauge`, the theme switch without an account in `AppSidebar`, a new page starting at its top in `AppShell`, and the project rail closing on a phone.
