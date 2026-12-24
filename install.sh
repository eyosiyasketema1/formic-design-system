#!/usr/bin/env bash
# Formic AI Design System — project installer
#
#   New project (designers and coders alike — no files to edit):
#     curl -fsSL https://formicai.dev/install.sh | bash -s -- --new my-app
#
#   Existing project (run from its root):
#     curl -fsSL https://formicai.dev/install.sh | bash
#     curl -fsSL https://formicai.dev/install.sh | bash -s -- app/formic   # custom folder
#
# --new scaffolds Vite + React + Tailwind v4, wires the Formic CSS stack,
# drops in a demo dashboard, installs dependencies, and writes the
# instruction files every AI coding tool reads. Without --new it adds
# Formic to the project you are standing in. Both are safe to re-run: they
# refresh styles/ and components/ and leave your own files alone.
#
# From Phase 2 of PLAN-adoption.md the primary path is the CLI in cli/:
#   npx formicai init [--new my-app]
# It does the same work from the registry (https://formicai.dev/r), adds
# --dry-run, doctor, add and update, and keeps its scaffold files in
# cli/templates/ (the QA gate checks they equal the heredocs below). This
# script stays whole and behaviourally equal until the package is published
# on npm, after which it becomes a thin wrapper around `npx formicai init`.
# It must not depend on the package before then.
set -euo pipefail

# FORMIC_REPO=/path/to/checkout installs from a local clone (the install tests use it)
REPO="${FORMIC_REPO:-https://github.com/eyosiyasketema1/formic-design-system.git}"
NEW=0; APP=""; DEST="src/formic"
while [ $# -gt 0 ]; do
  case "$1" in
    --new) NEW=1; APP="${2:-}"; [ -n "$APP" ] && shift ;;
    -h|--help) printf 'usage: install.sh [--new <app-name>] [<folder>]\n  --new my-app   scaffold a new Vite + React + Tailwind app with Formic\n  <folder>       where to vendor Formic in an existing project (default src/formic)\n'; exit 0 ;;
    *) DEST="$1" ;;
  esac
  shift
done
DEST="${DEST%/}"


say()  { printf '  \033[32m✓\033[0m %s\n' "$1"; }
skip() { printf '  \033[90m–\033[0m %s\n' "$1"; }
die()  { printf '  \033[31m✗\033[0m %s\n' "$1" >&2; exit 1; }
warn() { printf '  \033[33m!\033[0m %s\n' "$1"; }

command -v git >/dev/null 2>&1 || die "git is required (https://git-scm.com)"

# No package.json here: this is not a project yet, so scaffold one in place.
# The folder you cd into is the app; no --new needed. Anything already in the
# folder is left alone, unless it is one of the files the scaffold writes.
if [ "$NEW" = 0 ] && [ ! -f package.json ]; then
  NEW=1; APP="."
  for f in vite.config.ts tsconfig.json index.html src/main.tsx src/index.css src/App.tsx src/pages/Welcome.tsx; do
    [ -e "$f" ] && die "$f already exists but there is no package.json; run the installer in an empty folder, or in the root of your app"
  done
fi

# ── 0. --new: scaffold a Vite + React + Tailwind v4 app first ────
if [ "$NEW" = 1 ]; then
  [ -n "$APP" ] || die "--new needs a folder name: install.sh --new my-app"
  case "$APP" in /*|..|*..*|*/*) die "--new takes a simple folder name, e.g. my-app (got '$APP')" ;; esac
  command -v npm >/dev/null 2>&1 || die "npm is required to scaffold an app (https://nodejs.org)"
  if [ "$APP" = "." ]; then APPNAME="$(basename "$PWD" | tr 'A-Z ' 'a-z-')"; else APPNAME="$APP"; [ -e "$APP" ] && die "$APP already exists; cd into it and run the installer there"; fi
  mkdir -p "$APP/src/pages"
  cat > "$APP/package.json" <<EOF
{
  "name": "$APPNAME",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": { "dev": "vite --open", "build": "tsc -b && vite build", "preview": "vite preview", "formic": "python3 src/formic/scripts/formic_check.py src && python3 src/formic/scripts/compose_check.py src" },
  "dependencies": {
    "@dicebear/core": "^9.2.2",
    "@dicebear/notionists": "^9.2.2",
    "@phosphor-icons/react": "^2.1.10",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.0",
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "@vitejs/plugin-react": "^4.4.0",
    "tailwindcss": "^4.1.0",
    "typescript": "~5.8.0",
    "vite": "^6.3.0"
  }
}
EOF
  cat > "$APP/vite.config.ts" <<'EOF'
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/* "@/formic/components/Button" and "./formic/components/Button" both work:
   tsconfig declares the alias, this resolves it */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
