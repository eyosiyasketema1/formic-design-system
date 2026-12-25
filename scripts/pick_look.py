#!/usr/bin/env python3
"""
Choose a look for a new app, from its subject and its name.

    python3 src/formic/scripts/pick_look.py --list
    python3 src/formic/scripts/pick_look.py --category energy --name "Wattly"
    python3 src/formic/scripts/pick_look.py --category energy --name "Wattly" --write

An AI left to choose picks its favourite, so every dashboard comes out the
same. Here the subject decides what is possible (guides/looks.json: a few
directions per subject, each with menus, moods, accents, corners and faces
that suit it) and the app's name decides among those, so two apps differ,
and one app gets the same answer every time it asks.

It prints the opening (the arrangement of the first screen, described in
guides/variety.md) and the config keys. --write puts the keys in
formic.config.json; then run apply_config.py. An app that already has a look
keeps it: every page after the first follows the config, and --write says so
and changes nothing unless --again is given (the person asked for a new look).
--other gives the next direction, for "show me something different".
A colour, font or menu the person asked for always wins: change that key.
"""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEYS = ("look", "mood", "accent", "sidebar", "font", "radius", "cardRadius", "controls")


def pick(data, category, name, other=0):
    cat = data["categories"][category]
    seed = hashlib.sha256(f"{category}|{name.strip().lower()}".encode()).digest()
    directions = cat["directions"]
    d = directions[(seed[0] + other) % len(directions)]
    choose = lambda i, options: options[(seed[i] + other) % len(options)]
    crisp = d["corners"] == "crisp"
    cfg = {
        "look": "bold", "mood": choose(1, d["moods"]), "accent": choose(2, d["accents"]), "sidebar": choose(3, d["menus"]), "font": choose(4, d["fonts"]),
        "radius": 10 if crisp else "default", "cardRadius": 16 if crisp else "auto", "controls": "scale",
    }
    return cat, d, cfg


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--category")
    ap.add_argument("--name", help="the app's name, or the person's or company's")
    ap.add_argument("--other", type=int, default=0, help="1 for the next direction, 2 for the one after")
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
    cat, d, cfg = pick(data, a.category, a.name, a.other)
    print(f"{cat['name']}, direction \"{d['name']}\"\n  asks     {cat['asks']}\n  opening  {d['opening']} (guides/variety.md)\n  lead     {d['lead']}")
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
