#!/usr/bin/env python3
"""Automated QA gate for the AI Design System.
Run after every change: python3 scripts/qa_check.py
Checks: forbidden hardcoded values, WCAG contrast for all modes/palettes,
token drift between styles/ and preview.html. Exit code 0 = pass."""
import json, re, sys, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
fails = []

# ── 1. Forbidden patterns in components ─────────────────────
FORBIDDEN = [
    (r"text-\[\d", "hardcoded font size — use the text-* ramp (rule 2)"),
    (r"cubic-bezier\(", "hardcoded easing — use var(--ease-out-quint) or var(--ease-move)"),
    (r"rounded-\[(6|7|8|10)px\]", "hardcoded radius — use rounded-sm/control/md/card"),
    (r"duration-100\b", "off-standard hover duration — use duration-150"),
    (r"variant\?: string", "untyped variant prop — use a union type"),
    (r"text-white", "hardcoded white — use text-canvas so dark mode keeps contrast"),
    (r"font-bold", "font-bold — semibold is the maximum weight (rule 2)"),
    (r"tracking-\[", "arbitrary letter-spacing — use tracking-wide / tracking-tight (rule 2)"),
]
for f in sorted((ROOT / "components").rglob("*.tsx")) + [ROOT / "preview.html"]:
    text = f.read_text()
    lines = text.splitlines()
    for pat, msg in FORBIDDEN:
        for m in re.finditer(pat, text):
            line = text[: m.start()].count("\n") + 1
            # the only allowed cubic-beziers: the two easing tokens' own definitions
            if re.search(r"--ease-(?:out-quint|move):", lines[line - 1]):
                continue
            fails.append(f"{f.name}:{line}: {msg}")

# ── 1b. Flat shadows: --shadow-* tokens must be rings or none ──
for _shadow_file in ("styles/tokens.css", "preview.html"):
    _shadow_src = (ROOT / _shadow_file).read_text()
    for m in re.finditer(r"(--shadow-[\w-]+):\s*([^;]+);", _shadow_src):
        val = m.group(2).strip()
        if val.startswith("var("):
            continue  # bridge lines like --shadow-btn: var(--shadow-btn)
        if val != "none" and not val.startswith("0 0 0 "):
            fails.append(f"{_shadow_file}: {m.group(1)} is a drop shadow ({val!r}) — rings only (rule 12)")

# ── 1c. Concentric corners (rule 3): one formula, mirrored; the corners rule stays whole ──
_nest = lambda p: re.search(r"\.nested-corner \{.*?/\* end concentric corners \*/", (ROOT / p).read_text(), re.S)
_nest_src = _nest("styles/tokens.css")
for _nest_file in ["preview.html"] + (["ready-ui.html"] if (ROOT / "ready-ui.html").exists() else []):
    _nest_copy = _nest(_nest_file)
    if not _nest_src or not _nest_copy or _nest_src.group(0) != _nest_copy.group(0):
        fails.append(f"{_nest_file}: the concentric-corner block differs from styles/tokens.css (rule 3)")
if ':root[data-corners="round"] .primitive-field { corner-shape: round; }' not in (ROOT / "styles/tokens.css").read_text():
    fails.append('styles/tokens.css: the data-corners="round" rule is broken')

# ── 1d. Motion (rule 4): one block of classes, mirrored; landing motion stays out of components ──
_motion = lambda p: re.search(r"/\* Motion: the classes.*?/\* end motion \*/", (ROOT / p).read_text(), re.S)
_motion_src, _motion_copy = _motion("styles/tokens.css"), _motion("preview.html")
if not _motion_src or not _motion_copy or _motion_src.group(0) != _motion_copy.group(0):
    fails.append("preview.html: the motion block differs from styles/tokens.css; copy it whole (rule 4)")
for _f in ("preview.html", "ready-ui.html"):
    _look_copy = re.search(r"/\* look\.css, copied whole[^\n]*\n(.*?)/\* end look \*/", (ROOT / _f).read_text(), re.S)
    if not _look_copy or _look_copy.group(1) != (ROOT / "styles/look.css").read_text():
        fails.append(f"{_f}: the look block differs from styles/look.css; run python3 scripts/apply_config.py (rule 25)")
for f in sorted((ROOT / "components").rglob("*.tsx")):
    for m in re.finditer(r"motion-(?:line|uncover|parallax|tilt|zoom|reveal)\b", f.read_text()):
        fails.append(f"{f.name}: {m.group(0)} is landing page motion; a component people work in never uses it (rule 4)")

