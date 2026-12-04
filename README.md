# detrytus-site

The website about [detrytus](https://github.com/sgaduuw/detrytus), a
balanced-ternary computer, and [trylobite](https://github.com/sgaduuw/trylobite),
the operating system written for it. Its front page is an illustrated
introduction to balanced ternary for readers with no maths or computing
background.

The site is served by trylobite itself: its `httpd`, on a detrytus
emulator, behind a caching proxy.

## Layout

| Path | Contents |
|------|----------|
| `content/` | the pages, in Markdown: `index.md` is `/`, `NAME.md` is `/NAME/` |
| `img/` | the illustrations, SVG, inlined into the pages at build time |
| `static/` | copied as is: the stylesheet and the favicon |
| `build.py` | renders `content/` into `out/` |
| `Makefile` | builds the site, a trylobite disk serving it, and boots that disk |

## Building

You need [uv](https://docs.astral.sh/uv/). For the disk, also a trylobite
checkout next to this one (or `TRYLOBITE=path`) and what its README asks
for, including the `detrytus` emulator.

```sh
make            # out/
make disk       # site.img: trylobite with httpd serving out/
make run        # boot it; the site is on http://localhost:8080/
```

`make run` keeps the console attached. `exit` at the trylobite prompt, or
Ctrl-], stops the machine.

## Writing

- An image written `![alt](img/NAME.svg "caption")` is inlined, not linked:
  trylobite's httpd answers one connection at a time, so a page is one
  request, and an inlined SVG takes its colours from the stylesheet, so it
  follows dark mode. Give every illustration a full `alt` that says what
  the picture shows.
- Draw with the classes in `static/style.css` (`ink`, `muted`, `plus`,
  `minus`, `zero`, `panel`, `line`, ...), never with fixed colours. `plus`
  is +1, `minus` is −1, `zero` is 0, on every page.
- Trits are written `+`, `0` and `−` (the minus sign, U+2212), matching
  detrytus's `docs/isa.md`.
- Links between pages are root-relative (`/detrytus/`), so the site works
  under any host name.
- No em dashes.

## License

The content (the text in `content/`, the illustrations in `img/` and
`static/favicon.svg`, and the pages built from them) is
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), see
[`LICENSE-CONTENT`](LICENSE-CONTENT). The code (`build.py`, the
`Makefile`, `static/style.css`) is MIT, see [`LICENSE`](LICENSE).
