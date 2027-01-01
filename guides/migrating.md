# Migrating an existing app to Formic

Read this when the app already has pages that are not on Formic. A migration is finished or it is not started: a page on Formic beside a page on the old UI is worse than either, because the reader sees two products.

`formicai init` marked the existing source folder `legacy` in `package.json` (`"formic": { "scope": [], "legacy": ["src"] }`), so the gates and the pre-commit hook leave the old files alone until a folder is moved into scope. Scope wins over legacy for its subtree. In order:

1. **Inventory.** `npx formicai inventory` lists every UI file, worst first, with whether it imports Formic and whether it is gated. Show the person the list and the order you will take it in (the shell and shared components first, then pages by how often they are seen), and get a yes before rewriting anything.
2. **Shell before pages.** Wrap the app in one `AppShell` and delete the old layout, sidebar and header components; every page then inherits the rail, the header and the theme switch. Until then keep the app in light mode (no `data-theme="dark"` on `<html>`): a migrated page reads tokens, so in dark mode its text turns unreadable on the old light shell.
3. **Scope a folder.** `npx formicai scope add src/pages` puts it under the gates and the hook (`formicai scope` shows what is checked). One folder at a time: a folder in scope is one you are finishing now.
4. **Migrate each file.** `npx formicai migrate src/pages/Billing.tsx` shows the diff; `--write` applies it and runs `formic_check` on the file. It does the mechanical part (palette classes to tokens, the type and radius scales, shadows, a plain `<button>` to `Button`, an `<input>` under a `<label>` to `Field` + `Input`, lucide icons to `Icon`) and leaves a `formic-todo` comment at every spot it could not decide.
5. **Finish by hand.** Resolve each `formic-todo`: the `<table>` becomes a `DataTable`, the select a `Select`, the toggle a `Switch`, the icon with no twin a name from `IconName`, the button with rich children a `Button` with `icon` / `iconEnd` or an `IconButton`. Keep the routes, state, data calls and behaviour exactly. Run `python3 src/formic/scripts/formic_check.py <file>` until it prints clean, then take the next file.
6. **Gates.** `npx formicai gates` prints clean for everything in scope. Then the next folder, from step 3, until `formicai scope` shows nothing legacy.
7. **Retire the old kit.** `npx formicai doctor` lists what is still installed beside Formic (an icon package, MUI, Chakra, antd, a chart library, another kit's `components/ui` folder, a `tailwind.config` with its own colours) with the command to remove each. When nothing imports them, delete the folder and its CSS and uninstall the packages. A second kit left installed is where the next generic screen comes from.

Report what was converted, what was deleted, what is still legacy, and anything you left with a `formic-ok` reason.

**Asked for one page only?** Build that page on Formic, then say how many files the inventory still lists and offer to migrate them. Never quietly leave the app mixed, and never build the new page on the old kit to match it.
