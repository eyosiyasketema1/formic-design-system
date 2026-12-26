#!/usr/bin/env python3
"""
Choose a look for a new app, from its subject and its name.

    python3 src/formic/scripts/pick_look.py --list
    python3 src/formic/scripts/pick_look.py --category energy --name "Wattly"
    python3 src/formic/scripts/pick_look.py --category energy --name "Wattly" --write

An AI left to choose picks its favourite, so every dashboard comes out the
same. Here the subject decides what is possible (guides/looks.json: a few
directions per subject, each with menus, moods, accents, corners and faces
that suit it; the ground follows the accent) and the app's name decides among those, so two apps differ,
and one app gets the same answer every time it asks.

It prints the opening (the arrangement of the first screen, described in
guides/variety.md) and the config keys. --write puts the keys in
formic.config.json; then run apply_config.py. An app that already has a look
keeps it: every page after the first follows the config, and --write says so
and changes nothing unless --again is given (the person asked for a new look).
--other gives the next direction, for "show me something different";
--direction names one, when the one picked cannot show what was asked.
A colour, font or menu the person asked for always wins: change that key.
"""
import argparse
import colorsys
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# The page's greys, by the hue of the colour on them. All near neutral: the
# colour belongs on a few marks, and a tinted page makes every card look dull.
GROUNDS = ((62, ("paper", "sand")), (170, ("paper", "forest")), (190, ("paper", "ocean")), (285, ("paper",)), (361, ("paper", "sand")))
PATTERNS = ("stripes", "dots", "lines")


def hue_of(accent):
    r, g, b = (int(accent[i:i + 2], 16) / 255 for i in (1, 3, 5))
    return colorsys.rgb_to_hls(r, g, b)[0] * 360


def grounds(accent):
    return next(options for top, options in GROUNDS if hue_of(accent) < top)


def pick(data, category, name, other=0, direction=None):
    cat = data["categories"][category]
    seed = hashlib.sha256(f"{category}|{name.strip().lower()}".encode()).digest()
    directions = cat["directions"]
    d = directions[(seed[0] + other) % len(directions)]
    if direction:
        named = [x for x in directions if x["name"].lower() == direction.strip().lower()]
        if not named:
            raise SystemExit(f"no direction {direction!r} in {category}; it has: {', '.join(x['name'] for x in directions)}")
        d = named[0]
    choose = lambda i, options: options[(seed[i] + other) % len(options)]
    crisp = d["corners"] == "crisp"
    accent = choose(2, d["accents"])
    # a page washed in blue or violet comes out lavender, app after app
    moods = [m for m in d["moods"] if not (m == "wash" and 200 < hue_of(accent) < 320)] or ["spark"]
    cfg = {
        "look": "bold", "mood": choose(1, moods), "accent": accent, "palette": choose(5, grounds(accent)), "pattern": choose(6, PATTERNS), "depth": choose(20, d.get("depth", ["flat"])), "sidebar": choose(18, d["menus"]), "font": choose(4, d["fonts"]),
        "radius": 10 if crisp else "default", "cardRadius": 16 if crisp else "auto", "controls": "scale",
    }
    return cat, d, cfg


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--category")
    ap.add_argument("--name", help="the app's name, or the person's or company's")
    ap.add_argument("--other", type=int, default=0, help="1 for the next direction, 2 for the one after")
    ap.add_argument("--direction", help="one of the subject's directions by name (--list shows them)")
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--again", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--config", default=str(ROOT / "formic.config.json"))
    a = ap.parse_args()
    data = json.loads((ROOT / "guides" / "looks.json").read_text())
    if a.list or not a.category:
        for k, c in data["categories"].items():
            print(f"{k:11} {c['name']}: {', '.join(d['name'] for d in c['directions'])}")
        return
    if a.category not in data["categories"]:
        raise SystemExit(f"no category {a.category!r}; the closest of: {', '.join(data['categories'])}")
    if not a.name:
        raise SystemExit("--name is needed: it is what makes this app's look its own")
    cat, d, cfg = pick(data, a.category, a.name, a.other, a.direction)
    others = ", ".join(x["name"] + " (" + x["opening"] + ")" for x in cat["directions"] if x is not d)
    print(f"{cat['name']}, direction \"{d['name']}\"\n  others   {others}\n  asks     {cat['asks']}\n  opening  {d['opening']} (guides/variety.md)\n  lead     {d['lead']}")
    print("  config   " + json.dumps(cfg))
    if a.write:
        path = Path(a.config)
        have = json.loads(path.read_text()) if path.exists() else {}
        if have.get("look") == "bold" and not a.again:
            print(f"  kept     {path.name} already has a look ({have.get('mood')}, {have.get('sidebar')}, {have.get('accent')}); this app's pages follow it")
            return
        have.update(cfg)
        path.write_text(json.dumps(have, indent=2) + "\n")
        print(f"  written  {path.name}; now run apply_config.py")


if __name__ == "__main__":
    main()
