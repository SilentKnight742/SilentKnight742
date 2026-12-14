# Portfolio site

The portfolio page is plain HTML and CSS, served by GitHub Pages from `docs/`.
It needs no JavaScript: each project opens as its own page at `#<slug>`.

- `site/content.json` holds all the text: the hero line under the squares, profile, projects,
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

The hero is a decorative grid in the style of a GitHub contribution graph, not
real data. It draws `initials` from content.json; `build.py` has square-font
glyphs for A and C in `LETTERS`, so add a 5x7 glyph there to change them.
