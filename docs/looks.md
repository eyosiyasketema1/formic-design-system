# Adding a subject or a reference to the looks

For whoever works on Formic; an app never needs this. `scripts/pick_look.py` chooses from `guides/looks.json`, so a new subject or a set of reference pictures changes that file and no rule.

- A category holds two directions or more; ten pictures should give four. Group them by what leads the screen and write one direction per group: `opening`, `lead`, `menus`, `moods`, `accents`, `corners`, `fonts`. Set `from` to `pictures`.
- Give five fonts or more, and five accents or more with never two of one colour family: two blues are one colour to a person. The app's name picks one of each, so a short or lopsided list makes two apps look alike.
- What the pictures taught beyond that goes in `guides/references/<category>.md`, one page: the shapes, never a layout, name or logo.
- Then measure: two apps of one category should share four or more of the five traits (accent, ground, pattern, menu, font) in fewer than one pair in twenty. Two accents of one family should meet in no more than one pair in four.
