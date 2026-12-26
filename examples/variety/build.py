#!/usr/bin/env python3
"""Build one app of the variety test the way an install would have it.

  python3 examples/variety/build.py <name> [--check] [--font face.woff2]

Copies the system to a scratch app (src/formic), puts examples/variety/<name>/
beside it as src/app, applies that app's own formic.config.json with the real
apply_config.py, and bundles src/app/App.tsx into <name>.html. --check only
runs the two gates. With --font the face the app chose is written into the page,
which then loads nothing from outside."""
import base64, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from build_landing import TOOLS, node_bin  # noqa: E402

name = sys.argv[1]
opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
src = HERE / name
NODE = {"NODE_PATH": str(TOOLS / "node_modules"), "PATH": "/usr/bin:/bin:/usr/local/bin"}

with tempfile.TemporaryDirectory(dir=TOOLS) as tmp:
    app = Path(tmp)
    formic = app / "src" / "formic"
    for d in ("components", "styles", "scripts", "guides"):
        shutil.copytree(ROOT / d, formic / d)
    (formic / "scripts" / "qa_check.py").unlink()
    shutil.copy(src / "formic.config.json", formic / "formic.config.json")
    shutil.copytree(src, app / "src" / "app")
    # new/ holds pieces shown to the maintainer before they join Formic: built as if they already had
    if (HERE / "new").is_dir():
        shutil.copytree(HERE / "new", formic / "components", dirs_exist_ok=True)
    (app / "index.html").write_text('<!DOCTYPE html>\n<html lang="en">\n<head></head>\n<body>\n<div id="root"></div>\n</body>\n</html>\n')
    out = subprocess.run([sys.executable, str(formic / "scripts" / "apply_config.py")], capture_output=True, text=True)
    if out.returncode:
        raise SystemExit(out.stdout + out.stderr)
    bad = 0
    for gate in ("formic_check.py", "compose_check.py"):
        r = subprocess.run([sys.executable, str(formic / "scripts" / gate), str(app / "src" / "app")], capture_output=True, text=True, cwd=app)
        print(f"{gate}: " + (r.stdout + r.stderr).strip())
        bad |= r.returncode
    if "--check" in sys.argv:
        sys.exit(bad)
    (app / "src" / "main.tsx").write_text('import { createRoot } from "react-dom/client";\nimport ToastProvider from "@/formic/components/Toast";\nimport App from "./app/App";\nconst t = location.hash.slice(1).split(",");\nconst theme = t.find((x) => x === "dark" || x === "light");\nif (theme) {\n  // the address decides: a theme remembered from an earlier press of the switch in any of these apps would win over it\n  document.documentElement.dataset.theme = theme;\n  try { localStorage.setItem("formic-theme", theme); } catch { /* storage unavailable */ }\n}\n// #light,flat or #light,layered shows the same app with the other depth\nif (t.includes("flat")) delete document.documentElement.dataset.depth;\nif (t.includes("layered")) document.documentElement.dataset.depth = "layered";\ncreateRoot(document.getElementById("root")!).render(<ToastProvider><App /></ToastProvider>);\n// #light,Invoices opens that page\nconst page = t.find((x) => !["dark", "light", "flat", "layered", ""].includes(x));\nif (page) {\n  const name = decodeURIComponent(page), all = () => [...document.querySelectorAll<HTMLElement>("button")];\n  const press = () => { const b = all().find((x) => (x.textContent!.trim() || x.getAttribute("aria-label") || "").startsWith(name)); b?.click(); return b; };\n  // on a phone some menus are behind their button, the first one on the page\n  setTimeout(() => { if (press()) return; all()[0]?.click(); setTimeout(press, 350); }, 60);\n}\n')
    (app / "src" / "index.css").write_text(f'@import "tailwindcss" source(none);\n@import "./formic/styles/formic.css";\n@source "./formic/components";\n@source "./app";\n@source "./main.tsx";\n')
    subprocess.run([str(node_bin("tailwindcss")), "-i", str(app / "src" / "index.css"), "-o", str(app / "app.css"), "--minify"], check=True, cwd=TOOLS, capture_output=True, text=True)
    subprocess.run([str(node_bin("esbuild")), str(app / "src" / "main.tsx"), "--bundle", "--minify", "--jsx=automatic", "--format=iife", "--target=es2020", f"--alias:@={app / 'src'}",
                    '--define:process.env.NODE_ENV="production"', "--external:@dicebear/*", "--log-level=warning", f"--outfile={app / 'app.js'}"], check=True, cwd=app, env=NODE)
    fonts = re.search(r'@import url\("([^"]+)"\)', (formic / "styles" / "fonts.css").read_text())
    tag = re.search(r"<html[^>]*>", (app / "index.html").read_text()).group(0)
    head = f'<link rel="stylesheet" href="{fonts.group(1)}">' if fonts else ""
    if fonts and opt("--font"):
        family = re.search(r"family=([^:&]+)", fonts.group(1)).group(1).replace("+", " ")
        data = base64.b64encode(Path(opt("--font")).read_bytes()).decode()
        head = f'<style>@font-face{{font-family:"{family}";font-weight:300 800;font-display:block;src:url(data:font/woff2;base64,{data}) format("woff2")}}</style>'
    js = (app / "app.js").read_text().replace("</script", "<\\/script")
    dest = HERE / f"{name}.html"
    dest.write_text(f'<!DOCTYPE html>\n{tag}\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>{name}</title>\n{head}\n<style>{(app / "app.css").read_text()}</style>\n</head>\n<body>\n<div id="root"></div>\n<script>{js}</script>\n</body>\n</html>\n')
    print(f"wrote {dest.relative_to(ROOT)} ({dest.stat().st_size // 1024} KB), {tag}")
