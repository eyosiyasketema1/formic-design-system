#!/usr/bin/env python3
"""
Formic usage gate — is this app actually built on Formic, or on generic Tailwind
wearing Formic's tokens?

    python3 src/formic/scripts/formic_check.py src/         # an app (the default)
    python3 src/formic/scripts/formic_check.py src/pages/Billing.tsx
    python3 src/formic/scripts/formic_check.py --inventory src/   # one line per file: on Formic, or how far off
    python3 src/formic/scripts/formic_check.py src --legacy src/old,src/legacy   # folders not yet on Formic are skipped
    python3 src/formic/scripts/formic_check.py src --config=package.json   # scope and legacy from package.json's formic section

Reads every .tsx / .jsx under the paths given, skipping the vendored src/formic
folder itself, and reports the tells of an agent that invented UI instead of
importing it. Each hit names the file and line, what was found, and what
Formic wants instead. Exit status is 1 when anything is flagged, so it gates a
commit; run it with compose_check.py, which judges what is on the screen while
this judges how it was built.

What it catches:

  colour     hex colours, Tailwind's palette classes (bg-gray-100, text-blue-600),
             bg-white / text-white / text-black, opacity fades on text
  type       text-xs / sm / base / lg / xl, text-[Npx], font-bold, arbitrary tracking
  shape      rounded-lg / xl / 2xl, rounded-[..], shadow-sm / md / lg, drop-shadow,
             cubic-bezier(), hardcoded pixel widths on layout
  element    a raw <button>, <input>, <select>, <textarea>, <table> or <svg> in an
             app file; a Formic component exists for each and a hand-rolled one
             loses the control metrics, the focus rule and the theme
  import     lucide, heroicons, react-icons, tabler, recharts, chart.js, MUI, antd, Chakra,
             Radix, shadcn, framer-motion: a second kit or a chart library
  formic     a file that renders JSX and imports nothing from src/formic
  shell      a page that mounts AppSidebar / ProjectSidebar / TopBar itself instead
             of AppShell, so the sidebar choice in the config cannot reach it
  motion     landing page motion (parallax, masks, tilts, big zooms) on an app screen
  readable   body copy in text-ink-3, text faded with
             opacity: the two ways copy stops being readable

--inventory is for an existing app: it lists every UI file with its issue count
and whether it imports Formic, worst first, so a migration can be planned and
followed to the end instead of leaving the app half on the old UI.
--legacy <folder>[,<folder>…] (repeatable) skips the folders an app has not
migrated yet; --scope <folder>[,…] names the folders that are on Formic, and
scope wins over legacy for its subtree (legacy src plus scope src/pages checks
src/pages and nothing else). --config=package.json reads both lists from the
`formic` section that `formicai init` writes there (`formicai scope add
<folder>` moves a folder into scope), so a team adopts one route at a time and
the gate never shouts about the rest: a file given by name that sits in a
legacy folder is skipped with a note, not refused, and when nothing is in
scope the gate prints one line and exits 0. --inventory lists the legacy files
too (they are the plan), marked as such.
Legitimate exceptions are rare; when one is real, put the reason on the same
line in a comment containing `formic-ok` and the line is skipped.
"""
import json
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True