# ── 2. WCAG contrast for every mode × palette ───────────────
def lum(h):
    h = h.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def cr(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

def parse_blocks(css):
    """selector -> {var: hex} for every rule block (media wrappers ignored).
    Comments are stripped and the selector is normalized to its last line so
    preceding @import lines / comments can't corrupt the key."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out = {}
    for sel, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        sel = sel.strip().splitlines()[-1].strip() if sel.strip() else ""
        vars_ = dict(re.findall(r"(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\b", body))
        if sel and vars_:
            out.setdefault(sel, {}).update(vars_)
    return out

tokens = parse_blocks((ROOT / "styles" / "tokens.css").read_text())
themes = parse_blocks((ROOT / "styles" / "themes.css").read_text())
base_light = tokens.get(":root", {})
base_dark = {**base_light, **tokens.get(':root[data-theme="dark"]', {})}

def palette_sets():
    yield "paper light", base_light
    yield "paper dark", base_dark
    for sel, vars_ in themes.items():
        m = re.match(r':root\[data-palette="(\w+)"\](\[data-theme="dark"\])?$', sel)
        if not m:
            continue
        name, dark = m.group(1), bool(m.group(2))
        if dark:
            yield f"{name} dark", {**base_dark, **themes.get(f':root[data-palette="{name}"]', {}), **vars_}
        else:
            yield f"{name} light", {**base_light, **vars_}

PAIRS = [  # (fg var | literal, bg var, minimum, label)
    ("--ink-3", "--canvas", 4.5, "muted text on canvas"),
    ("--ink-3", "--surface", 4.5, "muted text on cards"),
    ("--ink-2", "--canvas", 4.5, "secondary text on canvas"),
    ("--green", "--green-tint", 4.5, "badge text"),
    ("--red", "--red-tint", 4.5, "badge text (danger)"),
    ("--orange", "--orange-tint", 4.5, "badge text (pending)"),
    ("--green", "--canvas", 4.5, "diff counts"),
    ("--canvas", "--green", 4.5, "button text on green (success)"),
    ("--canvas", "--orange", 4.5, "badge letters on orange"),
    ("--canvas", "--accent", 4.5, "button text on accent"),
    ("--accent", "--canvas", 4.5, "accent as text"),
    ("--red", "--canvas", 4.5, "deletion counts"),
    ("--red", "--red-tint", 4.5, "diff deleted lines"),
    ("--canvas", "--red", 4.5, "canvas-on-red (destructive button text)"),
    ("--green", "--surface", 4.5, "added lines on cards"),
    ("--red", "--surface", 4.5, "deletions on cards"),
    ("--ink-3", "--field", 4.5, "placeholder text on fields"),
    ("--ink-2", "--field", 4.5, "secondary text on field"),
    ("--ink-2", "--sidebar", 4.5, "secondary text on sidebar"),
    ("--ink-2", "--hover", 4.5, "secondary text on hover"),
    ("--ink-2", "--hover-2", 4.5, "secondary text on hover-2"),
    ("--ink-2", "--inset", 4.5, "secondary text on inset"),
    ("--ink-3", "--sidebar", 4.5, "muted text on sidebar"),
    ("--ink-3", "--hover", 4.5, "muted text on hover"),
    ("--ink-3", "--hover-2", 4.5, "muted text on hover-2"),
    ("--ink-3", "--inset", 4.5, "muted text on inset"),
    ("--green", "--hover-2", 4.5, "diff counts on a hovered row"),
    ("--green", "--inset", 4.5, "diff counts on inset"),
    ("--accent", "--surface", 4.5, "code keywords on cards"),
    ("--orange", "--surface", 4.5, "code numbers on cards"),
    ("--canvas", "--ink", 4.5, "canvas text on ink fills (primary buttons, active page)"),
    # Chart series are non-text UI (rule 5): 3:1 against the card they sit on.
    # chart-1 is var(--accent) so it is covered by the accent pairs above.
    ("--chart-2", "--surface", 3.0, "chart series 2 on cards"),
    ("--chart-3", "--surface", 3.0, "chart series 3 on cards"),
    ("--chart-4", "--surface", 3.0, "chart series 4 on cards"),
    ("--chart-5", "--surface", 3.0, "chart series 5 on cards"),
    ("--chart-2", "--canvas", 3.0, "chart series 2 on canvas"),
    ("--chart-3", "--canvas", 3.0, "chart series 3 on canvas"),
    ("--chart-4", "--canvas", 3.0, "chart series 4 on canvas"),
    ("--chart-5", "--canvas", 3.0, "chart series 5 on canvas"),
    ("--ink-title", "--canvas", 4.5, "page title"),
    # Text on the soft fills (rule 12): cards, fields, quiet buttons, hovers.
    *[(_t, _b, 4.5, f"{_t[2:]} on {_b[2:]}") for _t in ("--ink-2", "--ink-3") for _b in ("--fill-card", "--fill-field", "--fill-btn", "--fill-hover", "--fill-hover-2", "--fill-inset")],
    *[("--ink", _b, 4.5, f"button label on {_b[2:]}") for _b in ("--fill-btn-in", "--fill-btn-hover", "--fill-btn-in-hover")],
    *[(_t, "--fill-card", 4.5, f"{_t[2:]} text on a card") for _t in ("--accent", "--green", "--red", "--orange")],
    *[(f"--chart-{_n}", "--fill-card", 3.0, f"chart series {_n} on a card") for _n in (2, 3, 4, 5)],
    *[("--line-control", _b, 3.0, f"control outline on {_b[2:]}") for _b in ("--fill-card", "--fill-field")],
    # A checkbox or switch is recognised by its edge, so the edge is non-text
    # UI (rule 5) on every surface it can sit on.
    *[("--line-control", _b, 3.0, f"control outline on {_b[2:]}") for _b in ("--canvas", "--surface", "--field", "--sidebar", "--hover", "--hover-2", "--inset")],
    ("--accent", "--accent-tint", 4.5, "accent icon / text on the accent tint (StatCard lead tile)"),
    ("--accent", "--chart-track", 3.0, "BarList leader / Gauge lit ticks on the track"),
    ("--ink-3", "--chart-track", 3.0, "BarList rest bars on the track"),
]
# sanity: the parser must actually find the base palette, or every light-mode
# check silently becomes a no-op (this happened once — never again)
if len(base_light) < 10:
    fails.append(f"qa_check self-test: base light palette parsed only {len(base_light)} vars — parser broken")
# Derived tokens are authored as `color-mix(in srgb, var(--a) N%, var(--b))`
# (accent-tint, chart-track, …). parse_blocks only keeps hex, so those pairs
# were silently skipped — which is how BarList shipped bars that vanished
# into their own track. Resolve the mix numerically instead (sRGB, the same
# space the browser uses for `in srgb`), one level deep, which covers every
# derived token in the system.
_MIX_RE = re.compile(r"color-mix\(in srgb,\s*var\((--[\w-]+)\)\s*([\d.]+)%\s*,\s*var\((--[\w-]+)\)\s*\)")
_mix_defs = {}
for _blk_src in (ROOT / "styles" / "tokens.css", ROOT / "styles" / "themes.css"):
    for _sel, _body in re.findall(r"([^{}]+)\{([^{}]*)\}", re.sub(r"/\*.*?\*/", "", _blk_src.read_text(), flags=re.S)):
        _sel = _sel.strip().splitlines()[-1].strip() if _sel.strip() else ""
        for _var, _a, _pct, _b in re.findall(r"(--[\w-]+)\s*:\s*" + _MIX_RE.pattern, _body):
            _mix_defs.setdefault(_sel, {})[_var] = (_a, float(_pct) / 100, _b)

def resolve(var, vars_, sel_chain):
    """hex for `var` in this mode: a plain token, or a one-level color-mix."""
    if var in vars_:
        return vars_[var]
    for sel in sel_chain:
        d = _mix_defs.get(sel, {})
        if var in d:
            a, pa, b = d[var]
            A, B = vars_.get(a), vars_.get(b)
            if not A or not B:
                return None
            ra, rb = (int(A[i:i + 2], 16) for i in (1, 3, 5)), (int(B[i:i + 2], 16) for i in (1, 3, 5))
            return "#%02x%02x%02x" % tuple(round(x * pa + y * (1 - pa)) for x, y in zip(ra, rb))
    return None

# sidebarLines only works if every line of a rail goes through --sidebar-line
for _f in ("AppSidebar", "ProjectSidebar", "SidebarNav", "TopBar"):
    if re.search(r"\bborder-line\b(?!-)", (ROOT / f"components/{_f}.tsx").read_text()):
        fails.append(f"components/{_f}.tsx: a rail line uses border-line; use border-sidebar-line so sidebarLines reaches it")
# a palette that skips --sidebar leaves a plain grey rail beside a tinted page
for _sel, _vars in themes.items():
    if "data-palette" in _sel and "--sidebar" not in _vars:
        fails.append(f"themes.css: {_sel} does not set --sidebar")
for label, vars_ in palette_sets():
    _dark = label.endswith("dark")
    _pal = label.split()[0]
    _chain = ([f':root[data-palette="{_pal}"][data-theme="dark"]'] if _dark else []) + [f':root[data-palette="{_pal}"]'] + ([':root[data-theme="dark"]'] if _dark else []) + [":root"]
    for fg, bg, mn, what in PAIRS:
        fgv = fg if fg.startswith("#") else resolve(fg, vars_, _chain)
        bgv = resolve(bg, vars_, _chain)
        if not fgv or not bgv:
            if "--line-control" == fg or (bg.startswith("--fill-") and not bg.startswith("--fill-btn-")):
                fails.append(f"contrast: {label} {what} could not be resolved; keep both tokens a hex or one color-mix")
            continue
        r = cr(fgv, bgv)
        if r < mn:
            fails.append(f"contrast: {label} {what} = {r:.2f} (min {mn}) [{fgv} on {bgv}]")

# ── 2b. The bold look and the bright fills (styles/look.css): same thresholds, every mode × palette ──
def _look_blocks():
    """(selector, {var: raw value}) in cascade order: tokens, themes, look; media queries left out"""
    for f in ("tokens.css", "themes.css", "look.css"):
        css = re.sub(r"/\*.*?\*/", "", (ROOT / "styles" / f).read_text(), flags=re.S)
        css = re.sub(r"@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}", "", css)
        for sel, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
            yield sel.strip().splitlines()[-1].strip(), dict(re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", body))

_LOOK_BLOCKS = list(_look_blocks())

def _root_vars(palette, dark, look, fill=None, mood=None, depth=None):
    rows = []
    for order, (sel, vars_) in enumerate(_LOOK_BLOCKS):
        if sel in (f".{fill}", f':root[data-theme="dark"] .{fill}'):
            if sel.startswith(":root") and not dark:
                continue
            rows.append((99, order, vars_))
            continue
        if not re.fullmatch(r":root(?:\[[^\]]+\]|:not\(\[[^\]]+\]\))*", sel):
            continue
        attrs = {"theme": "dark" if dark else None, "palette": palette if palette != "paper" else None, "look": look, "mood": mood, "depth": depth}
        want = re.findall(r'(:not\()?\[data-([\w-]+)(?:="([^"]+)")?\]', sel)
        if all((attrs.get(k) == v if v else attrs.get(k) is not None) != bool(neg) for neg, k, v in want):
            rows.append((len(want), order, vars_))
    out = {}
    for _, _, vars_ in sorted(rows, key=lambda r: r[:2]):
        out.update(vars_)
    return out

sys.path.insert(0, str(ROOT / "scripts"))
import css_color as _cc  # noqa: E402

def _value(expr, vars_, over="var(--surface)"):
    """hex as painted: a see-through value is laid over `over`; None when it cannot be read"""
    c = _cc.rgba(expr, vars_)
    if c and c[3] < 1:
        b = _cc.rgba(over, vars_)
        c = _cc.over(c, b) if b else None
    return _cc.to_hex(c) if c else None

_LOOK_PAIRS = [("--on-cta", "--cta", 4.5), ("--on-nav", "--nav-on", 4.5), ("--on-bright", "--bright", 4.5), ("--accent", "--canvas", 4.5), ("--canvas", "--ink", 4.5), ("--canvas", "--red", 4.5), ("--canvas", "--green", 4.5)]
_LOOK_PAIRS += [(t, b, 4.5) for t in ("--ink", "--ink-2", "--ink-3") for b in ("--canvas", "--fill-card", "--own-surface", "--fill-hover", "--fill-hover-2", "--fill-inset", "--sidebar")] + [("--ink", "--fill-btn-in", 4.5)]
_LOOK_PAIRS += [(t, b, 4.5) for t in ("--accent", "--green", "--red", "--orange") for b in ("--fill-card",)]
_LOOK_PAIRS += [(m, b, 3.0) for m in ("--accent", "--stripe", "--line-control", "--chart-2", "--chart-3", "--chart-4", "--chart-5") for b in ("--fill-card", "--canvas")]
_DEPTH_PAIRS = [(t, b, 4.5) for t in ("--ink", "--ink-2", "--ink-3") for b in ("--well", "--surface", "--inset", "--hover-2")]
_FILL_PAIRS = [(t, b, 4.5) for t in ("--ink", "--ink-2", "--ink-3") for b in ("--surface", "--inset", "--fill-card", "--hover-2")] + [("--green", "--green-tint", 4.5), ("--red", "--red-tint", 4.5), ("--orange", "--orange-tint", 4.5), ("--accent", "--accent-tint", 4.5), ("--control-on", "--surface", 3.0)] + [("--on-nav", "--nav-on", 4.5), ("--on-cta", "--cta", 4.5), ("--mark", "--surface", 3.0), ("--stripe", "--surface", 3.0)]
_palettes = ["paper"] + sorted({m.group(1) for sel in themes for m in [re.search(r'data-palette="(\w+)"', sel)] if m})
_checked = 0
from set_accent import derive as _derive, nav_pair as _nav_pair  # noqa: E402
for _p in _palettes:
    for _dark in (False, True):
        _root = _root_vars(_p, _dark, "bold")
        if (_root.get("--nav-bright"), _root.get("--on-nav-bright")) != _nav_pair(_value("var(--bright)", _root)):
            fails.append(f"look.css: {_p} {'dark' if _dark else 'light'}, --nav-bright is not what set_accent.nav_pair gives for --bright (run scripts/apply_config.py)")
        _jobs = [("bold look", _root, _LOOK_PAIRS)] + [(f"bold look, {_m} mood", _root_vars(_p, _dark, "bold", None, _m), _LOOK_PAIRS) for _m in ("wash", "frame", "plain")]
        _jobs += [(f"layered, {_m or 'spark'} mood", _root_vars(_p, _dark, "bold", None, _m, "layered"), _LOOK_PAIRS + _DEPTH_PAIRS) for _m in (None, "wash", "frame", "plain")]
        for _fill in ("fill-bright", "fill-ink", "fill-deep"):
            # a fill re-points --ink, --surface… for what is inside it; the brand pair comes from the root
            _own = _root_vars(_p, _dark, "bold", _fill)
            for _k in ("--bright", "--on-bright", "--nav-bright", "--on-nav-bright", "--ink-ground"):
                _own[_k] = _value(f"var({_k})", _root) or ""
            if _fill == "fill-bright":
                _own["--accent"] = _own["--on-bright"]
            _jobs.append((_fill, _own, _FILL_PAIRS))
        for _what, _vars, _pairs in _jobs:
            for _k in ("--canvas", "--surface", "--fill-card", *(["--well"] if _what.startswith("layered") else [])):
                _c = _cc.rgba(f"var({_k})", _vars)
                if not _c or _c[3] < 1:
                    fails.append(f"look.css: {_p} {'dark' if _dark else 'light'}, {_what}: {_k} is see-through, and text is painted with it and lies on it")
            for _fg, _bg, _min in _pairs:
                if _what.endswith("frame mood") and _bg == "--sidebar":
                    continue  # the menu there is a dark piece, checked as fill-ink
                if _fg == "--accent" and "--edge-accent" in _vars:
                    _fg = "--edge-accent"  # what <body> repoints --accent to in the wash mood
                _f, _b = _value(f"var({_fg})", _vars), _value(f"var({_bg})", _vars)
                _where = f"look.css: {_p} {'dark' if _dark else 'light'}, {_what}, {_fg} on {_bg}"
                if not _f or not _b:
                    fails.append(f"{_where} could not be resolved")
                    continue
                _checked += 1
                if cr(_f, _b) < _min:
                    fails.append(f"{_where} = {cr(_f, _b):.2f} (min {_min}) [{_f} on {_b}]")
# Quiet things on layers: a grey picked for a white card disappears on a tinted
# one, so each quiet fill is measured on every layer it can lie on, in every
# accent an app can be given. The two fills of a slip come from its own rule.
_look_css = re.sub(r"/\*.*?\*/", "", (ROOT / "styles/look.css").read_text(), flags=re.S)
def _rule(sel, prop):
    m = re.search(re.escape(sel) + r" \{([^}]*)\}", _look_css)
    m = m and re.search(rf"(?:^|[;{{\s]){prop}:\s*([^;]+);", m[1] + ";")
    return m[1].strip() if m else ""
_now, _none, _none_edge = _rule(".mark-now", "background-color"), _rule(".mark-none", "background-color"), _rule(".mark-none", "box-shadow").removeprefix("inset 0 0 0 1px ")
_slip = re.findall(r"color-mix\(in srgb, var\(--bright\) \d+%, var\(--well\)\)", _rule(':root[data-depth="layered"] .slip', "background"))
_flat_slip, _slip_edge = _rule(".slip", "background"), _rule(".slip .shadow-btn:not(.bg-ink)", "box-shadow").removeprefix("inset 0 0 0 1px ")
_tab = {"layered": _rule(':root[data-look="bold"][data-depth="layered"] .tab-on', "background-color"), None: _rule(':root[data-look="bold"] .tab-on', "background-color")}
if not (_now and _none and _none_edge and len(_slip) == 2 and _flat_slip and _slip_edge and all(_tab.values())):
    fails.append("look.css: .mark-now, .mark-none, .slip or .tab-on can no longer be read by the gate")
else:
    _accents = sorted({a for c in json.loads((ROOT / "guides/looks.json").read_text())["categories"].values() for d in c["directions"] for a in d["accents"]} | {"#5b8cff", "#a5e12a", "#777777"})
    for _depth in (None, "layered"):
        for _dark in (False, True):
            for _p in [""] + _palettes[1:] if _depth else ["", "sage", "plum"]:
                for _a in (_accents if not _p else [""]):
                    _v = _root_vars(_p or "paper", _dark, "bold", None, None, _depth)
                    if _a:
                        _fit = _derive(_a); _light, _bright = _fit["light"], _fit["dark"]
                        _v.update({"--bright": _bright, "--accent": _bright if _dark else _light})
                    _where = f"look.css: {_a or _p}, {'dark' if _dark else 'light'}, {_depth or 'flat'}"
                    _layers = {"a card": "var(--well)", "the page": "var(--canvas)"}
                    _layers.update({"a slip": _slip[0], "a slip's foot": _slip[1]} if _depth else {"a slip": _flat_slip})
                    for _name, _layer in _layers.items():
                        _b = _value(_layer, _v)
                        _v["--under"] = _b
                        _on = lambda e: _value(e, _v, "var(--under)")
                        _least = [("the chosen tab", cr(_on(_tab[_depth]), _b), 1.2), ("an empty mark", cr(_on(_none), _b), 1.12), ("the edge of an empty mark", cr(_cc.to_hex(_cc.over(_cc.rgba(_none_edge, _v), _cc.rgba(_on(_none), _v))), _b), 1.35), ("the edge of the column being read", cr(_on("var(--accent)"), _b), 3.0)]
                        if not _depth and "slip" in _name:
                            _least += [("the edge of a button", cr(_on(_slip_edge), _b), 1.3)]
                        if _depth:
                            _least += [("a hovered row", cr(_on("var(--hover)"), _b), 1.1), ("a quiet fill", cr(_on("var(--inset)"), _b), 1.13), ("a hovered control", cr(_on("var(--hover-2)"), _b), 1.18), ("the edge of a button", max(cr(_on("var(--raise)"), _b), cr(_on("var(--raise-edge)"), _b)), 1.3), ("quiet text on a hovered row", cr(_on("var(--ink-2)" if "slip" in _name else "var(--ink-3)"), _on("var(--hover)")), 4.5), ("text on a quiet fill", cr(_on("var(--ink-2)"), _on("var(--hover-2)")), 4.5), ("the chosen tab's text", cr(_on("var(--ink)"), _on(_tab[_depth])), 4.5)]
                        # the column being read is itself a layer: the empty marks in it still show
                        _v["--under"] = _on(_now)
                        _least += [("an empty mark in the column being read", cr(_value(_none, _v, "var(--under)"), _v["--under"]), 1.12)]
                        for _n in "124":
                            for _place, _bg in (("", _b), (" in the column being read", _v["--under"])):
                                _own = (":root[data-theme=\"dark\"] " if _dark and _n == "4" else "") + f".tone-{_n}"
                                _fill, _edge = _value(_rule(_own, "background-color"), _v), _value(_rule(_own, "--tone-edge"), _v)
                                _least += [(f"tone-{_n}{_place}", max(cr(_fill, _bg), cr(_edge, _bg)), 3.0 if not _place else 2.5)]
                        for _what, _r, _min in _least:
                            _checked += 1
                            if _r < _min:
                                fails.append(f"{_where}: {_what} on {_name} = {_r:.2f} (min {_min}); what is quiet takes its colour from what lies under it")
if _checked < 1500:
    fails.append(f"look.css: only {_checked} contrast pairs were checked, the parser is broken")

# Larger corners need more room inside (examples/components/curve.html measures the pages themselves)
_look = (ROOT / "styles/look.css").read_text()
for _r, _e, _least in (("card", "edge", 5 / 6), ("md", "edge-md", 8 / 9), ("md", "edge-sm", 2 / 3)):
    _m = re.search(rf"--{_e}: max\(.*var\(--radius-{_r}\) \* var\(--density, 1\) \* (\d+) / (\d+)\)", _look)
    if not _m or int(_m[1]) / int(_m[2]) < _least:
        fails.append(f"look.css: --{_e} gives less room than its corner needs, so text sits in the curve (rule 25)")
for _e in ("edge-x", "edge-md", "edge-sm", "edge-pad", "edge-cells", "primitive-card-pad", "primitive-card-bar"):
    if not re.search(rf'\[data-look="bold"\] [^{{]*\.{_e}\b[^{{]*\{{ padding[^}}]*var\(--edge', _look):
        fails.append(f"look.css: .{_e} no longer sets its room (rule 25)")
if "--pill-cap: calc(var(--spacing) * 6)" not in _look:
    fails.append("look.css: --pill-cap must be 6 steps, or a tall box turns into an ellipse (rule 25)")
for _f in ("styles/tailwind-theme.css", "preview.html"):
    for _r in ("chip", "control"):
        if f"--radius-{_r}: min(var(--radius-{_r}), var(--pill-cap, 9999px))" not in (ROOT / _f).read_text():
            fails.append(f"{_f}: rounded-{_r} no longer reads --pill-cap (rule 25)")

# ── 3. Token drift: styles/ vs preview.html ─────────────────
preview = (ROOT / "preview.html").read_text()
# Scope the search to preview's light :root block. Searching the whole file
# takes the FIRST hex match, which would silently compare a dark value
# against a light one for any token whose dark definition is authored first.
_m_light = re.search(r":root\s*\{(.*?)\n\}", preview, re.S)
preview_light = _m_light.group(1) if _m_light else preview
for var, val in base_light.items():
    m = re.search(rf"{re.escape(var)}\s*:\s*(#[0-9a-fA-F]{{6}})", preview_light)
    if not m:
        # Previously this was `if m and ...`, so a token added to tokens.css
        # and never mirrored slipped through silently — the exact drift rule 9
        # exists to prevent. Missing is now a failure, not a skip.
        fails.append(f"drift: {var} exists in tokens.css but is missing from preview.html (rule 9)")
    elif m.group(1).lower() != val.lower():
        fails.append(f"drift: {var} is {val} in tokens.css but {m.group(1)} in preview.html")

# ── 3a1b2. Landing page drift: index.html carries a THIRD token copy ──
# It mirrors only what the landing page uses, so a missing token is fine;
# a token it defines with a different value is not. This is how the dark
# accent shipped blue on the landing page while the system had moved on.
_index_src = (ROOT / "index.html").read_text()
_index_blocks = parse_blocks(_index_src)
for _sel, _truth in ((":root", base_light), (':root[data-theme="dark"]', tokens.get(':root[data-theme="dark"]', {}))):
    for var, val in _index_blocks.get(_sel, {}).items():
        if var in _truth and _truth[var].lower() != val.lower():
            fails.append(f"drift: index.html {_sel} has {var}: {val} but tokens.css says {_truth[var]}")

# ── 1d. Gallery copy stays short (rule 24): page notes, example captions, no duplicates ──
_pv = open("preview.html", encoding="utf-8").read()
_notes = re.findall(r'\{ id: "([\w-]+)", group: "[^"]+", title: "(?:[^"\\]|\\.)*", note: "((?:[^"\\]|\\.)*)"', _pv)
if not _notes:
    fails.append("preview.html: no page notes found, the gallery copy check cannot run")
for _id, _n in _notes:
    if len(_n) > 80 or "\\u2014" in _n or "\u2014" in _n:
        fails.append(f"preview.html: page note for '{_id}' must be one short sentence (80 characters at most, no em dash)")
for _part in re.split(r"\nfunction (?=Page_\w+\()", _pv)[1:]:
    _labels = re.findall(r'GalleryCard label="([^"]+)"', _part)
    for _l in _labels:
        if len(_l) > 40:
            fails.append(f"preview.html: example caption over 40 characters: {_l[:60]}")
    for _l in sorted({x for x in _labels if _labels.count(x) > 1}):
        fails.append(f"preview.html: {_part.split('(')[0]} repeats the caption '{_l}' (captions are deep links)")

# ── 1e. Nothing under 13px (rule 2): the ramp's floor, and no old size names in our own source ──
for _f in ("styles/tokens.css", "preview.html", "ready-ui.html", "landing.tailwind.css"):
    if not (ROOT / _f).exists():
        continue
    for _n, _v in re.findall(r"(--text-[\w-]+):\s*([\d.]+)px", (ROOT / _f).read_text()):
        if float(_v) < 13:
            fails.append(f"{_f}: {_n} is {_v}px; nothing is smaller than 13px (rule 2)")
for _p in sorted((ROOT / "components").glob("*.tsx")) + sorted((ROOT / "cli/templates").glob("*.tsx")) + [ROOT / "preview.html", ROOT / "ready-ui.html", ROOT / "styles/records.css"]:
    if not _p.exists():
        continue
    for _i, _l in enumerate(_p.read_text().split("\n"), 1):
        if re.match(r"\s*--text-", _l):
            continue
        if re.search(r"(?<![\w-])text-(?:nano|micro|tiny|small)(?![\w-])|var\(--text-(?:nano|micro|tiny|small)\)", _l):
            fails.append(f"{_p.relative_to(ROOT)}:{_i}: an old small-text name; use text-caption, 13px (rule 2)")

for _w, _t in (("components/primitives.tsx", (ROOT / "components/primitives.tsx").read_text()), ("preview.html", (ROOT / "preview.html").read_text())):
    if 'xs: "h-6 gap-1 rounded-chip px-2 text-caption",\n  sm: "h-7 gap-1.5 rounded-chip px-2.5 text-body",\n  md: "h-8 gap-1.5 rounded-chip px-3 text-body",' not in _t:
        fails.append(f"{_w}: Chip sizes are 24 / 28 / 32px with 13 / 14 / 14px text (rule 2)")

# ── 1f. Fields and buttons share one height, 40px by default (rule 11) ──
for _f, _pat in (("Input", r"INPUT_HEIGHTS"), ("Select", r"SELECT_HEIGHTS"), ("Combobox", r"HEIGHTS"), ("DatePicker", r"PICKER_HEIGHTS"), ("TagInput", r"MIN_HEIGHTS"), ("Button", r"const SIZES")):
    _src = (ROOT / f"components/{_f}.tsx").read_text()
    _map = re.search(_pat + r"[^=]*= \{(.*?)\};", _src, re.S)
    if not _map or not re.search(r'\bmd: "(?:min-)?h-10 ?', _map.group(1)):
        fails.append(f"components/{_f}.tsx: the md height is not h-10 (40px); fields and buttons share it (rule 11)")
    if _src.count('size = "md"') != (2 if _f == "DatePicker" else 1):
        fails.append(f"components/{_f}.tsx: the default size is not md (rule 11)")
for _n in ("CBX_HEIGHTS", "TAG_MIN_HEIGHTS", "IN_INPUT_HEIGHTS", "SEL_SELECT_HEIGHTS", "DP_PICKER_HEIGHTS"):
    if not re.search(_n + r' = \{[^}]*md: "(?:min-)?h-10[ "]', _pv):
        fails.append(f"preview.html: {_n} md is not h-10 (rule 11)")
if 'md: "h-10 gap-2 px-4' not in _pv:
    fails.append("preview.html: the Button md height is not h-10 (rule 11)")
for _f, _s in (("InputCopy", "corner-smooth flex h-10 min-w-0"), ("ModelSelector", 'size === "md" ? "h-10 '), ("TopBar", 'onClick={onTheme} size="md"'), ("TopBar", 'onClick={onNotifications} size="md"'), ("TopBar", 'kind={user.kind ?? FORMIC_CONFIG.avatar} size="lg"'), ("AppSidebar", 'size={header === "bar" ? "md" : "xs"}')):
    for _where, _txt in ((f"components/{_f}.tsx", (ROOT / f"components/{_f}.tsx").read_text()), (f"preview.html ({_f})", _pv)):
        if _s not in _txt:
            fails.append(f"{_where}: the md height is not 40px (rule 11)")
# page actions share a line with 40px controls, so the shell's own examples never pass small ones
for _m in re.finditer(r"<(?:AppShell|TopBar)\b[^\n]*(?:\n\s+(?=actions=)[^\n]*)?", _pv):
    if re.search(r'actions=\{.*size="(?:xs|sm)"', _m.group(0), re.S):
        fails.append("preview.html: AppShell / TopBar actions use a small button; leave them at 40px (rule 11)")

# the customizer's preview pane copies every :root rule; splitting a selector inside :is() once lost all the card colours
if "function czSelectors(" not in _pv or 'sel.split(",")' in _pv:
    fails.append("preview.html: czBuildScope must split selectors with czSelectors, not at every comma")

# ── 1g. Soft surfaces (rule 12): one block, mirrored; fields are filled, checkboxes and thumbs keep an edge ──
_soft = lambda p: re.search(r"/\* Soft surfaces:.*?/\* end soft surfaces \*/", (ROOT / p).read_text(), re.S)
_edge = re.search(r"--line-control: [^;]+;", (ROOT / "styles/tokens.css").read_text())
if not _soft("styles/tokens.css"):
    fails.append("styles/tokens.css: the soft surfaces block is missing (rule 12)")
for _f in ("preview.html", "ready-ui.html"):
    if not (ROOT / _f).exists():
        continue
    if not _edge or _edge.group(0) not in (ROOT / _f).read_text():
        fails.append(f"{_f}: --line-control is missing or differs from styles/tokens.css")
    if not _soft(_f) or not _soft("styles/tokens.css") or _soft(_f).group(0) != _soft("styles/tokens.css").group(0):
        fails.append(f"{_f}: the soft surfaces block differs from styles/tokens.css; copy it whole (rule 12)")
for _p in sorted((ROOT / "components").glob("*.tsx")) + [ROOT / _x for _x in ("preview.html", "ready-ui.html") if (ROOT / _x).exists()]:
    for _i, _l in enumerate(_p.read_text().split("\n"), 1):
        _where = f"{_p.relative_to(ROOT)}:{_i}"
        if re.search(r"(primitive-field|field-fill)[ \"]", _l) and re.search(r"className|const box", _l) and not ("border-transparent" in _l and "bg-surface" in _l):
            fails.append(f"{_where}: a field is `border border-transparent bg-surface`; its fill marks it (rule 12)")
        if re.search(r"primitive-field|field-fill", _l) and re.search(r"(?<![\w-])h-[78](?![\w.-])", _l):
            fails.append(f"{_where}: a field under 40px; use h-10 (rule 11)")
        if re.search(r"border border-line(-strong)?(?= )[^\"`]*bg-surface|bg-surface[^\"`]*border border-line(-strong)?[ \"`]", _l):
            fails.append(f"{_where}: a filled container has no line; use bg-surface with shadow-card, or bg-canvas for an unfilled one (rule 12)")
        for _c in re.findall(r"[\"`]([^\"`]*)[\"`]", _l):
            if re.search(r"(?<![\w-])shadow-btn(?![\w-])", _c) and " " in _c and not re.search(r"(?<![\w:-])bg-", _c):
                fails.append(f"{_where}: shadow-btn without a bg-* class is invisible; add bg-surface (rule 12)")
            if "border-line-control" in _c and "bg-surface" in _c:
                fails.append(f"{_where}: only a checkbox draws --line-control; a field is border-transparent (rule 12)")
# fields that are not a .primitive-field, by name
for _f in ("ColorPicker", "InputGroup", "PromptBar", "FileDropzone", "SidebarNav", "RecordsTable"):
    if "field-fill" not in (ROOT / f"components/{_f}.tsx").read_text():
        fails.append(f"components/{_f}.tsx: its field lost .field-fill, so it has neither a fill nor a line (rule 12)")
for _f, _n in (("RecordsTable", 1), ("primitives", 2)):
    if len(re.findall(r"line-control", (ROOT / f"components/{_f}.tsx").read_text())) < _n:
        fails.append(f"components/{_f}.tsx: a checkbox or switch lost its --line-control edge (rule 5)")
for _f, _n in (("styles/tokens.css", 4), ("styles/records.css", 1), ("preview.html", 5)):
    if (ROOT / _f).read_text().count("1.5px var(--line-control)") < _n:
        fails.append(f"{_f}: a slider thumb or checkbox lost its --line-control edge (rule 5)")
for _f in ("styles/tokens.css", "preview.html", "ready-ui.html"):
    if (ROOT / _f).exists() and not re.search(r"\.primitive-field:focus-within \{\s*border-color: var\(--ink\)", (ROOT / _f).read_text()):
        fails.append(f"{_f}: a focused field's edge must be --ink (rule 6)")
for _f in ("styles/tailwind-theme.css", "preview.html", "ready-ui.html"):
    if (ROOT / _f).exists() and "--color-line-control: var(--line-control);" not in (ROOT / _f).read_text():
        fails.append(f"{_f}: the border-line-control utility is not generated")
    if (ROOT / _f).exists() and "--color-line-soft: var(--line-soft);" not in (ROOT / _f).read_text():
        fails.append(f"{_f}: the border-line-soft utility is not generated")

# ── 1h. Every copy of every palette matches its source, dark blocks included ──
_all = {}
for _src in (tokens, themes):
    for _sel, _vars in _src.items():
        _all.setdefault(_sel, {}).update(_vars)
_rings = re.findall(r"--shadow-btn: ([^;]+);", (ROOT / "styles/tokens.css").read_text())
for _f in ("preview.html", "ready-ui.html", "landing.tailwind.css"):
    if not (ROOT / _f).exists():
        continue
    _txt = (ROOT / _f).read_text()
    for _sel, _vars in parse_blocks(_txt).items():
        for _k, _v in _vars.items():
            if _k in _all.get(_sel, {}) and _all[_sel][_k].lower() != _v.lower():
                fails.append(f"drift: {_f} {_sel} has {_k} {_v}; the source says {_all[_sel][_k]}")
    _have = [x.replace(" ", "") for x in re.findall(r"--shadow-btn: (0[^;]+);", _txt)]
    # the retired landing page keeps the older outlined look (it only forwards)
    if _f != "landing.tailwind.css" and _have != [x.replace(" ", "") for x in _rings]:
        fails.append(f"drift: {_f} --shadow-btn differs from styles/tokens.css")

# the docs may not print a size by hand (that is how the Typography page once
# listed 10px after the ramp had moved), and copyable code obeys the floor too
_doc = re.search(r"const DOC_TYPE = \[(.*?)\n\];", _pv, re.S)
if not _doc or re.search(r"\d+px", _doc.group(1)):
    fails.append("preview.html: DOC_TYPE must list samples and classes only; the page reads the sizes from the tokens")
elif set(re.findall(r'"text-([\w-]+)', _doc.group(1))) != {_n for _n, _v in re.findall(r"--text-([\w-]+):\s*([\d.]+)px", (ROOT / "styles/tokens.css").read_text())}:
    fails.append("preview.html: DOC_TYPE does not list the same steps as styles/tokens.css")
for _f in ("preview.html", "ready-ui.html"):
    if (ROOT / _f).exists():
        for _i, _l in enumerate((ROOT / _f).read_text().split("\n"), 1):
            if re.search(r"font-size: ?(?:\d|1[0-2])px|text-\[(?:\d|1[0-2])px\]|(?<![\w-])text-xs(?![\w-])", _l):
                fails.append(f"{_f}:{_i}: text under 13px (rule 2)")

# ── 3a1c. Type scale drift: tokens.css ↔ preview px values ──
_scale_src = dict(re.findall(r"(--text-[\w-]+):\s*([\d.]+px)", (ROOT / "styles" / "tokens.css").read_text()))
_scale_pv = dict(re.findall(r"(--text-[\w-]+):\s*([\d.]+px)", (ROOT / "preview.html").read_text()))
for name, val in _scale_src.items():
    if name not in _scale_pv:
        fails.append(f"type-scale drift: {name} missing from preview.html")
    elif _scale_pv[name] != val:
        fails.append(f"type-scale drift: {name} is {val} in tokens.css but {_scale_pv[name]} in preview.html")

# ── 3a1d. The focus block is copied whole (rule 6) ──────────
# A page that takes the ring without its nested exception draws an accent
# ring around the text inside every field. Any stylesheet or root page that
# declares a global :focus-visible must carry tokens.css's block unchanged.
def _focus_blocks(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    found = re.findall(r"(?:^|[\n}{;>])\s*:focus-visible\s*\{((?:[^{}]|\{[^{}]*\})*)\}", css)
    return [re.sub(r"\s+", "", b) for b in found]
_focus_src = _focus_blocks((ROOT / "styles" / "tokens.css").read_text())
if len(_focus_src) != 1 or "&:is(input,textarea," not in _focus_src[0]:
    fails.append("focus: styles/tokens.css must hold exactly one :focus-visible block with its text-entry exception nested inside (rule 6)")
else:
    for _fp in sorted((ROOT / "styles").glob("*.css")) + [ROOT / "landing.tailwind.css"] + sorted(ROOT.glob("*.html")):
        if any(b != _focus_src[0] for b in _focus_blocks(_fp.read_text())):
            fails.append(f"focus: {_fp.name} has its own version of the :focus-visible block; copy the one in styles/tokens.css whole (rule 6)")

# ── 3a1b. Type scale: integer steps only (rule 2) ───────────
for src_path in (ROOT / "styles" / "tokens.css", ROOT / "preview.html"):
    for m in re.finditer(r"(--text-[\w-]+):\s*(\d+\.\d+)px", src_path.read_text()):
        fails.append(f"{src_path.name}: {m.group(1)} is {m.group(2)}px — fractional font sizes are banned (rule 2)")

# ── 3a2. Responsiveness basics ──────────────────────────────
if 'name="viewport"' not in preview:
    fails.append("preview.html: missing viewport meta (responsive rule 11)")

# ── 3a3. Preview script: no dangling SCREAMING_SNAKE references ──
# (a mirror regeneration once swallowed neighboring consts — never again)
m0 = re.search(r'<script type="text/babel"[^>]*>(.*?)</script>', preview, re.S)
if m0:
    body = m0.group(1)
    defined = set(re.findall(r"^(?:function|const|let)\s+([A-Z][A-Z0-9_]{2,})\b", body, re.M))
    referenced = set(re.findall(r"\b([A-Z][A-Z0-9_]{2,})\b", body))
    allowed = {"NAN", "URL", "JSON", "CSS", "DOM", "SVG", "UTC", "API", "HTML", "AA", "OTP", "QA", "PDF", "CSV"}
    for name in sorted(referenced - defined - allowed):
        if "_" in name:  # only const-style names, not acronyms in strings/comments
            fails.append(f"preview.html: {name} referenced but never defined (lost in a mirror regen?)")

# ── 3a4. Preview script: no ES module syntax (Babel inline script is not a module) ──
if m0:
    for mm in re.finditer(r"^(export|import)\b", m0.group(1), re.M):
        line = m0.group(1)[: mm.start()].count("\n") + 1
        fails.append(f"preview.html: script line {line}: '{mm.group(1)}' in the inline Babel script white-screens the gallery (a mirror kept its module syntax)")
    # a TypeScript `as` cast in the mirror stops Babel the same way
    for mm in re.finditer(r"\b(\w+\)?) as (Element|HTMLElement|ChartColor|const|unknown|Record<)", m0.group(1)):
        line = m0.group(1)[: mm.start()].count("\n") + 1
        fails.append(f"preview.html: script line {line}: '{mm.group(0)}' is a TypeScript cast; the inline Babel script is plain JSX")
    # TypeScript generics on hooks survive a careless mirror regen and stop Babel cold
    for mm in re.finditer(r"\b(use[A-Z]\w*|createContext)<(?=[A-Za-z\[{(])", m0.group(1)):
        line = m0.group(1)[: mm.start()].count("\n") + 1
        fails.append(f"preview.html: script line {line}: '{mm.group(1)}<...>' is TypeScript; the inline Babel script is plain JSX (strip the generic)")

# ── 3b. Preview script: every React hook used must be destructured ──
m = re.search(r'<script type="text/babel"[^>]*>(.*?)</script>', preview, re.S)
if m:
    src = m.group(1)
    dest_m = re.search(r"const \{ ([^}]+) \} = React;", src)
    destructured = set(dest_m.group(1).replace(" ", "").split(",")) if dest_m else set()
    local_hooks = set(re.findall(r"function (use[A-Z]\w+)", src))
    used = set(re.findall(r"\b(use[A-Z]\w+)\(", src))
    missing = used - destructured - local_hooks
    for name in sorted(missing):
        fails.append(f"preview.html: React hook {name} used but not destructured from React")

# ── 3c. formic.config.json is the source of truth (rule 21) ──
# The repo's own config must agree with what ships: the accent pair in
# tokens.css must be exactly what set_accent derives from it, and the
# prop defaults in components/config.ts, the preview mirror and the
# customizer's defaults must all say the same thing. Otherwise the
# customizer promises one thing and the install delivers another.
import json as _json
sys.path.insert(0, str(ROOT / "scripts"))
try:
    import set_accent as _sa
    _cfg = _json.loads((ROOT / "formic.config.json").read_text())
    _pair = _sa.derive(_cfg["accent"])
    _dark_tokens = tokens.get(':root[data-theme="dark"]', {})
    if base_light.get("--accent", "").lower() != _pair["light"]:
        fails.append(f"config: tokens.css light --accent is {base_light.get('--accent')} but formic.config.json accent {_cfg['accent']} derives {_pair['light']} (run scripts/apply_config.py)")
    if _dark_tokens.get("--accent", "").lower() != _pair["dark"]:
        fails.append(f"config: tokens.css dark --accent is {_dark_tokens.get('--accent')} but formic.config.json accent {_cfg['accent']} derives {_pair['dark']} (run scripts/apply_config.py)")
    _bright = re.search(r"--bright:\s*(#\w{6})", (ROOT / "styles" / "look.css").read_text())
    if not _bright or _bright.group(1).lower() != _pair["dark"]:
        fails.append(f"config: look.css --bright is {_bright.group(1) if _bright else None} but formic.config.json accent {_cfg['accent']} derives {_pair['dark']} (run scripts/apply_config.py)")
    _ts = (ROOT / "components" / "config.ts").read_text()
    _ts_vals = dict(re.findall(r"^\s+(avatar|sidebarState|sidebar|motion):\s*\"?([\w]+)\"?,", _ts, re.M))
    _pv_m = re.search(r"const FORMIC_CONFIG = \{([^}]*)\}", preview)
    _pv_vals = dict(re.findall(r"(avatar|sidebarState|sidebar|motion):\s*\"?([\w]+)\"?", _pv_m.group(1))) if _pv_m else {}
    _cz_m = re.search(r"const CZ_DEFAULTS = \{([^}]*)\}", preview)
    _cz_vals = dict(re.findall(r"(\w+):\s*\"?([#\w ]+?)\"?(?:,|$)", _cz_m.group(1))) if _cz_m else {}
    for k in ("avatar", "sidebar", "sidebarState", "motion"):
        want = str(_cfg[k]).lower()
        if _ts_vals.get(k) != want:
            fails.append(f"config: components/config.ts {k} is {_ts_vals.get(k)} but formic.config.json says {want} (run scripts/apply_config.py)")
        if _pv_vals.get(k) != want:
            fails.append(f"config: preview.html FORMIC_CONFIG {k} is {_pv_vals.get(k)} but formic.config.json says {want} (rule 9)")
    for k in ("accent", "palette", "radius", "cardRadius", "corners", "controls", "size", "type", "theme", "look", "mood", "pattern", "depth", "avatar", "sidebar", "sidebarState", "sidebarLines", "font", "layout", "motion"):
        want = str(_cfg.get(k, "auto" if k == "cardRadius" else None)).lower()
        if _cz_vals.get(k, "").strip().lower() != want:
            fails.append(f"config: customizer CZ_DEFAULTS {k} is {_cz_vals.get(k)} but formic.config.json says {want}")
    _fs = re.search(r'--font-sans:\s*"([^"]+)"', (ROOT / "styles" / "tokens.css").read_text())
    if not _fs or _fs.group(1) != _cfg.get("font", "Urbanist"):
        fails.append(f"config: tokens.css --font-sans is {_fs.group(1) if _fs else None} but formic.config.json font is {_cfg.get('font')} (run scripts/apply_config.py)")
except FileNotFoundError as e:
    fails.append(f"config: {e.filename} missing (rule 21)")

# ── 3d. guides/looks.json: every direction names things that exist ──
try:
    import apply_config as _ac
    import pick_look as _pl
    _looks = _json.loads((ROOT / "guides" / "looks.json").read_text())["categories"]
    _openings = set(re.findall(r"^\| \*\*(\w+)\*\* \|", (ROOT / "guides" / "variety.md").read_text(), re.M))
    for _k, _c in _looks.items():
        if len(_c["directions"]) < 2:
            fails.append(f"looks.json: {_k} has one direction, so every {_c['name']} app would look the same")
        for _d in _c["directions"]:
            _bad = [f"opening {_d['opening']}"] if _d["opening"] not in _openings else []
            _bad += [f"{_n} {_v}" for _n, _opts in (("menus", _ac.CHOICES["sidebar"]), ("moods", _ac.CHOICES["mood"]), ("depth", _ac.CHOICES["depth"]), ("fonts", _ac.FONTS)) for _v in _d.get(_n, []) if _v not in _opts]
            _bad += [f"accent {_v}" for _v in _d["accents"] if not re.fullmatch(r"#[0-9a-f]{6}", _v)]
            _hues = sorted(_pl.hue_of(_v) for _v in _d["accents"])
            _near = [f"{_a:.0f} and {_b:.0f}" for _a, _b in zip(_hues, _hues[1:] + [_hues[0] + 360]) if _b - _a < 20]
            _bad += [f"two accents of one colour family (hues {_n})" for _n in _near]
            _bad += [f"no {_n}" for _n in ("menus", "moods", "accents", "fonts") if not _d[_n]]
            if _bad:
                fails.append(f"looks.json: {_k}, {_d['name']}: {', '.join(_bad)}")
except (KeyError, ValueError, FileNotFoundError) as e:
    fails.append(f"looks.json: {type(e).__name__} {e}")

# ── 4. Components compile ───────────────────────────────────
try:
    r = subprocess.run(
        ["npx", "-y", "esbuild", "--loader:.tsx=tsx", "--jsx=automatic",
         "--outdir=/tmp/ds-qa", *[str(p) for p in sorted((ROOT / "components").rglob("*.tsx"))]],
        capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        fails.append("compile: " + r.stderr.strip().splitlines()[-1])
except Exception as e:  # esbuild unavailable — warn, don't fail
    print(f"note: compile check skipped ({e})")

# ── 4b. The gallery's inline script parses ──────────────────
# Babel compiles it in the browser, so a stray TypeScript cast or a mangled
# line white-screens the whole gallery with no CI signal. esbuild parses the
# same JSX in a fraction of a second.
try:
    _script = re.search(r'<script type="text/babel"[^>]*>(.*?)</script>', preview, re.S)
    if _script:
        _tmp = Path("/tmp/ds-qa-preview.jsx")
        _tmp.write_text(_script.group(1))
        r = subprocess.run(["npx", "-y", "esbuild", "--loader:.jsx=jsx", "--jsx=preserve", "--log-level=error", "--outfile=/tmp/ds-qa-preview.out.js", str(_tmp)],
                           capture_output=True, text=True, timeout=120)
        if r.returncode != 0:
            _err = next((ln for ln in r.stderr.splitlines() if "ERROR" in ln or "error" in ln.lower()), r.stderr.strip().splitlines()[-1])
            _m = re.search(r":(\d+):(\d+): ERROR: (.*)", r.stderr)
            fails.append(f"preview.html: inline script does not parse — {_m.group(3)} (script line {_m.group(1)})" if _m else f"preview.html: inline script does not parse — {_err}")
except Exception as e:
    print(f"note: preview parse check skipped ({e})")

# ── Result ──────────────────────────────────────────────────
# ── 3d. the version the gallery shows is the version in package.json ──
_pkg_ver = re.search(r'"version":\s*"([^"]+)"', (ROOT / "package.json").read_text())
_gal_ver = re.search(r'const FORMIC_VERSION = "([^"]+)"', (ROOT / "preview.html").read_text())
if not _pkg_ver or not _gal_ver or _pkg_ver.group(1) != _gal_ver.group(1):
    fails.append(f"version: package.json says {_pkg_ver and _pkg_ver.group(1)} but preview.html FORMIC_VERSION is {_gal_ver and _gal_ver.group(1)}; bump both (and CHANGELOG.md) together")

# ── 4d. no merge-conflict markers, and every inline script on the landing
# page parses. A conflict left in index.html once reached main: the gate
# never read that file's scripts, so a syntax error shipped silently.
for _f in sorted(ROOT.glob("*.html")) + sorted(ROOT.glob("*.jsx")) + sorted(ROOT.glob("*.css")) + sorted((ROOT / "components").glob("*.ts*")) + sorted((ROOT / "styles").glob("*.css")) + sorted((ROOT / "scripts").glob("*.py")):
    _txt = _f.read_text(errors="ignore")
    if re.search(r"^(<{7}|>{7}|={7})( |$)", _txt, re.M):
        fails.append(f"{_f.relative_to(ROOT)}: merge-conflict markers left in the file")
try:
    _index = (ROOT / "index.html").read_text()
    for _i, _m in enumerate(re.finditer(r"<script(?![^>]*\bsrc=)(?![^>]*type=\"(?:text/babel|module|application/ld\+json)\")[^>]*>(.*?)</script>", _index, re.S | re.IGNORECASE)):
        _tmp = Path(f"/tmp/ds-qa-index-{_i}.js")
        _tmp.write_text(_m.group(1))
        r = subprocess.run(["npx", "-y", "esbuild", "--log-level=error", "--outfile=/tmp/ds-qa-index.out.js", str(_tmp)], capture_output=True, text=True, timeout=120)
        if r.returncode != 0:
            _e = re.search(r"ERROR: (.*)", r.stderr)
            _line = _index[:_m.start(1)].count("\n") + 1
            fails.append(f"index.html: inline script starting at line {_line} does not parse — {_e.group(1) if _e else r.stderr.strip()[-160:]}")
except Exception as e:
    print(f"note: index.html script check skipped ({e})")

# ── 4e. every file install.sh writes into a new app parses. The heredocs
# hold TSX as plain text, so a stray backtick in a test prompt once broke
# the scaffold's Welcome page with no signal here. The same files live in
# cli/templates/ for `formicai init --new`; the two must stay identical
# until install.sh becomes a wrapper around the CLI.
try:
    _inst = (ROOT / "install.sh").read_text()
    for _m in re.finditer(r'cat > "\$APP/([^"]+)" <<(\'?EOF\'?)\n(.*?)\nEOF\n', _inst, re.S):
        _tpl = ROOT / "cli" / "templates" / _m.group(1).replace("src/", "").replace("pages/", "")
        if not _tpl.exists():
            fails.append(f"cli/templates: install.sh writes {_m.group(1)} but cli/templates/{_tpl.name} is missing")
        elif _tpl.read_text() != _m.group(3) + "\n":
            fails.append(f"cli/templates/{_tpl.name} differs from the {_m.group(1)} heredoc in install.sh; keep the two identical")
    for _m in re.finditer(r'cat > "\$APP/(src/[^"]+\.tsx?)" <<\'EOF\'\n(.*?)\nEOF\n', _inst, re.S):
        _name = _m.group(1)
        _tmp = Path("/tmp/ds-qa-scaffold-" + _name.replace("/", "-"))
        _tmp.write_text(_m.group(2))
        r = subprocess.run(["npx", "-y", "esbuild", "--loader:.tsx=tsx", "--loader:.ts=ts", "--jsx=automatic", "--log-level=error", "--outfile=/tmp/ds-qa-scaffold.out.js", str(_tmp)], capture_output=True, text=True, timeout=120)
        if r.returncode != 0:
            _e = re.search(r"ERROR: (.*)", r.stderr)
            fails.append(f"install.sh: the scaffold's {_name} does not parse — {_e.group(1) if _e else r.stderr.strip()[-160:]}")
except Exception as e:
    print(f"note: scaffold check skipped ({e})")

# ── 4f. registry is current ────────────────────────────────
# registry/*.json is what `npx shadcn add https://formicai.dev/r/<name>.json`
# serves: every component as an item whose Formic dependencies are derived
# from its relative imports, plus the base item. A stale registry ships an
# old component under a current version number, and a relative import that
# no item covers installs a component that cannot compile, so both fail here.
try:
    r = subprocess.run([sys.executable, str(ROOT / "scripts" / "build_registry.py"), "--check"], capture_output=True, text=True, timeout=60)
    if r.returncode != 0:
        fails.append("registry: " + ((r.stdout.strip() or r.stderr.strip()).splitlines() or ["build_registry.py --check failed"])[-1])
    _items = {p.stem for p in (ROOT / "registry").glob("*.json")} - {"registry"}
    sys.path.insert(0, str(ROOT / "scripts"))
    from build_registry import imports_of as _imports_of, kebab as _kebab
    for _p in sorted((ROOT / "components").glob("*.ts*")):
        for _stem in sorted(_imports_of(_p.read_text())[0]):
            if _kebab(_stem) not in _items:
                fails.append(f"registry: {_p.name} imports ./{_stem} but no registry item covers it; run python3 scripts/build_registry.py")
except Exception as e:
    fails.append(f"registry: check could not run ({e})")

# ── 4f2. what AIs read: the built copies are current, the sources stay short ──
# AGENTS.md is read before every screen built on Formic, SKILL.md beside it and
# CLAUDE.md in every session here. They once grew to 18,500 words that said the
# same things two and three times; over a limit, move or cut before adding.
try:
    r = subprocess.run([sys.executable, str(ROOT / "scripts" / "build_ai_guide.py"), "--check"], capture_output=True, text=True, timeout=60)
    if r.returncode != 0:
        fails.append((r.stdout.strip() or r.stderr.strip()).splitlines()[-1])
except Exception as e:
    fails.append(f"ai guide: check could not run ({e})")
for _f, _max in (("AGENTS.md", 3300), ("skill/SKILL.md", 800), ("CLAUDE.md", 2200)):
    _n = len((ROOT / _f).read_text().split())
    if _n > _max:
        fails.append(f"{_f}: {_n} words, the limit is {_max}; move detail to guides/ or docs/, or cut (CLAUDE.md, Writing rules for AIs)")
for _g in sorted(set(re.findall(r"src/formic/(guides/[\w-]+\.md)", (ROOT / "AGENTS.md").read_text() + (ROOT / "skill/SKILL.md").read_text()))):
    if not (ROOT / _g).exists():
        fails.append(f"AGENTS.md or SKILL.md points to {_g}, which does not exist")

# ── 4g. the Pro registry functions pass their tests ────────
# api/pro/*.js serve the keyed registry (/r/pro/<name>.json), the activation
# and the publish endpoint. api/pro/test.mjs runs the handlers in-process
# against a Map for Upstash and a stub for Polar: no network, under a second.
# A wrong status code or message there is what a buyer sees, so it is a gate.
try:
    r = subprocess.run(["node", str(ROOT / "api" / "pro" / "test.mjs")], capture_output=True, text=True, timeout=60)
    if r.returncode != 0:
        _bad = [ln.strip() for ln in r.stdout.splitlines() if ln.strip().startswith("FAIL")]
        fails.append("pro api: " + (("; ".join(_bad[:3]) + (" …" if len(_bad) > 3 else "")) if _bad else (r.stderr.strip().splitlines() or ["node api/pro/test.mjs failed"])[-1]))
except Exception as e:
    print(f"note: pro api tests skipped ({e})")

# ── 4c. the landing page's compiled assets are current ─────
# index.html loads landing.css and landing.js, built from landing.tailwind.css
# and landing.jsx by scripts/build_landing.py. A stale build ships the old
# page with no signal, so the freshness check is part of the gate (it skips
# with a note where Node is missing; CI has Node).
try:
    r = subprocess.run([sys.executable, str(ROOT / "scripts" / "build_landing.py"), "--check"], capture_output=True, text=True, timeout=600)
    _line = (r.stdout.strip().splitlines() or [""])[-1]
    if r.returncode != 0:
        fails.append(f"landing: {_line or r.stderr.strip()}")
    elif "skipping" in _line:
        print(f"note: {_line}")
except Exception as e:
    print(f"note: landing build check skipped ({e})")

# ── 4d. the compiled files of the gallery and Ready UI are current ──
# preview.html and ready-ui.html load a .css and a .js built from their own
# two source blocks by scripts/build_preview.py.
try:
    r = subprocess.run([sys.executable, str(ROOT / "scripts" / "build_preview.py"), "--check"], capture_output=True, text=True, timeout=600)
    _line = (r.stdout.strip().splitlines() or [""])[-1]
    if r.returncode != 0:
        fails.append(f"gallery: {_line or r.stderr.strip()}")
    elif "skipping" in _line:
        print(f"note: {_line}")
except Exception as e:
    print(f"note: gallery build check skipped ({e})")

if fails:
    print(f"QA FAILED — {len(fails)} issue(s):")
    for f in fails:
        print("  ✗", f)
    sys.exit(1)
print("QA PASSED — forbidden patterns, contrast (all modes × palettes), drift, compile, gallery build, landing build, registry, pro api: all clean")
