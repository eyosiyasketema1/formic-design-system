#!/usr/bin/env python3
"""
Set the brand accent — correctly, for both modes.

    python3 scripts/set_accent.py "#29E0C2"            # inside the Formic repo
    python3 src/formic/scripts/set_accent.py "#29E0C2" # inside an app that vendors Formic

Give it any colour. It reads the colour's hue and saturation and derives
the two variants the system needs:

  light mode  — darkened until it holds WCAG AA (4.5:1) on white AND on
                its own 10% tint (the harder test: accent-soft buttons,
                lead tiles) — so a bright brand teal becomes a deep teal
                for light backgrounds, same hue
  dark mode   — lightened until it holds 4.5:1 on the dark surface

Then it rewrites `--accent` in the light `:root` block and the
`[data-theme="dark"]` block of tokens.css (and, inside the repo, the
mirrored copies in preview.html and index.html), and the accent-tint and
chart-1 follow automatically because they are derived from --accent. In an
app that vendors Formic it also replaces every palette's accent in
themes.css, so switching palette never brings back a foreign colour; the
design-system repo keeps each palette's own accent for the gallery.

This is the same algorithm as `deriveAccentVariants` in
components/theme.ts, so a runtime `setAccent()` and a static token edit
agree to the pixel. Never edit --accent by hand: one hex for both modes
is wrong for at least one of them.
"""
import re
import sys
from pathlib import Path

MIN_CONTRAST = 4.5
NAV_WHITE_FROM = 2.4  # white already holds this much on the colour: only a small step deeper is needed
LIGHT_ANCHOR = "#ffffff"      # brightest light surface
TINT_SURFACE_ANCHOR = "#fbfdfd"  # darkest light surface: the tint is fitted against this
DARK_ANCHOR = "#262626"       # darkest dark surface


def hex_to_rgb(h):
    h = h.strip().lstrip("#")
    if not re.fullmatch(r"[0-9a-fA-F]{6}", h):
        raise SystemExit(f"not a 6-digit hex colour: {h!r}")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def to_hex(rgb):
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(c))) for c in rgb)


