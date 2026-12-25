---
name: formic-design-system
description: Use the Formic AI Design System (tokens + React components) for ALL UI work in a project that contains src/formic (or any folder holding Formic's tokens.css and components). Trigger on "use Formic", "the design system", or any React/Tailwind UI request — pages, dashboards, chat surfaces, forms, components — in such a project.
---

# Formic AI Design System

A React + Tailwind v4 design system for AI product interfaces, vendored in the project at `src/formic/`.

**The rules live in one file: read `AGENTS.md` at the project root before writing or changing any UI, and follow it.** This skill does not repeat it; it adds the commands. If you have already read `AGENTS.md` in this session, do not read it again.

- No `AGENTS.md` in the project, or no project at all (a chat)? Read `references/AGENTS.md` beside this file, or https://formicai.dev/AGENTS.md. Where it names a file in `src/formic/guides/`, the same file is in `references/`.
- Working on the Formic repo itself (`scripts/qa_check.py` at its root)? Follow its `CLAUDE.md` instead.

## The short version

1. If `src/formic/styles/tokens.css` is missing, run `npx formicai init` first.
2. Size the request (a piece, a page or an app) and build only that. One chart is one chart: no sidebar, no KPI tiles.
3. Write the brief comment at the top of the file: Reader, Question, Action, Size, Register. An app's first screen or a dashboard starts with `src/formic/guides/variety.md`, so two apps never look alike.
4. Import components from `src/formic/components`. **When one you need is not there, run `npx formicai add <name>` (names: `npx formicai add --list`); never write a stand-in.** When the registry has nothing that fits, build it in `src/formic/components` from the primitives and say so.
5. Use tokens only (`text-ink`, `bg-surface`, `text-body`, `rounded-card`): no hex colours, no Tailwind palette classes, no `text-sm`, no drop shadows.
6. Run `npx formicai gates` until both print clean, then check the screen against its brief.

## The commands

Run them from the project root. The Formic MCP server, where it is connected, offers the same as tools: `list_components`, `component_docs`, `add_component`, `inventory`, `doctor`, `gates`.

| Command | When |
| --- | --- |
| `npx formicai init [--new <dir>] [--all] [--preset <code>]` | Once, when `src/formic` is missing. In an empty folder it scaffolds a Vite + React + Tailwind v4 app. It installs the base; `--all` installs every component |
| `npx formicai add <name…>` | Each time a component you need is not installed. `--list` prints every name, `--dry-run` shows the files first |
| `npx formicai docs [<name>]` | Before using a component for the first time: its props, dependencies and an example. It takes a file's name (`data-table`, `charts`, `stat-card`); `AGENTS.md` → Components says which file holds what |
| `npx formicai gates` | At the end of every piece of UI work; both gates must print clean |
| `npx formicai doctor` | When something does not build or look right: each check comes with its fix |
| `npx formicai update` | When the registry is newer than `src/formic/VERSION`; it keeps your edits |
| `npx formicai inventory`, `scope add <folder>`, `migrate <file> [--write]` | Moving an existing app to Formic: follow `src/formic/guides/migrating.md` |
| `npx formicai preset` | To carry this project's look to another project as one code |
| `npx formicai key <key>` | Once, when the person has a Formic Pro key. If `add` says a component is in Formic Pro and the key is missing or refused, never copy, rebuild or fake it: give the person this command (keys: https://formicai.dev/pro) and build the rest on the free components |
| `npx formicai mcp install` | If `.mcp.json` lacks the Formic server |
