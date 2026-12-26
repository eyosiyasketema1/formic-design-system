"""The colour a browser would paint for a CSS value, so the gate can measure
layers: hex, rgb(r g b / a), transparent, var(), color-mix(in srgb|oklab, …)
and oklch(from X l c h / a) with calc(), min() and max()."""
import math
import re


def _split(s, sep=","):
    out, depth, cur = [], 0, ""
    for ch in s:
        depth += (ch == "(") - (ch == ")")
        if ch == sep and depth == 0:
            out.append(cur.strip()); cur = ""
        else:
            cur += ch
    return [x for x in out + [cur.strip()] if x]


def _lin(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def _gam(v):
    return 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055


def _to_lab(c):
    r, g, b = (_lin(v) for v in c[:3])
    l, m, s = (math.copysign(abs(v) ** (1 / 3), v) for v in (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b))
    return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s


def _from_lab(L, a, b):
    l, m, s = ((L + 0.3963377774 * a + 0.2158037573 * b) ** 3, (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, (L - 0.0894841775 * a - 1.291485548 * b) ** 3)
    return 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s


def _oklch(L, C, h):
    """in gamut: chroma comes down until the colour fits sRGB, as a browser maps it"""
    while True:
        rgb = _from_lab(L, C * math.cos(math.radians(h)), C * math.sin(math.radians(h)))
        if C <= 0.002 or all(-0.002 <= v <= 1.002 for v in rgb):
            return tuple(_gam(min(1, max(0, v))) for v in rgb)
        C *= 0.97


def _num(s, names):
    s = re.sub(r"\bcalc\b", "", s)
    s = re.sub(r"\b([lch])\b", lambda m: repr(names[m.group(1)]), s)
    if not re.fullmatch(r"[\d.e+\-*/ (),minax]+", s):
        raise ValueError(s)
    return float(eval(s, {"__builtins__": {}}, {"min": min, "max": max}))  # noqa: S307, only digits and signs get here


def rgba(expr, vars_, depth=0):
    """(r, g, b, a), each 0 to 1, or None when the value is not a colour we read"""
    e = expr.strip()
    if depth > 14:
        return None
    if e == "transparent":
        return (0, 0, 0, 0)
    if re.fullmatch(r"#[0-9a-fA-F]{6}", e):
        return tuple(int(e[i:i + 2], 16) / 255 for i in (1, 3, 5)) + (1,)
    m = re.fullmatch(r"var\((--[\w-]+)\)", e)
    if m:
        return rgba(vars_[m[1]], vars_, depth + 1) if m[1] in vars_ else None
    m = re.fullmatch(r"rgb\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:/\s*([\d.]+))?\s*\)", e)
    if m:
        return tuple(float(v) / 255 for v in m.groups()[:3]) + (float(m[4] or 1),)
    m = re.fullmatch(r"color-mix\(in (srgb|oklab),(.*)\)", e, re.S)
    if m:
        a, b = _split(m[2])
        p = re.search(r"\s([\d.]+)%$", a)
        A, B = rgba(re.sub(r"\s[\d.]+%$", "", a), vars_, depth + 1), rgba(b, vars_, depth + 1)
        if not A or not B or not p:
            return None
        k = float(p[1]) / 100
        al = A[3] * k + B[3] * (1 - k)
        if not al:
            return (0, 0, 0, 0)
        if m[1] == "srgb":
            return tuple((A[i] * A[3] * k + B[i] * B[3] * (1 - k)) / al for i in range(3)) + (al,)
        x, y = _to_lab(A), _to_lab(B)
        return tuple(_gam(min(1, max(0, v))) for v in _from_lab(*((x[i] * A[3] * k + y[i] * B[3] * (1 - k)) / al for i in range(3)))) + (al,)
    m = re.fullmatch(r"oklch\(from (var\(--[\w-]+\)|#\w{6}) (.*)\)", e, re.S)
    if m:
        src = rgba(m[1], vars_, depth + 1)
        if not src:
            return None
        L, a, b = _to_lab(src)
        names = {"l": L, "c": math.hypot(a, b), "h": math.degrees(math.atan2(b, a)) % 360}
        body, _, al = m[2].partition(" / ")
        l, c, h = (_num(x, names) for x in _split(body, " "))
        return _oklch(l, c, h) + (float(al or 1),)
    return None


def over(top, bottom):
    a = top[3] + bottom[3] * (1 - top[3])
    return tuple((top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a for i in range(3)) + (a,)


def lum(c):
    r, g, b = (_lin(v) for v in c[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)


def to_hex(c):
    return "#%02x%02x%02x" % tuple(round(min(1, max(0, v)) * 255) for v in c[:3])
