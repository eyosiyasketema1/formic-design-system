#!/usr/bin/env python3
"""Build what preview.html (the gallery and the customizer) and ready-ui.html load.

Each page is still its own source: its tokens and CSS sit in the
text/tailwindcss block and its components in the text/babel block. A browser
treats both as inert text. They used to be compiled in the visitor's browser.
Tailwind's browser build stops for good if it starts before the whole style
block has arrived, which happens on a cached visit once the block passes the
first 64 KB of the page, and the page then has no styling. Now they are
compiled here:

  the text/tailwindcss block  → preview.css, ready-ui.css
  the text/babel block        → preview.js, ready-ui.js   (function names kept: the gallery reads them)

Ready UI also loads Babel, because its pieces run from the very source people copy.

Run it after every change to either page:

  python3 scripts/build_preview.py          # rebuild all four
  python3 scripts/build_preview.py --check  # exit 1 when they are stale

qa_check.py runs --check. Needs Node; the tools are the pinned ones of
build_landing.py. The check also proves that the copies in assets/vendor/ are
the published files, byte for byte, and that no script on these pages comes
from another website.
"""
from __future__ import annotations

import base64
import hashlib
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_landing import ROOT, TOOLS, node_bin  # noqa: E402

PAGES = ("preview", "ready-ui")
# sha512 of the files on npm; also the hashes cdnjs publishes
VENDOR = {
    "react-18.3.1.min.js": "QVs8Lo43F9lSuBykadDb0oSXDL/BbZ588urWVCRwSIoewQv/Ewg1f84mK3U790bZ0FfhFa1YSQUmIhG+pIRKeg==",
    "react-dom-18.3.1.min.js": "6a1107rTlA4gYpgHAqbwLAtxmWipBdJFcq8y5S/aTge3Bp+VAklABm2LO+Kg51vOWR9JMZq1Ovjl5tpluNpTeQ==",
    "babel-standalone-7.26.4.min.js": "hX7KzoYtNHhNJsz8TAHyddcegokOwhmYiFWCDHqFkcoNVsYwCziO+NISSRlNKpfOYaqyQxm2+MTCJqSaHssJTA==",
}


def problems() -> list[str]:
    out = []
    for name, want in VENDOR.items():
        path = ROOT / "assets" / "vendor" / name
        if not path.exists() or base64.b64encode(hashlib.sha512(path.read_bytes()).digest()).decode() != want:
            out.append(f"assets/vendor/{name} is missing or not the published file")
    for name in PAGES:
        # the source people copy may load a package from npm; the page itself may not
        page = re.sub(r'<script type="text/(?:plain|babel)".*?</script>', "", (ROOT / f"{name}.html").read_text(encoding="utf-8"), flags=re.S)
        for src in re.findall(r"<script\b[^>]*\bsrc=\"(https?:[^\"]+)\"", page):
            out.append(f"{name}.html loads {src}; serve it from assets/vendor/ instead")
    return out


def build_into(name: str, folder: Path) -> None:
    css_out, js_out = folder / f"{name}.css", folder / f"{name}.js"
    page = (ROOT / f"{name}.html").read_text(encoding="utf-8")
    css = re.search(r'<style type="text/tailwindcss">\n(.*?)</style>', page, re.S).group(1)
    jsx = re.search(r'<script type="text/babel"[^>]*>(.*?)</script>', page, re.S).group(1)
    # Tailwind resolves its own import from the CSS file's folder upward, so that
    # file goes in the tools folder. The JSX goes beside the output: the landing
    # page's build scans the tools folder and would pick its class names up.
    # No --minify: the customizer re-reads the :root rules, so they must come
    # out as they were written.
    src = folder / f"{name}.source.jsx"
    src.write_text(jsx, encoding="utf-8")
    tmp_css = TOOLS / f"{name}.source.css"
    tmp_css.write_text(f'@import "tailwindcss" source(none);\n@source "{src.as_posix()}";\n' + css, encoding="utf-8")
    subprocess.run([str(node_bin("tailwindcss")), "-i", str(tmp_css), "-o", str(css_out)],
                   check=True, cwd=TOOLS, capture_output=True, text=True)
    subprocess.run([str(node_bin("esbuild")), str(src), "--loader:.jsx=jsx", "--jsx=transform", "--minify-whitespace", "--minify-syntax",
                    "--charset=utf8", "--target=es2020", "--log-level=warning", f"--outfile={js_out}"],
                   check=True, cwd=TOOLS, capture_output=True, text=True)


def main() -> int:
    check = "--check" in sys.argv
    found = problems()
    if found:
        print("build_preview: " + "; ".join(found))
        return 1
    try:
        ready = node_bin("tailwindcss") is not None and node_bin("esbuild") is not None
    except subprocess.CalledProcessError as exc:
        print("build_preview: npm install failed\n" + (exc.stderr or ""))
        return 1
    if not ready:
        print("build_preview: Node (npm) not found; install it to build the gallery" + (" (skipping the freshness check)" if check else ""))
        return 0 if check else 1
    outputs = [ROOT / f"{name}.{kind}" for name in PAGES for kind in ("css", "js")]
    with tempfile.TemporaryDirectory() as tmp:
        try:
            for name in PAGES:
                build_into(name, Path(tmp))
        except subprocess.CalledProcessError as exc:
            print("build_preview: build failed\n" + (exc.stderr or exc.stdout or ""))
            return 1
        if check:
            stale = [p.name for p in outputs if not p.exists() or p.read_bytes() != (Path(tmp) / p.name).read_bytes()]
            print(f"build_preview: {', '.join(stale)} out of date; run python3 scripts/build_preview.py" if stale else "build_preview: the compiled files are current")
            return 1 if stale else 0
        for p in outputs:
            shutil.copyfile(Path(tmp) / p.name, p)
    print("build_preview: wrote " + ", ".join(f"{p.name} ({p.stat().st_size // 1024} KB)" for p in outputs))
    return 0


if __name__ == "__main__":
    sys.exit(main())
