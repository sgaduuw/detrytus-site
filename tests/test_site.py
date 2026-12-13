"""Checks on the built site, out/. `make test` builds it first."""

import re
import unittest
from functools import cache
from html.parser import HTMLParser
from pathlib import Path

OUT = Path(__file__).parent.parent / "out"
# Elements that never have an end tag, so never hold text.
VOID = {"area", "base", "br", "col", "hr", "img", "input", "link", "meta", "source", "wbr"}
LITERAL = {"code", "pre", "script", "style"}
# The menu, in reading order.
MENU = [
    "/balanced-ternary/",
    "/instructions/",
    "/detrytus/",
    "/trylobite/",
    "/filesystem/",
    "/try/",
]
# Every page, in the order to read them: the menu's pages, with the deeper
# pages that are reached by links placed after the page that leads to them.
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
SPOKEN_META = {"description", "og:title", "og:description", "og:site_name"}


class Page(HTMLParser):
    """What the checks need to know about one page."""

    def __init__(self, text: str):
        super().__init__()
        self.links: list[str] = []
        self.menu: list[str] = []  # the links in <nav>
        self.body_links: list[str] = []  # the links in <main>
        self.ids: set[str] = set()
        self.prose = ""  # what a reader meets that is not literal code
        self._open: list[str] = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag not in VOID:
            self._open.append(tag)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        for name in ("href", "src"):
            if name in attrs:
                self.links.append(attrs[name])
        if tag == "a" and "href" in attrs:
            if "nav" in self._open:
                self.menu.append(attrs["href"])
            if "main" in self._open:
                self.body_links.append(attrs["href"])
        self.prose += f" {attrs.get('aria-label') or ''} "
        if SPOKEN_META & {attrs.get("name"), attrs.get("property")}:
            self.prose += f" {attrs['content']} "

    def handle_startendtag(self, tag, attrs):  # <path/>, in the inlined SVGs
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self._open.pop()

    def handle_endtag(self, tag):
        while self._open and self._open.pop() != tag:
            pass

    def handle_data(self, data):
        if not LITERAL & set(self._open):
            self.prose += data


@cache
def pages() -> dict[str, Page]:
    found = {}
    for path in sorted(OUT.rglob("index.html")):
        where = path.parent.relative_to(OUT).as_posix()
        url = "/" if where == "." else f"/{where}/"
        found[url] = Page(path.read_text(encoding="utf-8"))
    return found


class Site(unittest.TestCase):
    def test_internal_links_resolve(self):
        for url, page in pages().items():
            for link in page.links:
                if link.startswith("#"):
                    link = url + link
                if not link.startswith("/"):
                    continue
                path, _, anchor = link.partition("#")
                target = OUT / path.lstrip("/")
                if path.endswith("/"):
                    target /= "index.html"
                self.assertTrue(target.is_file(), f"{url}: {link}")
                if anchor:
                    self.assertIn(anchor, pages()[path].ids, f"{url}: {link}")

    def test_names_are_capitalised(self):
        for url, page in pages().items():
            found = re.findall(r".{0,30}\b(?:detrytus|trylobite)\b.{0,30}", page.prose)
            self.assertEqual(found, [], url)

    def test_menu(self):
        for url, page in pages().items():
            self.assertEqual(page.menu, MENU, url)

    def test_sitemap_order(self):
        sitemap = (OUT / "sitemap.xml").read_text(encoding="utf-8")
        locs = re.findall(r"<loc>https?://[^/]+([^<]*)</loc>", sitemap)
        self.assertEqual(locs, READING_ORDER)

    def test_every_page_is_reachable_from_home(self):
        reached, todo = {"/"}, ["/"]
        while todo:
            for link in pages()[todo.pop()].body_links:
                path = link.partition("#")[0]
                if path.startswith("/") and path in pages() and path not in reached:
                    reached.add(path)
                    todo.append(path)
        self.assertEqual(reached, set(pages()))

    def test_chain(self):
        """The deeper pages lead on from the page before them."""
        self.assertIn("/instruction-design/", pages()["/instructions/"].body_links)
        self.assertIn("/instruction-history/", pages()["/instruction-design/"].body_links)
        self.assertIn("/detrytus/", pages()["/instruction-history/"].body_links)

    def test_home_leads_to_every_page(self):
        self.assertLessEqual(set(MENU), set(pages()["/"].body_links))

    def test_toy_is_hidden_until_the_script_runs(self):
        html = (OUT / "balanced-ternary/index.html").read_text(encoding="utf-8")
        self.assertRegex(html, r'<div class="trits"[^>]*data-counter[^>]*\bhidden\b')
        self.assertIn(".trits[hidden]", (OUT / "style.css").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
