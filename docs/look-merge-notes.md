# How the new look got into the rules

Taken in on Dec 25: `AGENTS.md` points an AI to `guides/variety.md` before a first screen or a dashboard, `guides/config.md` lists `look`, `mood`, `pattern` and the `top` menu, `guides/components.md` the new components, `CLAUDE.md` has rule 25, and the skill names the guide.

Once this branch is released, a new app built by an AI therefore gets the bold look, because `variety.md` has it run `pick_look.py`. An installed app keeps its look: the script changes nothing where a look is set, and without `look: "bold"` no screen changes.

Colours: a direction in `guides/looks.json` never holds two accents of one family (two blues). Two apps of one subject still land in the same family by chance: 18 pairs of 100 on average, 24 before (hues within 30 degrees in OKLab). A name-based pick cannot do better than about one in seven. The gate checks the family rule.

`examples/variety/` holds the test: four dashboards built from the rules alone, beside the lime one (`compare.html`). Their configs are what `pick_look.py` answers for Tosca, Wattly, Kidane Language School and Abugida Academy. Abugida's colour was changed from sky to pink with the new lists, and Kidane's blue moved a little; nothing else in them changed.