def lum(rgb):
    def f(c):
        c /= 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def contrast(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def rgb_to_hsl(rgb):
    rn, gn, bn = (c / 255 for c in rgb)
    mx, mn = max(rn, gn, bn), min(rn, gn, bn)
    l = (mx + mn) / 2
    if mx == mn:
        return 0.0, 0.0, l
    d = mx - mn
    s = d / (2 - mx - mn) if l > 0.5 else d / (mx + mn)
    if mx == rn:
        h = ((gn - bn) / d + (6 if gn < bn else 0)) / 6
    elif mx == gn:
        h = ((bn - rn) / d + 2) / 6
    else:
        h = ((rn - gn) / d + 4) / 6
    return h, s, l


def hsl_to_rgb(h, s, l):
    if s == 0:
        return (l * 255, l * 255, l * 255)

    def hue(p, q, t):
        if t < 0:
            t += 1
        if t > 1:
            t -= 1
        if t < 1 / 6:
            return p + (q - p) * 6 * t
        if t < 1 / 2:
            return q
        if t < 2 / 3:
            return p + (q - p) * (2 / 3 - t) * 6
        return p
    q = l * (1 + s) if l < 0.5 else l + s - l * s
    p = 2 * l - q
    return (hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255)


def mix(a, b, w):
    return tuple(round(a[i] * w + b[i] * (1 - w)) for i in range(3))


def fit(rgb, anchor, direction):
    """walk lightness toward `direction` until the anchor contrast passes —
    measured on the rounded channels, since rounding is what ships"""
    h, s, l = rgb_to_hsl(rgb)
    rounded = rgb
    for step in range(0, 101):
        cand = hsl_to_rgb(h, s, min(1, max(0, l + direction * step * 0.01)))
        rounded = tuple(round(c) for c in cand)
        target = mix(rounded, hex_to_rgb(TINT_SURFACE_ANCHOR), 0.1) if direction < 0 else anchor
        if contrast(rounded, target) >= MIN_CONTRAST:
            return rounded
    return rounded


def derive(color):
    rgb = hex_to_rgb(color)
    return {
        "light": to_hex(fit(rgb, hex_to_rgb(LIGHT_ANCHOR), -1)),
        "dark": to_hex(fit(rgb, hex_to_rgb(DARK_ANCHOR), +1)),
    }


def nav_pair(bright):
    """the current page in a dark menu: its fill and the text on it. White text
    wherever the colour can carry it, the fill going deeper until white holds
    4.5:1; a colour that would have to change too much for that (lime, yellow)
    keeps its own shade and dark text. Twin of navPair in theme.ts."""
    rgb, white = hex_to_rgb(bright), (255, 255, 255)
    if contrast(rgb, white) < NAV_WHITE_FROM:
        return bright.lower(), "#131312"
    h, s, l = rgb_to_hsl(rgb)
    for step in range(0, 101):
        cand = tuple(round(c) for c in hsl_to_rgb(h, s, max(0, l - step * 0.01)))
        if contrast(cand, white) >= MIN_CONTRAST:
            return to_hex(cand), "#ffffff"


def in_repo(root):
    """the design-system repo keeps each palette's own accent for the
    gallery; an app that vendors Formic gets the brand accent everywhere.
    The repo is the folder with the CI gate and the gallery, which no
    vendored copy carries (copying scripts/ wholesale must not count)."""
    return (root / ".github" / "workflows" / "qa.yml").exists() and (root / "preview.html").exists()


ACCENT_LINE = re.compile(r"(--accent:\s*)#[0-9a-fA-F]{6};[ \t]*(?:/\*[^\n]*?\*/)?([^\n]*)")


def rewrite(path, light, dark, palettes=False):
    """replace --accent in the light :root block and the dark block; with
    palettes=True also in every :root[data-palette=…] block (themes.css),
    so the brand accent wins over the palette's own, as setAccent() does"""
    src = path.read_text()
    pat = r"(:root(?:\[[^\]]+\])*)\s*\{" if palettes else r"(:root(?:\[data-theme=\"dark\"\])?)\s*\{"
    blocks = list(re.finditer(pat, src))
    out, n = src, 0
    # walk blocks from the end so offsets stay valid
    for m in reversed(blocks):
        sel = m.group(1)
        start = m.end()
        end = src.index("\n}", start)
        body = src[start:end]
        is_dark = 'data-theme="dark"' in sel
        value = dark if is_dark else light
        note = (f"/* brand accent, dark mode — fitted to AA on dark surfaces by scripts/set_accent.py */" if is_dark
                else f"/* brand accent, light mode — fitted to AA on white and its 10% tint by scripts/set_accent.py */")
        def sub(mm):
            current = re.search(r"#[0-9a-fA-F]{6}", mm.group(0)).group(0).lower()
            if current == value.lower():
                return mm.group(0)  # same value: keep the line and its comment as they are
            rest = mm.group(2)
            return f"{mm.group(1)}{value}; {note}{' ' + rest.lstrip() if rest.strip() else ''}"
        new_body, k = ACCENT_LINE.subn(sub, body, count=1)
        if palettes and "data-palette" in sel:
            # palette blocks keep their one-line layout: value only, no note
            new_body, k = ACCENT_LINE.subn(lambda mm: f"{mm.group(1)}{value}; {mm.group(2).lstrip()}".rstrip(), body, count=1)
        if k:
            out = out[:start] + new_body + out[end:]
            n += k
    if n:
        path.write_text(out)
    return n


BRIGHT_LINE = re.compile(r"(--bright:\s*)#[0-9a-fA-F]{6};(?:\s*--nav-bright: #\w{6}; --on-nav-bright: #\w{6};)?")


def rewrite_bright(path, bright, palettes=False):
    """--bright in look.css is the dark-mode accent used as a fill in both modes
    (the lead card, the main button, the marked bar). It follows the accent in
    the :root block; with palettes=True in every palette too, as rewrite() does.
    The menu's pair (nav_pair) is written beside it."""
    if not path.exists():
        return 0
    src = path.read_text()
    fill, text = nav_pair(bright)
    new, n = BRIGHT_LINE.subn(lambda m: f"{m.group(1)}{bright}; --nav-bright: {fill}; --on-nav-bright: {text};", src, count=0 if palettes else 1)
    if new != src:
        path.write_text(new)
    return n


def mirror_look(root):
    """preview.html and ready-ui.html hold look.css whole, because each page is its own source"""
    look = root / "styles" / "look.css"
    if not (in_repo(root) and look.exists()):
        return False
    changed = False
    for page in (root / "preview.html", root / "ready-ui.html"):
        if not page.exists():
            continue
        src = page.read_text()
        new = re.sub(r"(/\* look\.css, copied whole[^\n]*\n).*?(/\* end look \*/)", lambda m: m.group(1) + look.read_text() + m.group(2), src, count=1, flags=re.S)
        if new != src:
            page.write_text(new)
            changed = True
    return changed


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    color = sys.argv[1]
    v = derive(color)
    here = Path(__file__).resolve().parent
    root = here.parent
    tokens = root / "styles" / "tokens.css"
    if not tokens.exists():
        raise SystemExit(f"tokens.css not found next to this script ({tokens}); run it from the Formic folder")
    touched = []
    for p in (tokens, root / "preview.html", root / "index.html"):
        if p.exists() and rewrite(p, v["light"], v["dark"]):
            touched.append(p.name)
    if not in_repo(root) and rewrite(root / "styles" / "themes.css", v["light"], v["dark"], palettes=True):
        touched.append("themes.css (all palettes)")
    if rewrite_bright(root / "styles" / "look.css", v["dark"], palettes=not in_repo(root)):
        touched.append("look.css (--bright)")
    mirror_look(root)
    white, dark = hex_to_rgb(LIGHT_ANCHOR), hex_to_rgb(DARK_ANCHOR)
    lr, dr = hex_to_rgb(v["light"]), hex_to_rgb(v["dark"])
    tint = mix(lr, hex_to_rgb(TINT_SURFACE_ANCHOR), 0.1)
    print(f"accent from {color}")
    print(f"  light mode  {v['light']}   {contrast(lr, white):.2f}:1 on white, {contrast(lr, tint):.2f}:1 on its tint")
    print(f"  dark mode   {v['dark']}   {contrast(dr, dark):.2f}:1 on dark")
    print(f"  written to  {', '.join(touched) or 'nothing (no --accent lines found)'}")
    gate = root / "scripts" / "qa_check.py"
    if gate.exists():
        print("  run python3 scripts/qa_check.py to confirm the gate is green")


if __name__ == "__main__":
    main()
