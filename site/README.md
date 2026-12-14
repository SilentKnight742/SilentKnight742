# Portfolio site

The portfolio page is plain HTML and CSS, served by GitHub Pages from `docs/`.
Projects need no JavaScript: each one opens as its own page at `#<slug>`. The only
script is the opening animation in `docs/hero.js`.

- `site/content.json` holds all the text: profile, projects,
  experience, earlier work and interests. Wrap words in `==double equals==` to
  highlight them.
- `site/build.py` turns that file into `docs/index.html` (Python standard library only).
- `docs/style.css` holds the design. The highlight colour is `--mark` at the top.

To change the page, edit `site/content.json`, then run:

```bash
python3 site/build.py
```

and commit both files. A check on every pull request fails if `docs/index.html`
was not rebuilt after a content change.

To add a project, copy one entry in the `projects` list, give it a new `slug`,
and pick an icon `glyph` from the list in `site/build.py`.

The opening is `docs/hero.js`: a group of rounded green squares on black, in the
style of a contribution graph (not real data), that changes, with the light stepping through the grid cell by cell, into
a PC, a drone, a rocket and a game controller, in that order, in a loop. Each
picture in `SHAPES` is drawn with simple geometry; squares on an edge are partly
filled, so the pictures stay clean with big squares at any screen size.
