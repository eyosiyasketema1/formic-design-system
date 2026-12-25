# Releasing, and what CI runs

Work reaches `staging` by PR (https://staging.formicai.dev), then `staging` reaches `main` by PR (https://formicai.dev). CI fails any other PR into `main`. Hotfixes go through staging too.

A release is a tag on `main`. Bump `version` in `package.json` and `FORMIC_VERSION` in `preview.html`, add the entry to `CHANGELOG.md` in the same PR, merge, then tag and publish (the GitHub Releases page with tag `vX.Y.Z`, target `main`, the CHANGELOG entry as notes; or `gh release create`). The installer reads `version` from `package.json` and writes it to the app's `src/formic/VERSION`, so the number in `package.json` is the one users see.

**The CLI publishes itself on release.** `.github/workflows/publish-cli.yml` runs on every published GitHub Release and publishes `cli/` to npm as `formicai` (`npm publish --access public --provenance`), but only when the release tag's version equals `version` in `cli/package.json` — a mismatch fails the workflow instead of publishing, so bump `cli/package.json` in the same release PR. One-time setup: the maintainer creates an automation token on npmjs.com (Access Tokens → Generate → Automation) and adds it as the `NPM_TOKEN` repository secret; every release after that publishes the CLI without a terminal. The very first publish of the package name can be done by hand: `cd cli && npm login && npm publish --access public`.

If a stale `.git/*.lock` blocks a commit, delete the lock files and retry.

## What CI enforces

`.github/workflows/qa.yml` runs on every PR and every push to `main`:

1. `python3 scripts/qa_check.py` — forbidden patterns, WCAG contrast across all modes × palettes, token drift, component compile
2. `python3 scripts/check_sri.py` — every external `<script>` on `index.html` and `preview.html` must carry a correct `integrity` hash, `crossorigin`, and an exactly pinned version. Change a CDN URL and you must update its hash, or the live site white-screens.
3. **Install matrix** (`install-matrix` job) — `bash scripts/test_install.sh <fixture>` for each of `vite-fresh`, `next-app`, `old-app` on `ubuntu-latest` and `macos-latest`, in two modes: `installer` (install.sh) and `cli` (the script's `--cli` flag: `formicai init` against a registry built from the checkout) — twelve runs, `fail-fast: false`, the mode named in the job title and step summary. The job checks out full history, puts HEAD on a local `ci-install` branch (the script derives `FORMIC_BRANCH` from the current branch and `install.sh` clones it from the checkout, so a detached PR HEAD would abort), sets up Node 20 with the npm cache, and writes the script's PASS/FAIL lines (and the `visual` diff table) to the job's step summary so the result is readable without opening logs. The `cli` mode is strict on all three fixtures, including the `legacy`, `migrate` and `visual` steps; the (`old-app`, `cli`) cell installs Playwright's `chromium-headless-shell` first (cached per OS) so `visual` really screenshots and compares rather than passing as skipped. **Installer baseline:** `install.sh` is the legacy path kept for the old link and has no scope/legacy marking, so (`next-app`, `installer`) and (`old-app`, `installer`) run with `continue-on-error` (`baseline: true` in the matrix `include`); their `gates` / `eslint` failures are recorded, not blocking. Remove those entries when `install.sh` becomes a wrapper for `formicai init`.
4. **CLI smoke test** (`cli-smoke` job) — `bash cli/test/run.sh` on `ubuntu-latest` (Node 20), strict, then `npm pack --dry-run` inside `cli/` so a packaging mistake (a file missing from `files`, a broken `bin`) fails the PR rather than the release.

Vercel builds a preview deployment per PR, the `staging` branch deploys to https://staging.formicai.dev, and `main` deploys to https://formicai.dev on merge, so anything that lands on main is live immediately — look at staging first.
