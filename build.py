#!/usr/bin/env python3
"""Render content/*.md into a static site in out/ (or the directory given).

content/index.md becomes out/index.html and content/NAME.md becomes
out/NAME/index.html, so every page has a clean URL ending in a slash.
static/ is copied as is. sitemap.xml lists every page, and robots.txt
allows everything and points at the sitemap.

An image written ![alt](img/NAME.svg "caption") is inlined as an <svg>
in a <figure>, rather than linked. Two reasons, both about where the site
is served from: Trylobite's httpd answers one connection at a time, so
one request per page beats five, and an inlined SVG takes its colours
from the page's stylesheet, so the illustrations follow light and dark
mode with the text.
"""

import html
import os
import re
import shutil
import sys
from pathlib import Path

import markdown

ROOT = Path(__file__).parent
# Where the site is published, for the canonical and Open Graph URLs, the
# only absolute links it makes. SITE_URL overrides it for a copy elsewhere.
SITE_URL = os.environ.get("SITE_URL", "https://detrytus.eelcowesemann.nl").rstrip("/")
NAV = [
    ("/balanced-ternary/", "Counting in threes"),
    ("/instructions/", "Instructions"),
    ("/detrytus/", "Detrytus"),
    ("/trylobite/", "Trylobite"),
    ("/filesystem/", "Files"),
    ("/try/", "Try it"),
]

# Every page, in the order to read them. The menu is the subset NAV names;
# the deeper pages, reached by links, sit after the page that leads to
# them. The sitemap follows this order, and a page missing from it stops
# the build rather than landing at the end.
READING_ORDER = [
    "/",
    "/balanced-ternary/",
    "/instructions/",
    "/instruction-design/",
    "/instruction-history/",
    "/detrytus/",
    "/trylobite/",
    "/filesystem/",
    "/try/",
]

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Detrytus">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{canonical}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css">{head}
</head>
<body>
<header class="site">
<a class="brand" href="/"><span class="glyphs" aria-hidden="true">+0&minus;</span> Detrytus</a>
<nav>{nav}</nav>
</header>
<main>
{body}
</main>
<footer class="site">
<p>This page was served by <a href="/trylobite/">Trylobite</a>'s web server, running on
<a href="/detrytus/">Detrytus</a>, a computer that counts in threes and exists only as a
program.</p>
<p> Brought to you by <a href="https://www.eelcowesemann.nl/" rel="me author">Eelco</a>.
Text and illustrations are
<a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a>;
<a href="https://github.com/sgaduuw/detrytus-site">the site's source</a> is MIT.</p>
</footer>
</body>
</html>
"""

FRONT = re.compile(r"\A---\n(.*?)\n---\n", re.DOTALL)
IMG = re.compile(r"<p>\s*(<img [^>]*>)\s*</p>|(<img [^>]*>)")
ATTR = re.compile(r'(\w+)="([^"]*)"')
SVG_HEAD = re.compile(r"\A(?:<\?xml[^>]*>\s*)?<svg\b")


def front_matter(text: str) -> tuple[dict[str, str], str]:
    """Split `key: value` lines between --- fences from the Markdown."""
    match = FRONT.match(text)
    if not match:
        sys.exit("every page needs a front matter block with a title")
    meta = {}
    for line in match.group(1).splitlines():
        key, _, value = line.partition(":")
        meta[key.strip()] = value.strip()
    return meta, text[match.end() :]


def inline_svg(match: re.Match) -> str:
    tag = match.group(1) or match.group(2)
    attrs = {k: html.unescape(v) for k, v in ATTR.findall(tag)}
    src = attrs.get("src", "")
    if not src.endswith(".svg"):
        return match.group(0)
    svg = (ROOT / src).read_text(encoding="utf-8").strip()
    if not SVG_HEAD.match(svg):
        sys.exit(f"{src}: not an SVG file")
    alt = html.escape(attrs.get("alt", ""), quote=True)
    svg = SVG_HEAD.sub(f'<svg role="img" aria-label="{alt}"', svg, count=1)
    caption = attrs.get("title")
    figcaption = f"\n<figcaption>{html.escape(caption)}</figcaption>" if caption else ""
    return f'<figure class="illustration">\n{svg}{figcaption}\n</figure>'


def render(path: Path) -> tuple[str, str]:
    """The page's URL path and its HTML."""
    meta, text = front_matter(path.read_text(encoding="utf-8"))
    body = markdown.markdown(text, extensions=["tables", "attr_list", "fenced_code", "md_in_html"])
    body = IMG.sub(inline_svg, body)
    url = "/" if path.stem == "index" else f"/{path.stem}/"
    current = ' aria-current="page"'
    nav = "".join(
        f'<a href="{href}"{current if href == url else ""}>{label}</a>' for href, label in NAV
    )
    # A page's own stylesheet (front matter `stylesheet: URL`) goes in the
    # head, after the site's.
    head = ""
    if sheet := meta.get("stylesheet"):
        head = f'\n<link rel="stylesheet" href="{html.escape(sheet, quote=True)}">'
    page = PAGE.format(
        title=html.escape(meta["title"], quote=True),
        description=html.escape(meta.get("description", ""), quote=True),
        canonical=html.escape(SITE_URL + url, quote=True),
        head=head,
        nav=nav,
        body=body,
    )
    return url, page


def sitemap(urls: list[str]) -> str:
    """Every page's absolute URL, in the sitemaps.org format. No lastmod:
    the image builds without git history, and a guessed date is worse than
    none."""
    urls = sorted(urls, key=READING_ORDER.index)
    entries = "".join(f"<url><loc>{html.escape(SITE_URL + url)}</loc></url>\n" for url in urls)
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{entries}</urlset>\n"
    )


def robots() -> str:
    return f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}/sitemap.xml\n"


def main() -> None:
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "out"
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(ROOT / "static", out)
    urls = []
    for path in sorted((ROOT / "content").glob("*.md")):
        url, page = render(path)
        target = out / url.strip("/") / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page, encoding="utf-8")
        print(f"{url} -> {target.relative_to(out)} ({target.stat().st_size} bytes)")
        urls.append(url)
    if missing := sorted(set(urls) - set(READING_ORDER)):
        sys.exit(f"not in READING_ORDER: {', '.join(missing)}")
    (out / "sitemap.xml").write_text(sitemap(urls), encoding="utf-8")
    (out / "robots.txt").write_text(robots(), encoding="utf-8")


if __name__ == "__main__":
    main()
