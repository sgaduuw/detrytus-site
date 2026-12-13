# detrytus-site

The website about [Detrytus](https://github.com/sgaduuw/detrytus), a
balanced-ternary computer, and [Trylobite](https://github.com/sgaduuw/trylobite),
the operating system written for it. It is written to be
read in order (the menu's, with a few deeper pages reached by links
from the page before them), starting from an illustrated introduction to
balanced ternary, by readers with no maths or computing background.

The site is served by Trylobite itself: its `httpd`, on a Detrytus
emulator, behind a caching proxy.

## Layout

| Path | Contents |
|------|----------|
| `tests/` | checks on the built site (`make test`) |
| `content/` | the pages, in Markdown: `index.md` is `/`, `NAME.md` is `/NAME/`; every page is listed in `READING_ORDER` in `build.py` |
| `img/` | the illustrations, SVG, inlined into the pages at build time |
| `examples/` | the Detrytus program the Instructions page links to |
| `static/` | copied as is: the stylesheet, the switches' script and the favicon |
| `build.py` | renders `content/` into `out/`, with `sitemap.xml` and `robots.txt` |
| `Makefile` | builds the site, a Trylobite disk serving it, and boots that disk |
| `Dockerfile`, `entrypoint.sh` | the container image that serves the site (see Container) |
| `trylobite.rev` | the Trylobite commit the image's disk is built from |
| `detrytus-wasm.rev` | the Detrytus commit the `/try/` page's WebAssembly module is built from |

## Building

You need [uv](https://docs.astral.sh/uv/). For the disk, also a Trylobite
checkout next to this one (or `TRYLOBITE=path`) and what its README asks
for, including the `detrytus` emulator. `make test` also needs Node.

```sh
make            # out/
make disk       # site.img: trylobite with httpd serving out/
make run        # boot it; the site is on http://localhost:8080/
```

`make try` builds what the `/try/` page boots in the reader's browser:
Detrytus's WebAssembly module (from a Detrytus checkout next to this one,
or `DETRYTUS_SRC=path`; needs `rustup target add wasm32-unknown-unknown`)
and a Trylobite disk, both gzipped, in `static/try/`. They are build
output, not in git. Without them the page shows but cannot boot.

`make run` keeps the console attached. `exit` at the Trylobite prompt, or
Ctrl-], stops the machine.

## Container

The `Dockerfile` builds an image that boots the site's disk and serves it
on container port 80: Detrytus, `site.img` and `entrypoint.sh`, on Debian
slim, for linux/amd64. Its build stage makes the disk as `make disk` does,
from the Trylobite commit in `trylobite.rev`, with the Detrytus that
commit's own `detrytus.rev` names, so the two always match. To move to a
newer Trylobite, put its commit in `trylobite.rev`, check `make disk` and
`make run` against a checkout at that commit, and commit the change.

The `/try/` page's WebAssembly module comes from the Detrytus commit in
`detrytus-wasm.rev`, on its own: it runs in the reader's browser and only
boots Trylobite's disk, so it need not match the Detrytus that serves the
site. The image runs `make try` before `make disk`, so both of the page's
files are on the disk.

`.github/workflows/image.yml` builds it for every pull request and, on a
push to main, publishes it as `ghcr.io/sgaduuw/detrytus-site`, tagged
`latest` and with the short commit sha.

`.github/workflows/follow.yml` keeps both revs at upstream `main`. Daily,
by hand, or on a `repository_dispatch` of type `upstream`, it points
`trylobite.rev` at Trylobite's `main` and `detrytus-wasm.rev` at Detrytus's
`main`, and when either moved, commits that to `main` and starts the image
build. The Detrytus that serves the site still moves only when Trylobite
pins a new one. To hold the site at a commit, disable the workflow.

```sh
docker build -t detrytus-site .
docker run --init -p 8080:80 detrytus-site    # http://localhost:8080/
```

The entrypoint does three things that are not obvious:

- It boots a fresh copy of the image's disk at every start, so a restart
  always runs the same known disk. The machine writes to its disk (access
  times, at least); a restart forgets that.
- It keeps the console's input open. Trylobite starts a shell on the
  console, and that shell exits at end of input, which powers the machine
  off. A container's stdin is `/dev/null`, so Detrytus reads a FIFO that
  never ends instead. The console's output is the container's log.
- It relays port 80 to Detrytus with socat. Detrytus' `--forward` listens
  on 127.0.0.1 only, which a published port does not reach. If the relay
  ends, the machine is stopped too, so the container exits.

Run it with an init (`--init`, or `RunInit=true` in a quadlet): Detrytus
has no SIGTERM handler, so as PID 1 it would ignore a stop and wait for
the kill.

## Writing

- Illustrate wherever there is a good reason: a structure, a layout, a
  sequence or a comparison that a reader would otherwise have to hold in
  their head. Pictures often say what words struggle to. There is no
  quota, and no decoration either.
- An image written `![alt](img/NAME.svg "caption")` is inlined, not linked:
  Trylobite's httpd answers one connection at a time, so a page is one
  request, and an inlined SVG takes its colours from the stylesheet, so it
  follows dark mode. Give every illustration a full `alt` that says what
  the picture shows.
- Draw with the classes in `static/style.css` (`ink`, `muted`, `plus`,
  `minus`, `zero`, `panel`, `line`, ...), never with fixed colours. `plus`
  is +1, `minus` is −1, `zero` is 0, on every page.
- Trits are written `+`, `0` and `−` (the minus sign, U+2212), matching
  Detrytus's `docs/isa.md`.
- Links between pages are root-relative (`/detrytus/`), so the site works
  under any host name. The one exception is each page's canonical and Open
  Graph URL, which `build.py` makes from `SITE_URL` (by default
  `https://detrytus.eelcowesemann.nl`).
- End a page with a "Where to go next" block (`<div class="next">`) that
  leads on through the site, `/try/` included, after any "Read more" links
  to the repositories.
- A page that needs its own stylesheet names it in its front matter
  (`stylesheet: URL`), so it lands in the page's `<head>`.
- No em dashes.

## License

The content (the text in `content/`, the illustrations in `img/` and
`static/favicon.svg`, and the pages built from them) is
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), see
[`LICENSE-CONTENT`](LICENSE-CONTENT). The code (`build.py`, the
`Makefile`, `static/style.css`) is MIT, see [`LICENSE`](LICENSE).
