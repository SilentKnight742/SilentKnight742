"""Build the portfolio page from content.json.

Usage (from the repository root):
    python3 site/build.py

Reads site/content.json and writes docs/index.html. Only the Python standard
library is used, so there is nothing to install. GitHub Pages serves docs/.

In any text field, ==words== become a highlight.
Each project gets its own page at #<slug>, shown with CSS :target, so the
site needs no JavaScript.
"""

from __future__ import annotations

import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "site" / "content.json"
OUTPUT = ROOT / "docs" / "index.html"

CHART_COLOUR = "e0a100"  # contribution graph colour (hex, no #)


def e(text: str) -> str:
    return escape(text, quote=True)


def rich(text: str) -> str:
    """Escape text, then turn ==words== into <mark>words</mark>."""
    return re.sub(r"==(.+?)==", r"<mark>\1</mark>", e(text))


def ext(url: str) -> str:
    return ' rel="noopener" target="_blank"' if url.startswith("http") else ""


# ---------------------------------------------------------------- icons

LINK_ICONS = {
    "github": '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" fill="currentColor"/>',
    "linkedin": '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 10v6.5M7.5 7.3v.1M11 16.5V10m0 3c0-1.8 1-3 2.6-3S16.5 11 16.5 13v3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    "mail": '<rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    "file": '<path d="M7 3h7l4 4v14H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v4h4M10 12h5M10 16h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
}

GLYPHS = {
    "drones": '<g stroke="FG" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M10 14h8M14 10v8M30 22h8M34 18v8M18 32h8M22 28v8"/></g><path d="M14 14 34 22 22 32" stroke="FG" stroke-width="1.4" stroke-dasharray="2 3" fill="none" opacity=".7"/>',
    "sun": '<circle cx="24" cy="24" r="7" fill="FG"/><g stroke="FG" stroke-width="2.4" stroke-linecap="round"><path d="M24 9v4M24 35v4M9 24h4M35 24h4M13.4 13.4l2.8 2.8M31.8 31.8l2.8 2.8M13.4 34.6l2.8-2.8M31.8 16.2l2.8-2.8"/></g>',
    "wave": '<g stroke="FG" stroke-width="3" stroke-linecap="round"><path d="M12 21v6M18 16v16M24 12v24M30 17v14M36 21v6"/></g>',
    "drop": '<path d="M24 10c5 7 9 12 9 17a9 9 0 0 1-18 0c0-5 4-10 9-17z" fill="FG"/><path d="M19 28a5 5 0 0 0 5 5" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/>',
    "eye": '<path d="M9 24s6-9 15-9 15 9 15 9-6 9-15 9-15-9-15-9z" fill="none" stroke="FG" stroke-width="2.4"/><circle cx="24" cy="24" r="4.5" fill="FG"/>',
    "nodes": '<g fill="FG"><circle cx="14" cy="16" r="4"/><circle cx="34" cy="14" r="4"/><circle cx="24" cy="33" r="4"/></g><path d="M14 16 34 14 24 33z" fill="none" stroke="FG" stroke-width="1.8"/>',
}


def link_icon(name: str) -> str:
    return f'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{LINK_ICONS[name]}</svg>'


def tile(icon: dict, size: int) -> str:
    glyph = GLYPHS[icon["glyph"]].replace("FG", icon["fg"])
    return (
        f'<svg class="tile" viewBox="0 0 48 48" width="{size}" height="{size}" aria-hidden="true">'
        f'<rect width="48" height="48" rx="11" fill="{icon["bg"]}"/>{glyph}</svg>'
    )


# ---------------------------------------------------------------- page parts

def label(text: str, aside: str = "") -> str:
    aside_html = f'<span class="aside">{e(aside)}</span>' if aside else ""
    return f'<div class="label"><span><span class="slash">//</span>{rich(text)}</span>{aside_html}</div>'


def project_row(p: dict) -> str:
    badges = "".join(f'<span class="chip">{e(b)}</span>' for b in p["badges"])
    return f"""<li><a class="row" href="#{e(p["slug"])}">
  {tile(p["icon"], 48)}
  <span class="row-text">
    <span class="row-head"><span class="row-name">{e(p["name"])}</span>{badges}</span>
    <span class="row-desc">{rich(p["short"])}</span>
  </span>
  <span class="arrow" aria-hidden="true">→</span>
</a></li>"""


def project_page(p: dict) -> str:
    body = "".join(f"<p>{rich(x)}</p>" for x in p["body"])
    hl = "".join(f"<li>{rich(x)}</li>" for x in p["highlights"])
    links = "".join(
        f'<a class="btn {"dark" if i == 0 else "light"}" href="{e(l["url"])}"{ext(l["url"])}>{e(l["label"])} ↗</a>'
        for i, l in enumerate(p["links"])
    )
    return f"""<article class="detail" id="{e(p["slug"])}" aria-labelledby="{e(p["slug"])}-h">
  <a class="back" href="#projects">← Back</a>
  <div class="detail-head">
    {tile(p["icon"], 64)}
    <div>
      <h1 id="{e(p["slug"])}-h">{e(p["name"])}</h1>
      <p class="mono">{e(p["kind"])}</p>
    </div>
  </div>
  <p class="lead">{rich(p["lead"])}</p>
  {body}
  <p class="mono small">Highlights</p>
  <ul class="lines">{hl}</ul>
  <p class="built"><strong>Built with</strong> {e(p["stack"])}</p>
  <div class="actions">{links}</div>
</article>"""