PALETTE = r"(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)"
LINE_RULES = [
    # (kind, regex, message)
    ("colour", re.compile(r"(?<![\w&])#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\b(?![\w-])"), "a hex colour; use a token utility (text-ink, bg-surface, border-line, text-accent) and add the token first if none fits"),
    ("colour", re.compile(r"\b(?:bg|text|border|ring|fill|stroke|from|to|via|divide|outline|shadow)-" + PALETTE + r"-\d{2,3}\b"), "a Tailwind palette class; Formic colours are tokens: ink / ink-2 / ink-3, canvas / surface / field / inset / hover, line, accent, green / red / orange and their -tint"),
    ("colour", re.compile(r"\b(?:bg-white|bg-black|text-white|text-black|border-white|border-black)\b"), "white / black by name; use bg-surface or bg-canvas, text-ink, text-canvas on coloured fills, so dark mode and every palette keep contrast"),
    ("colour", re.compile(r"\btext-[\w-]*\b[^\"'`]*(?<![:\w-])opacity-(?:[1-7]0|5|25|75)\b|(?<![:\w-])opacity-(?:[1-7]0|5|25|75)\b[^\"'`]*\btext-"), "text faded with opacity; faded text is the unreadable kind. Say the hierarchy with text-ink-2 / text-ink-3 and the size ramp instead"),
    ("type", re.compile(r"\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b"), "Tailwind's type sizes; the ramp is text-caption (13, the smallest) / body / lead / title / heading / display / display-lg / display-xl"),
    ("type", re.compile(r"\btext-\[\d"), "an arbitrary font size; the ramp is integer and fixed, pick the nearest step"),
    ("type", re.compile(r"\bfont-(?:bold|extrabold|black)\b"), "font-bold; font-semibold is the maximum, for titles, names and key values, font-medium is the working weight"),
    ("type", re.compile(r"\btracking-(?:\[|tighter\b|wider\b|widest\b)"), "an off-scale tracking; only tracking-tight and tracking-wide exist"),
    ("shape", re.compile(r"\brounded(?:-[trbl]{1,2})?-(?:xs|lg|xl|2xl|3xl|4xl)\b|\brounded-\[(?![1-5]px\])|\brounded(?:-[trbl]{1,2})?(?=[\s\"'`])"), "an off-scale radius; the scale is rounded-sm 6 / chip 7 / control 8 / md 10 / card 14 / capsule 22, rounded-full for circles (tiny optical radii of 1 to 5px may stay arbitrary), and the app's radius choice rewrites all of them"),
    ("shape", re.compile(r"\bshadow-(?:sm|md|lg|xl|2xl|inner)\b|\bdrop-shadow|\bshadow-\["), "a drop shadow; containers are told apart by fill: bg-surface with shadow-card, shadow-btn or shadow-overlay"),
    ("shape", re.compile(r"cubic-bezier\("), "a cubic-bezier literal; the two curves are var(--ease-out-quint) and var(--ease-move)"),
    ("shape", re.compile(r"\b(?:w|max-w|min-w|h|min-h)-\[\d+px\]"), "a hardcoded pixel dimension on layout; roots are fluid (w-full plus a max-w-* cap) and heights come from content or the control scale"),
    ("shape", re.compile(r"\bh-screen\b"), "h-screen; app shells use h-dvh so mobile browser chrome does not clip the rail"),
    ("element", re.compile(r"<button\b"), "a raw <button>; use Button (10 variants, 4 sizes) or IconButton, which carry the control metrics, the focus ring and the optical text trim"),
    ("element", re.compile(r"<input\b(?![^>]*type=\"(?:hidden|file)\")"), "a raw <input>; use Input, Textarea, Select, Checkbox, Switch, Slider, DatePicker or OTPInput"),
    ("element", re.compile(r"<(?:select|textarea)\b"), "a raw form element; use Select / Textarea"),
    ("element", re.compile(r"<table\b"), "a raw <table>; use DataTable (columns, rows, selection, row actions, footer paging, empty state)"),
    ("element", re.compile(r"<svg\b"), "an inline <svg>; icons are <Icon name=…/> from primitives (Phosphor), charts come from charts.tsx"),
    ("import", re.compile(r"from\s+[\"'](?:lucide-react|@heroicons/|react-icons|@tabler/icons|@radix-ui|@mui/|antd|@chakra-ui|@headlessui|recharts|chart\.js|react-chartjs|victory|nivo|@nivo|framer-motion|motion/react|@shadcn|cmdk|vaul|sonner)"), "a second UI kit, icon set, chart or motion library; Formic ships all of these and a mix reads as two products"),
    ("readable", re.compile(r"(?<![:\w-])text-ink-3\b[^\"'`]*(?<![:\w-])(?:text-body|text-lead)\b|(?<![:\w-])(?:text-body|text-lead)\b[^\"'`]*(?<![:\w-])text-ink-3\b"), "body copy in the mutest ink; text-ink-3 is for eyebrows, captions and hints, running text is text-ink or text-ink-2"),
]
LANDING_MOTION = re.compile(r"\bmotion-(?:line|uncover|parallax|tilt|zoom|reveal)\b")
SHELLS = ("<AppSidebar", "<ProjectSidebar", "<TopBar")
JSX = re.compile(r"<[a-z][\w-]*[\s/>]")  # a lowercase tag: markup of its own. A file that only composes components (App.tsx) is fine
FORMIC_IMPORT = re.compile(r"from\s+[\"'][^\"']*formic/(?:components|styles)")
FORMIC_IMPORT_ALT = re.compile(r"from\s+[\"'](?:@/formic|@formic|~/formic)")
SKIP_DIRS = ("/formic/", "node_modules", "/dist/", "/build/", "/.next/")


