#!/usr/bin/env python3
"""Build what preview.html (the gallery and the customizer) loads.

preview.html is still the source: its tokens and CSS sit in the
text/tailwindcss block and its components in the text/babel block. A browser
treats both as inert text. They used to be compiled in the visitor's browser.
Tailwind's browser build stops for good if it starts before the whole style
block has arrived, which happens on a cached visit once the block passes the
first 64 KB of the page, and the page then has no styling. Now they are
compiled here:

  the text/tailwindcss block  → preview.css
  the text/babel block        → preview.js   (function names kept: the gallery reads them)

Run it after every change to preview.html:

  python3 scripts/build_preview.py          # rebuild both
  python3 scripts/build_preview.py --check  # exit 1 when they are stale

qa_check.py runs --check. Needs Node; the tools are the pinned ones of
build_landing.py. The check also proves that the copies in assets/vendor/ are
the published files, byte for byte, and that no script in preview.html comes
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

PAGE = ROOT / "preview.html"
OUTPUTS = {"css": ROOT / "preview.css", "js": ROOT / "preview.js"}
# sha512 of the files on npm; the two React ones are also the hashes cdnjs publishes
VENDOR = {
    "react-18.3.1.min.js": "QVs8Lo43F9lSuBykadDb0oSXDL/BbZ588urWVCRwSIoewQv/Ewg1f84mK3U790bZ0FfhFa1YSQUmIhG+pIRKeg==",
    "react-dom-18.3.1.min.js": "6a1107rTlA4gYpgHAqbwLAtxmWipBdJFcq8y5S/aTge3Bp+VAklABm2LO+Kg51vOWR9JMZq1Ovjl5tpluNpTeQ==",
    "tailwindcss-browser-4.3.3.js": "11j7Mb+vY6TL1kQG4fUbs+0sZ770yqknHwGYYHeVpEB2ftG9IfkSWK7tdjQMBf5kXKgkHyerYcjQYEEX6muFDA==",
}


def problems() -> list[str]:
    out = []
    for name, want in VENDOR.items():
        path = ROOT / "assets" / "vendor" / name
        if not path.exists() or base64.b64encode(hashlib.sha512(path.read_bytes()).digest()).decode() != want:
            out.append(f"assets/vendor/{name} is missing or not the published file")
    for src in re.findall(r"<script\b[^>]*\bsrc=\"(https?:[^\"]+)\"", PAGE.read_text(encoding="utf-8")):
        out.append(f"preview.html loads {src}; serve it from assets/vendor/ instead")
    return out


def build_into(css_out: Path, js_out: Path) -> None:
    page = PAGE.read_text(encoding="utf-8")
    css = re.search(r'<style type="text/tailwindcss">\n(.*?)</style>', page, re.S).group(1)
    jsx = re.search(r'<script type="text/babel"[^>]*>(.*?)</script>', page, re.S).group(1)
    # Tailwind resolves its own import from the CSS file's folder upward, so that
    # file goes in the tools folder. The JSX goes beside the output: the landing
    # page's build scans the tools folder and would pick its class names up.
    # No --minify: the customizer re-reads the :root rules, so they must come
    # out as they were written.
    src = js_out.parent / "preview.source.jsx"
    src.write_text(jsx, encoding="utf-8")
    tmp_css = TOOLS / "preview.source.css"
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
    with tempfile.TemporaryDirectory() as tmp:
        made = {"css": Path(tmp) / "preview.css", "js": Path(tmp) / "preview.js"}
        try:
            build_into(made["css"], made["js"])
        except subprocess.CalledProcessError as exc:
            print("build_preview: build failed\n" + (exc.stderr or exc.stdout or ""))
            return 1
        if check:
            stale = [OUTPUTS[k].name for k, p in made.items() if not OUTPUTS[k].exists() or OUTPUTS[k].read_bytes() != p.read_bytes()]
            print(f"build_preview: {', '.join(stale)} out of date; run python3 scripts/build_preview.py" if stale else "build_preview: preview.css and preview.js are current")
            return 1 if stale else 0
        for k, p in made.items():
            shutil.copyfile(p, OUTPUTS[k])
    print(f"build_preview: wrote preview.css ({OUTPUTS['css'].stat().st_size // 1024} KB) and preview.js ({OUTPUTS['js'].stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