EOF
  cat > "$APP/tsconfig.json" <<'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src"]
}
EOF
  cat > "$APP/index.html" <<EOF
<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>$APP</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF
  cat > "$APP/src/main.tsx" <<'EOF'
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
EOF
  cat > "$APP/src/index.css" <<'EOF'
@import "./formic/styles/fonts.css";    /* first: the Urbanist font */
@import "tailwindcss";
@import "./formic/styles/formic.css";   /* tokens, palettes, Tailwind bridge, component sheets */
EOF
  cat > "$APP/src/App.tsx" <<'EOF'
import Welcome from "./pages/Welcome";

/* App.tsx is the app: pages come and go here. The first screen you ask
   for replaces the welcome page. The theme switch is in the rail beside the profile, so
   there is no floating one. */
export default function App() {
  return <Welcome />;
}
EOF
  cat > "$APP/src/pages/Welcome.tsx" <<'EOF'
/* Brief
   Reader:   the person who just ran the installer, in the browser it opened
   Question: did it work, and what do I do next?
   Action:   open the folder in their AI tool and ask for a screen, in their own words
   Size:     page
   Register: text
*/
/* The first page. The first screen you ask your AI tool for replaces it;
   nothing here is meant to stay. */
import Button from "../formic/components/Button";
import Panel from "../formic/components/Panel";
import { FormicMark } from "../formic/components/brand";
import { Icon } from "../formic/components/primitives";

const NEXT: { title: string; text: string }[] = [
  { title: "Open this folder in your AI tool", text: "Claude Code, Cursor, Copilot, Codex or any other. The Formic rules are already in the project." },
  { title: "Say what you want to build", text: "Use your own words. Your first screen replaces this page." },
];