def check(path):
    src = path.read_text(errors="replace")
    lines = src.split("\n")
    out = []
    in_block_comment = False
    for no, line in enumerate(lines, 1):
        stripped = line.strip()
        if "formic-ok" in line:
            continue
        if in_block_comment:
            if "*/" in line:
                in_block_comment = False
            continue
        if stripped.startswith("/*") and "*/" not in stripped:
            in_block_comment = True
            continue
        if stripped.startswith("//") or stripped.startswith("*"):
            continue
        for kind, rx, msg in LINE_RULES:
            m = rx.search(line)
            if m:
                out.append((no, kind, m.group(0).strip()[:40], msg))
    renders = bool(JSX.search(src))
    imports_formic = bool(FORMIC_IMPORT.search(src) or FORMIC_IMPORT_ALT.search(src))
    if renders and not imports_formic and len(lines) > 12:
        out.append((1, "formic", path.name, "this file renders UI and imports nothing from src/formic; every screen is composed from the system's components, or it is not Formic"))
    if any(s in src for s in SHELLS) and "<AppShell" not in src:
        out.append((1, "shell", "rail", "a page mounts AppSidebar / ProjectSidebar / TopBar itself, so the sidebar choice in formic.config.json cannot reach it; wrap the page in <AppShell> (it mounts the rail the config names, the header and .page-content)"))
    if "<AppShell" in src and 'rail="none"' not in src:
        for no, line in enumerate(lines, 1):
            m = LANDING_MOTION.search(line)
            if m and "formic-ok" not in line:
                out.append((no, "motion", m.group(0), "landing page motion on a screen people work in; use motion-enter, motion-from-right or useMorph (src/formic/guides/motion.md)"))
    if "<SidebarNav" in src and "<main" in src and "page-content" not in src and "<AppShell" not in src:
        out.append((1, "shell", "<main>", "a chat page with a rail but no .page-content wrapper inside <main>; the layout choice in formic.config.json (compact / medium / full) applies through that class"))
    return out


def parse_args(argv):
    """(paths, inventory, legacy folders, scope folders) from the command line"""
    paths, legacy, scope, inventory = [], [], [], False
    it = iter(argv)
    for a in it:
        if a == "--inventory":
            inventory = True
        elif a == "--legacy":
            legacy += [x for x in next(it, "").split(",") if x]
        elif a.startswith("--legacy="):
            legacy += [x for x in a.split("=", 1)[1].split(",") if x]
        elif a == "--scope":
            scope += [x for x in next(it, "").split(",") if x]
        elif a.startswith("--scope="):
            scope += [x for x in a.split("=", 1)[1].split(",") if x]
        elif a.startswith("--config="):
            s, l = read_config(a.split("=", 1)[1])
            scope += s
            legacy += l
        elif not a.startswith("--"):
            paths.append(a)
    return paths, inventory, legacy, scope


def read_config(path):
    """(scope, legacy) from package.json's `formic` section, relative to the file"""
    p = Path(path)
    try:
        formic = json.loads(p.read_text()).get("formic") or {}
    except (OSError, ValueError):
        return [], []
    base = p.parent
    return [str(base / x) for x in formic.get("scope") or []], [str(base / x) for x in formic.get("legacy") or []]


def under(path, folders):
    p = path.resolve()
    return any(p == f or f in p.parents for f in (Path(x).resolve() for x in folders))


