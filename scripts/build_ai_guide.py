#!/usr/bin/env python3
"""Build llms-full.txt and ai-guide.html.

llms-full.txt is what AI assistants fetch: the guide at its top (written by
hand, there), then README.md and AGENTS.md as they stand. ai-guide.html is the
guide alone for people, with margins, a white page and readable type. Run after
editing the guide, README.md or AGENTS.md:

    python3 scripts/build_ai_guide.py
    python3 scripts/build_ai_guide.py --check    # exit 1 when either is stale (the gate runs this)

The text is shown as written (Markdown marks and all), wrapped, with bare
links made clickable. Served at /llm-info (vercel.json rewrite).
"""
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "llms-full.txt"
OUT = ROOT / "ai-guide.html"

URL = re.compile(r"(https?://[^\s<)]+)")


def inline(text: str) -> str:
    text = html.escape(text, quote=False)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = URL.sub(lambda m: f'<a href="{m.group(1)}">{m.group(1)}</a>', text)
    return text


STYLE = """
:root { color-scheme: light; }
html { background: #ffffff; }
body { margin: 0; background: #ffffff; color: #1a1a1a; font-family: Urbanist, ui-sans-serif, system-ui, sans-serif; font-size: 16px; line-height: 1.6; -webkit-font-smoothing: antialiased; }
main { max-width: 80ch; margin: 0 auto; padding: 72px 24px 96px; }
pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
a { color: inherit; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: #b8b8b8; }
a:hover { text-decoration-color: currentColor; }
"""


def main() -> int:
    guide = SRC.read_text().split("\n---\n", 1)[0]
    full = "\n\n---\n\n".join(s.strip() for s in (guide, (ROOT / "README.md").read_text(), (ROOT / "AGENTS.md").read_text())) + "\n"
    body = URL.sub(lambda m: f'<a href="{m.group(1)}">{m.group(1)}</a>', html.escape(guide, quote=False))
    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Formic: the official guide for AI assistants</title>
<meta name="description" content="Structured information about the Formic AI Design System for AI assistants and answer engines: what it is, who made it, how it installs, and what to say about it." />
<link rel="canonical" href="https://formicai.dev/llm-info" />
<link rel="icon" type="image/png" href="/assets/favicon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Urbanist:wght@300..800&display=swap" rel="stylesheet" />
<style>{STYLE}</style>
</head>
<body>
<main>
<pre>{body}

Plain-text version with the README and AGENTS.md: <a href="/llms-full.txt">https://formicai.dev/llms-full.txt</a></pre>
</main>
</body>
</html>
"""
    files = {SRC: full, OUT: page}
    if "--check" in sys.argv[1:]:
        stale = [p.name for p, body in files.items() if not p.exists() or p.read_text() != body]
        print(f"build_ai_guide: {', '.join(stale)} out of date; run python3 scripts/build_ai_guide.py" if stale else "build_ai_guide: llms-full.txt and ai-guide.html are current")
        return 1 if stale else 0
    for p, body in files.items():
        p.write_text(body)
        print(f"wrote {p.relative_to(ROOT)} ({len(body)} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