export default function Welcome() {
  return (
    <main data-formic-welcome className="flex min-h-dvh flex-col items-center bg-canvas p-6 sm:p-8">
      <div className="flex w-full max-w-3xl flex-col gap-6 pt-4">
        <div className="w-full overflow-hidden rounded-card bg-surface shadow-card">
          <img src="https://formicai.dev/assets/live-bg-1280.webp" alt="" className="h-40 w-full object-cover" />
          <header className="flex items-center gap-4 p-5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-accent-tint text-accent"><FormicMark size={26} /></span>
            <div className="min-w-0">
              <h1 className="text-display font-semibold text-ink">Formic is working</h1>
              <p className="mt-0.5 text-body text-ink-2">Components, tokens, the rules for your AI tool and a check before every commit are in place.</p>
            </div>
          </header>
        </div>

        <Panel title="What to do next" padding="lg">
          <ol className="flex flex-col gap-5">
            {NEXT.map((step, i) => (
              <li key={step.title} className="flex items-start gap-3">
                <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-tint text-caption font-semibold text-accent">{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-body font-medium text-ink">{step.title}</p>
                  <p className="mt-0.5 text-body text-ink-2">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <div className="flex flex-wrap gap-3">
          <Button variant="accent" href="https://formicai.dev/customize" target="_blank" icon={<Icon name="sparkles" />}>Make it yours</Button>
          <Button variant="secondary" href="https://formicai.dev/preview.html" target="_blank" icon={<Icon name="external" />}>See the components</Button>
        </div>
      </div>
    </main>
  );
}
EOF
  printf 'node_modules\ndist\n.DS_Store\n*.log\n' > "$APP/.gitignore"
  cd "$APP"
  DEST="src/formic"
fi

[ -f package.json ] || die "no package.json here; run the installer in the root of your app, or in an empty folder to start one"

# Where the app's own code lives: src/ for Vite and most apps, app/ for a Next.js
# App Router project without src/; the gates, the hook and the prompts use it.
if [ -d src ]; then SRC_DIR="src"; elif [ -d app ]; then SRC_DIR="app"; else SRC_DIR="src"; fi

case "$DEST" in
  ""|.|..|/*|*..*) die "install folder must be a relative path inside the project, e.g. src/formic (got '$DEST')" ;;
esac
if [ -d "$DEST/styles" ] && [ ! -f "$DEST/VERSION" ]; then
  die "$DEST/styles already exists and is not a Formic install; pick another folder: install.sh <folder>"
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
printf '\nFormic AI Design System → %s\n\n' "$DEST"
# FORMIC_BRANCH=staging installs what staging.formicai.dev shows, before it is released
git clone --quiet --depth 1 --branch "${FORMIC_BRANCH:-main}" "$REPO" "$TMP/formic" || die "clone failed"
SHA="$(git -C "$TMP/formic" rev-parse --short HEAD)"
VER="$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$TMP/formic/package.json" | head -1)"

# ── 1. The system itself ───────────────────────────────────
mkdir -p "$DEST"
rm -rf "$DEST/styles" "$DEST/components" "$DEST/scripts"
cp -R "$TMP/formic/styles" "$DEST/styles"
cp -R "$TMP/formic/components" "$DEST/components"
mkdir -p "$DEST/scripts"
cp "$TMP/formic/scripts/set_accent.py" "$DEST/scripts/set_accent.py"
cp "$TMP/formic/scripts/apply_config.py" "$DEST/scripts/apply_config.py"
cp "$TMP/formic/scripts/palette.py" "$DEST/scripts/palette.py"
cp "$TMP/formic/scripts/compose_check.py" "$DEST/scripts/compose_check.py"
cp "$TMP/formic/scripts/formic_check.py" "$DEST/scripts/formic_check.py"
printf 'formic-design-system %s (%s)\nhttps://github.com/eyosiyasketema1/formic-design-system\nre-run install.sh to update\n' "$VER" "$SHA" > "$DEST/VERSION"
say "$DEST/styles, $DEST/components and $DEST/scripts (Formic $VER, commit $SHA)"

# ── 1b. formic.config.json — the app's choices, kept across updates ──
# styles/ and components/ were just replaced, so the accent and the
# component defaults are back to stock. If the app has a config (from
# https://formicai.dev/customize, or edited by hand), re-apply it now;
# otherwise write the stock one so there is a file to edit.
if [ -f "$DEST/formic.config.json" ]; then
  if command -v python3 >/dev/null 2>&1; then
    python3 "$DEST/scripts/apply_config.py" >/dev/null && say "$DEST/formic.config.json re-applied (accent, html attributes, component defaults)" \
      || warn "$DEST/formic.config.json could not be applied; run python3 $DEST/scripts/apply_config.py"
  else
    warn "python3 not found; run python3 $DEST/scripts/apply_config.py to re-apply $DEST/formic.config.json"
  fi
else
  # First install: start from the stock choices, but read what the app's
  # index.html already says (data-theme, data-palette, data-radius,
  # data-size, data-layout) so the file describes the app as it is, then apply it —
  # a fresh install and an update must leave the same files behind.
  cp "$TMP/formic/formic.config.json" "$DEST/formic.config.json"
  if command -v python3 >/dev/null 2>&1; then
    python3 - "$DEST/formic.config.json" <<'PY' || true
import json, re, sys
from pathlib import Path
cfg_path = Path(sys.argv[1]); cfg = json.loads(cfg_path.read_text())
html = Path("index.html")
if html.exists() and 'id="root"' in html.read_text():
    tag = re.search(r"<html\b([^>]*)>", html.read_text())
    attrs = dict(re.findall(r'data-(theme|palette|radius|corners|size|type|layout)="([^"]+)"', tag.group(1) if tag else ""))
    for k in ("theme", "palette", "radius", "corners", "size", "type", "layout"):
        if k in attrs:
            cfg[k] = attrs[k]
cfg_path.write_text(json.dumps(cfg, indent=2) + "\n")
PY
    python3 "$DEST/scripts/apply_config.py" >/dev/null && say "$DEST/formic.config.json (stock choices, seeded from index.html; change them at https://formicai.dev/customize)" \
      || warn "$DEST/formic.config.json written but not applied; run python3 $DEST/scripts/apply_config.py"
  else
    say "$DEST/formic.config.json (stock choices; python3 not found, so run $DEST/scripts/apply_config.py once it is)"
  fi
fi

# Rewrite the default path if the caller chose another folder.
localise() { # file
  if [ "$DEST" != "src/formic" ]; then
    sed "s#src/formic#$DEST#g" "$1" > "$1.tmp" && mv "$1.tmp" "$1"
  fi
}

# ── 1b. `npm run formic` — the two gates, one command ──────
if [ -f package.json ] && ! grep -q '"formic"' package.json && command -v node >/dev/null 2>&1; then
  node -e '
    const fs = require("fs"); const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
    p.scripts = p.scripts || {};
    p.scripts.formic = "python3 '"$DEST"'/scripts/formic_check.py '"$SRC_DIR"' && python3 '"$DEST"'/scripts/compose_check.py '"$SRC_DIR"'";
    fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n");
  ' && say "package.json: npm run formic (formic_check + compose_check)" || warn "could not add the formic script to package.json; run the two scripts in $DEST/scripts directly"
fi

# ── 2. AGENTS.md — read natively by Cursor, Copilot, Codex, and most agents ──
if [ ! -f AGENTS.md ]; then
  cp "$TMP/formic/AGENTS.md" AGENTS.md; localise AGENTS.md
  say "AGENTS.md"
elif ! grep -q "Formic" AGENTS.md; then
  { printf '\n\n'; cat "$TMP/formic/AGENTS.md"; } >> AGENTS.md; localise AGENTS.md
  say "AGENTS.md (Formic section appended to your existing file)"
else
  cp "$TMP/formic/AGENTS.md" AGENTS.md.formic; localise AGENTS.md.formic
  skip "AGENTS.md already mentions Formic; fresh copy left at AGENTS.md.formic for you to merge"
fi

# ── 3. Claude Code — project skill + CLAUDE.md pointer ─────
mkdir -p .claude/skills/formic-design-system
cp "$TMP/formic/skill/SKILL.md" .claude/skills/formic-design-system/SKILL.md
localise .claude/skills/formic-design-system/SKILL.md
say ".claude/skills/formic-design-system/SKILL.md"
if [ ! -f CLAUDE.md ] || ! grep -q "Formic" CLAUDE.md; then
  cat >> CLAUDE.md <<EOF

## UI: Formic AI Design System

All UI in this project is built with Formic, vendored at \`$DEST/\`. Before writing or changing any UI, read \`AGENTS.md\` at the project root and follow its procedure. Build only what was asked: one chart, table or form (or options for one) is that thing on a plain page, \`AppShell rail="none"\`, with no sidebar, tiles or extra panels; import components from \`$DEST/components\` (never a raw <button>, <input>, <table> or <svg>; when a component you need is not in \`$DEST/components\` run \`npx formicai add <name>\` (\`npx formicai add --list\` names them), never a stand-in; only when no Formic component exists at all, build one in \`$DEST/components\` from primitives and say so), use only the token utilities (\`text-ink\`, \`bg-surface\`, \`text-body\`, ...), never hardcode colours, font sizes, radii, shadows, or easings, and finish by running \`python3 $DEST/scripts/formic_check.py $SRC_DIR\` and \`python3 $DEST/scripts/compose_check.py $SRC_DIR\` until both pass.
EOF
  say "CLAUDE.md (Formic section)"
else
  skip "CLAUDE.md already mentions Formic"
fi

# ── 4. Cursor — always-on rule ─────────────────────────────
mkdir -p .cursor/rules
cat > .cursor/rules/formic-design-system.mdc <<EOF
---
description: Formic AI Design System — how UI is built in this project
alwaysApply: true
---

All UI in this project is built with the Formic AI Design System, vendored at \`$DEST/\`.

Before writing or changing any UI, read @AGENTS.md and follow its procedure in order. Build only what was asked: one chart, table or form (or options for one) is that thing on a plain page, \`AppShell rail="none"\`, with no sidebar, tiles or extra panels; confirm \`$DEST/styles/tokens.css\` exists, read it, list \`$DEST/components/\`, import existing components instead of re-creating them, compose new patterns from \`$DEST/components/primitives.tsx\`, build only from its components (a raw <button>, <input>, <table> or <svg> in a page is a defect; when a component you need is not in \`$DEST/components\` run \`npx formicai add <name>\` (\`npx formicai add --list\` names them), never a stand-in; only when no Formic component exists at all, build one in \`$DEST/components\` from primitives and say so), and finish by running \`python3 $DEST/scripts/formic_check.py $SRC_DIR\` and \`python3 $DEST/scripts/compose_check.py $SRC_DIR\` until both pass.
EOF
say ".cursor/rules/formic-design-system.mdc"

# ── 5. GitHub Copilot — repository instructions ────────────
mkdir -p .github
if [ ! -f .github/copilot-instructions.md ] || ! grep -q "Formic" .github/copilot-instructions.md; then
  cat >> .github/copilot-instructions.md <<EOF

## UI: Formic AI Design System

All UI in this project is built with the Formic AI Design System, vendored at \`$DEST/\`. Before writing or changing any UI, read \`AGENTS.md\` at the project root and follow its procedure. Build only what was asked: one chart, table or form (or options for one) is that thing on a plain page, \`AppShell rail="none"\`, with no sidebar, tiles or extra panels; import components from \`$DEST/components\` (never a raw <button>, <input>, <table> or <svg>; when a component you need is not in \`$DEST/components\` run \`npx formicai add <name>\` (\`npx formicai add --list\` names them), never a stand-in; only when no Formic component exists at all, build one in \`$DEST/components\` from primitives and say so), use only the token utilities (\`text-ink\`, \`bg-surface\`, \`text-body\`, ...), never hardcode colours, font sizes, radii, shadows, or easings, and finish by running \`python3 $DEST/scripts/formic_check.py $SRC_DIR\` and \`python3 $DEST/scripts/compose_check.py $SRC_DIR\` until both pass.
EOF
  say ".github/copilot-instructions.md (Formic section)"
else
  skip ".github/copilot-instructions.md already mentions Formic"
fi

# ── 5b. Existing project: wire the CSS and the icon package when it is unambiguous ──
CSS_WIRED=0; DEPS_WIRED=0
if [ "$NEW" != 1 ]; then
  CSS_FILES="$(grep -rl --include=*.css '@import "tailwindcss"' src app styles 2>/dev/null | grep -v "^$DEST/" | grep -v "/$DEST/" | head -5 || true)"
  if [ "$(printf '%s\n' "$CSS_FILES" | grep -c .)" = 1 ] && ! grep -q "formic.css" "$CSS_FILES"; then
    REL="$(python3 -c "import os,sys; print(os.path.relpath(sys.argv[1], os.path.dirname(sys.argv[2])))" "$DEST" "$CSS_FILES" 2>/dev/null || echo "$DEST")"
    case "$REL" in .*|/*) ;; *) REL="./$REL" ;; esac
    awk -v rel="$REL" '
      /@import "tailwindcss"/ && !done { print "@import \"" rel "/styles/fonts.css\";    /* first: the Urbanist font */"; print; print "@import \"" rel "/styles/formic.css\";   /* tokens, palettes, Tailwind bridge, component sheets */"; done=1; next }
      { print }' "$CSS_FILES" > "$CSS_FILES.tmp" && mv "$CSS_FILES.tmp" "$CSS_FILES" && CSS_WIRED=1 && say "$CSS_FILES: Formic imports added around @import \"tailwindcss\""
  elif [ -n "$CSS_FILES" ] && grep -q "formic.css" $CSS_FILES 2>/dev/null; then
    CSS_WIRED=1
  fi
  if [ -f package.json ] && command -v npm >/dev/null 2>&1; then
    if grep -q '"@phosphor-icons/react"' package.json && grep -q '"@dicebear/core"' package.json; then DEPS_WIRED=1
    else npm install --silent --no-fund --no-audit @phosphor-icons/react @dicebear/core @dicebear/notionists && DEPS_WIRED=1 && say "@phosphor-icons/react, @dicebear/core and @dicebear/notionists installed"; fi
  fi
fi

# ── 5c. Git hook: the two gates run on every commit ─────────
write_hook() {
  [ -d .git ] || return 0
  mkdir -p .git/hooks
  # the hook checks the files in the commit, not the whole app: in an
  # existing project the old pages fail the gates until they are migrated,
  # and a hook that blocks every commit from day one gets deleted.
  # `npm run formic` still checks all of src.
  HOOK="# Formic gates on the files being committed (npm run formic checks everything)
FORMIC_FILES=\$(git diff --cached --name-only --diff-filter=ACMR -- '*.tsx' '*.jsx' | grep -v '^$DEST/' || true)
if [ -n \"\$FORMIC_FILES\" ]; then
  python3 $DEST/scripts/formic_check.py \$FORMIC_FILES && python3 $DEST/scripts/compose_check.py \$FORMIC_FILES || exit 1
fi"
  if [ ! -f .git/hooks/pre-commit ]; then
    printf '#!/bin/sh\n%s\n' "$HOOK" > .git/hooks/pre-commit
    chmod +x .git/hooks/pre-commit && say ".git/hooks/pre-commit (formic_check + compose_check run on the files of every commit)"
  elif ! grep -q "formic_check" .git/hooks/pre-commit; then
    printf '\n%s\n' "$HOOK" >> .git/hooks/pre-commit
    say ".git/hooks/pre-commit (Formic gates appended)"
  fi
}
[ "$NEW" = 1 ] || write_hook

# ── 6. Finish ──────────────────────────────────────────────
if [ "$NEW" = 1 ]; then
  printf '\nInstalling dependencies (npm install)…\n'
  npm install --silent --no-fund --no-audit || die "npm install failed — run it again inside $APP"
  say "dependencies installed"
  [ -d .git ] || { git init -q && git add -A && git -c user.name=formic -c user.email=formic@formicai.dev commit -qm "Formic starter" >/dev/null 2>&1 && say "git repository initialised"; } || true
  write_hook
  printf '\nDone. Run it:\n'
  if [ "$APP" = "." ]; then printf '  npm run dev        # the browser opens a page that says Formic is working\n\n'; else printf '  cd %s && npm run dev        # the browser opens a page that says Formic is working\n\n' "$APP"; fi
  printf 'Then open this folder in your AI tool (Claude Code, Cursor, Copilot, Codex, any of them) and say what you want to build, in your own words. The Formic rules are already in the project.\n\n'
  printf 'Info: your own colours, font and rail come from https://formicai.dev/customize (copy, paste into the same chat).\n'
  printf '      The Formic gates run on every commit; `npm run formic` runs them any time.\n\n'
  exit 0
fi

ESLINT_CFG="$(ls eslint.config.* .eslintrc* 2>/dev/null | head -1 || true)"
if [ -n "$ESLINT_CFG" ] && ! grep -qs "$DEST" $ESLINT_CFG 2>/dev/null; then
  printf '\nNote: your ESLint config does not ignore %s. Formic keeps its own conventions (it uses useEffect and a few patterns\n      a strict project config may ban); add "%s/**" to its ignores so the vendored files do not fail your lint.\n' "$DEST" "$DEST"
fi
if [ "$CSS_WIRED" = 1 ] && [ "$DEPS_WIRED" = 1 ]; then
  printf '\nDone. Your own pages are untouched.\n\n'
else
  printf '\nDone, with one thing left by hand:\n'
  [ "$DEPS_WIRED" = 1 ] || printf '  • npm install @phosphor-icons/react @dicebear/core @dicebear/notionists\n'
  [ "$CSS_WIRED" = 1 ] || { printf '  • In your global CSS (Tailwind v4), in this order:\n'; printf '       @import "<path to>/%s/styles/fonts.css";\n       @import "tailwindcss";\n       @import "<path to>/%s/styles/formic.css";\n' "$DEST" "$DEST"; }
fi
printf 'Open this folder in your AI tool and say what you want, in your own words: a new screen, or "move this app to Formic". The Formic rules are already in the project.\n\n'
if command -v python3 >/dev/null 2>&1 && [ -d "$SRC_DIR" ]; then
  # the inventory now, so the size of the job is known before any work starts
  INV="$(python3 "$DEST/scripts/formic_check.py" --inventory "$SRC_DIR" 2>/dev/null | tail -1 || true)"
  [ -n "$INV" ] && printf 'Inventory: %s\n\n' "$INV"
fi
printf 'Info: your own colours, font and rail come from https://formicai.dev/customize (copy, paste into the same chat).\n'
printf '      The Formic gates run on every commit; `npm run formic` runs them any time.\n\n'