# ---------------------------------------------------------------- hero squares
# A decorative grid in the style of a GitHub contribution graph. It is not real
# data: squares light up in a wave and settle into the initials.

LETTERS = {
    "A": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "C": [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
}
GRID_COLS = 25


def squares(initials: str) -> str:
    rows = ["" for _ in range(7)]
    for i, ch in enumerate(initials.upper()):
        if ch not in LETTERS:
            raise SystemExit(f"No square-font glyph for {ch!r}; add it to LETTERS in build.py")
        for r in range(7):
            rows[r] += ("." if i else "") + LETTERS[ch][r]
    width = len(rows[0])
    left = (GRID_COLS - width) // 2
    cells = []
    seed = 7
    for col in range(GRID_COLS):  # column-major, like GitHub's weeks
        for r in range(7):
            seed = (seed * 1103515245 + 12345) % 2**31
            peak = 1 + seed % 3
            on = 0 <= col - left < width and rows[r][col - left] == "#"
            delay = col * 55 + r * 35
            cls = "on" if on else f"p{peak}"
            cells.append(f'<i class="{cls}" style="--d:{delay}ms"></i>')
    label = f"The initials {initials} drawn in green squares"
    return (f'<div class="squares" role="img" aria-label="{e(label)}">'
            + "".join(cells) + "</div>")


def render(c: dict) -> str:
    chips = "".join(f'<span class="chip">{e(x)}</span>' for x in c["chips"])
    icons = "".join(
        f'<a class="icon-btn" href="{e(l["url"])}"{ext(l["url"])} aria-label="{e(l["label"])}" title="{e(l["label"])}">{link_icon(l["icon"])}</a>'
        for l in c["links"]
    )
    rows = "\n".join(project_row(p) for p in c["projects"])
    pages = "\n".join(project_page(p) for p in c["projects"])
    exp = "".join(
        f'<li><div class="line-head"><span class="line-title">{e(x["title"])}</span><span class="mono small">{e(x["dates"])}</span></div><p>{e(x["line"])}</p></li>'
        for x in c["experience"]
    )
    earlier = "".join(
        f'<li><div class="line-head"><span class="line-title">{e(x["title"])}</span><span class="mono small">{e(x["meta"])}</span></div><p>{e(x["text"])}</p></li>'
        for x in c["earlier"]
    )
    extras = "".join(
        f'<li><div class="line-head"><span class="line-title">{e(x["title"])}</span><span class="mono small">{e(x["meta"])}</span></div></li>'
        for x in c["extras"]
    )
    user = e(c["github_user"])
    title = f'{e(c["name"])}'
    desc = e(re.sub(r"==", "", c["tagline"]))

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
</head>
<body>
<nav class="pill" aria-label="Primary">
  <a class="pill-name" href="#top">{e(c["name"])}</a>
  <a href="#projects">Projects</a>
  <a href="#experience">Experience</a>
  <a href="{e(c["contact_url"])}">Contact</a>
</nav>

<div class="home" id="top">
<header class="hero">
  <div class="hero-inner">
    {squares(c["initials"])}
    <p class="hero-line"><span class="prompt">$</span> {e(c["hero_line"])}<span class="cursor" aria-hidden="true"></span></p>
    <div class="actions center">
      <a class="btn dark" href="{e(c["contact_url"])}">Let's chat</a>
      <a class="btn light" href="#info">+ Information</a>
    </div>
  </div>
  <a class="scroll" href="#info">Scroll ↓</a>
</header>

<main class="sheet" id="info">
  <div class="grip" aria-hidden="true"></div>
  <section class="profile">
    <div class="avatar">
      <span>{e(c["initials"])}</span>
      <img src="{e(c["avatar"])}" alt="{e(c["name"])}" width="132" height="132" onerror="this.remove()">
    </div>
    <div>
      <h1>{e(c["name"])}</h1>
      <p class="tagline">{rich(c["tagline"])}</p>
      <p class="bio">{rich(c["bio"])}</p>
      <p class="mono">{e(c["where"])}</p>
      <div class="chips">{chips}</div>
      <div class="icons">{icons}</div>
    </div>
  </section>

  <figure class="graph">
    <img src="https://ghchart.rshah.org/{CHART_COLOUR}/{user}" alt="GitHub contributions in the last year" loading="lazy" onerror="this.closest('figure').remove()">
    <figcaption class="mono small">GitHub contributions in the last year</figcaption>
  </figure>

  <section id="projects" aria-label="Projects">
    {label("Things I've ==built==")}
    <ul class="rows">
{rows}
    </ul>
  </section>

  <section id="experience" aria-label="Experience">
    {label("Experience", "Latest first")}
    <ul class="lines">{exp}</ul>
  </section>

  <section aria-label="Earlier work">
    {label("Earlier work", "Before 2024")}
    <ul class="lines">{earlier}</ul>
  </section>

  <section aria-label="Beyond code">
    {label("Beyond code", "A few favourites")}
    <ul class="lines">{extras}</ul>
  </section>

  <footer class="foot">
    <p>Say hello at <a href="{e(c["contact_url"])}">{e(c["contact_url"].removeprefix("mailto:"))}</a></p>
  </footer>
</main>
</div>

{pages}
</body>
</html>
"""


def main() -> None:
    content = json.loads(CONTENT.read_text(encoding="utf-8"))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(render(content), encoding="utf-8")
    print(f"wrote {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