def in_legacy(path, legacy, scope=()):
    """legacy unless a scope folder claims the file (scope wins for its subtree)"""
    return under(path, legacy) and not under(path, scope)


def legacy_folder(path, legacy):
    p = path.resolve()
    for x in legacy:
        f = Path(x).resolve()
        if p == f or f in p.parents:
            return x
    return legacy[0] if legacy else ""


def scope_hint(path):
    """the folder to add to scope for this file: its parent, shown relative to the working directory"""
    try:
        return str(path.resolve().parent.relative_to(Path.cwd()))
    except ValueError:
        return str(path.parent)


def main():
    paths, inventory, legacy, scope = parse_args(sys.argv[1:])
    roots = [Path(p) for p in paths] or [Path("src")]
    files = []
    for r in roots:
        if r.is_file():
            files.append(r)
        elif r.is_dir():
            for ext in ("*.tsx", "*.jsx"):
                files += [p for p in r.rglob(ext) if not any(s in str(p) for s in SKIP_DIRS)]
    skipped = []
    if legacy and not inventory:
        skipped = [f for f in files if in_legacy(f, legacy, scope)]
        files = [f for f in files if f not in skipped]
        for f in skipped:
            if any(f == r for r in roots):  # named on the command line (the pre-commit hook does this): say why it is not checked
                print(f"– {f}: in a legacy folder ({legacy_folder(f, legacy)}), not checked until `formicai scope add {scope_hint(f)}` brings it in")
    if not files and skipped:
        print(f"formic: nothing in scope yet; {len(skipped)} file(s) under the legacy folder(s) {', '.join(legacy)} are not checked until `formicai scope add <folder>` brings them in")
        return
    if not files:
        raise SystemExit(f"no .tsx/.jsx files under {', '.join(str(r) for r in roots)} (the vendored src/formic folder is skipped on purpose{', and so are the legacy folders ' + ', '.join(legacy) if legacy else ''})")
    total = 0
    results = {f: check(f) for f in sorted(files)}
    if inventory:
        rows = sorted(results.items(), key=lambda kv: (-len(kv[1]), str(kv[0])))
        pending = [f for f, hits in rows if hits]
        gated = bool(legacy)
        print(f"{'issues':>6}  {'formic':<7} {'gated':<7} file" if gated else f"{'issues':>6}  {'formic':<7} file")
        in_legacy_count = 0
        for f, hits in rows:
            src = f.read_text(errors="replace")
            on = "yes" if (FORMIC_IMPORT.search(src) or FORMIC_IMPORT_ALT.search(src)) else "no"
            if gated:
                is_legacy = in_legacy(f, legacy, scope)
                in_legacy_count += is_legacy and bool(hits)
                print(f"{len(hits):>6}  {on:<7} {'legacy' if is_legacy else 'yes':<7} {f}")
            else:
                print(f"{len(hits):>6}  {on:<7} {f}")
        tail = f" {in_legacy_count} of them in legacy folders, listed because they are the plan, not gated until `formicai scope add <folder>` brings them in." if gated and in_legacy_count else ""
        print(f"\n{len(pending)} of {len(files)} file(s) still to migrate.{tail} Convert them one by one, worst first, and run this without --inventory until it prints clean; a file half on Formic is not done.")
        sys.exit(1 if pending else 0)
    for f, hits in results.items():
        if not hits:
            continue
        total += len(hits)
        print(f"{f}")
        for no, kind, found, msg in hits:
            print(f"  ✗ {no:>4}  {kind:<8} {found:<40} {msg}")
    if total:
        flagged = sum(1 for hits in results.values() if hits)
        print(f"\n{total} usage issue(s) in {flagged} of {len(files)} file(s). Import the component, use the token, or put the reason on the line as `formic-ok`. See AGENTS.md → Build protocol." + (" This app is only partly on Formic: `--inventory` lists what is left, and AGENTS.md → Migrating an existing app says how to finish." if flagged > 1 else ""))
        sys.exit(1)
    print(f"formic: {len(files)} file(s) built on the system — tokens, ramp, radii, Formic components, no second kit" + (f" ({len(skipped)} file(s) in legacy folders not checked)" if skipped else ""))


if __name__ == "__main__":
    main()
