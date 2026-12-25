#!/usr/bin/env python3
"""Build the dashboard example into one self-contained page (index.html frames it for the comparison).

  python3 examples/dashboard/build.py [--font path/to/urbanist.woff2] [--out file] [--entry other/main.tsx] [--title name] [--face "Rubik=path/to/rubik.woff2" ...]

Uses the real components in components/ and the real sheets in styles/, with
the same pinned Tailwind and esbuild the landing page uses. With --font the
face is embedded, so the page needs no network; without it the page asks
Google Fonts, as styles/fonts.css does."""
import base64, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from build_landing import TOOLS, node_bin  # noqa: E402

args = sys.argv[1:]
opt = lambda k: args[args.index(k) + 1] if k in args else None
out = Path(opt("--out") or HERE / "dashboard.html")
font = opt("--font")
entry_file = Path(opt("--entry") or HERE / "main.tsx").resolve()
title = opt("--title") or "Formic dashboard"

with tempfile.TemporaryDirectory() as tmp:
    css, js = Path(tmp) / "app.css", Path(tmp) / "app.js"
    src = (HERE / "app.css").read_text().replace("../../styles/", f"{ROOT}/styles/")
    src += f'\n@source "{ROOT}/components";\n@source "{HERE}";\n@source "{entry_file.parent}";\n'
    entry = TOOLS / "example.tailwind.css"
    entry.write_text(src)
    subprocess.run([str(node_bin("tailwindcss")), "-i", str(entry), "-o", str(css), "--minify"], check=True, cwd=TOOLS, capture_output=True, text=True)
    subprocess.run([str(node_bin("esbuild")), str(entry_file), "--bundle", "--minify", "--jsx=automatic", "--format=iife", "--target=es2020",
                    "--define:process.env.NODE_ENV=\"production\"", "--external:@dicebear/*", "--log-level=warning", f"--outfile={js}"],
                   check=True, cwd=ROOT, env={"NODE_PATH": str(TOOLS / "node_modules"), "PATH": "/usr/bin:/bin:/usr/local/bin"})
    if font:
        face = '@font-face{font-family:"Urbanist";font-weight:300 800;font-display:block;src:url(data:font/woff2;base64,' + base64.b64encode(Path(font).read_bytes()).decode() + ') format("woff2")}'
        for i, a in enumerate(args):
            if a == "--face":
                name, path = args[i + 1].split("=", 1)
                face += f'@font-face{{font-family:"{name}";font-weight:300 800;font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(Path(path).read_bytes()).decode()}) format("woff2")}}'
        head = f"<style>{face}</style>"
    else:
        head = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Urbanist:wght@300..800&display=swap">'
    script = js.read_text().replace("</script", "<\\/script")
    out.write_text(f'<!DOCTYPE html>\n<html lang="en" data-look="bold">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>{title}</title>\n{head}\n<style>{css.read_text()}</style>\n</head>\n<body>\n<div id="root"></div>\n<script>{script}</script>\n</body>\n</html>\n')
print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
