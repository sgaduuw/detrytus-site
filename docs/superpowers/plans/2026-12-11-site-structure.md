# Site Structure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the site a real home page, a gentle reading path, an Instructions page and a ternary counter toy.

**Architecture:** Pages stay Markdown rendered by `build.py`. One small script, `static/trits.js`, drives both the home page's switches and the tutorial's counter; its arithmetic is pure functions, tested with Node. A stdlib test suite reads the built `out/` and checks links, names and the menu.

**Tech Stack:** Python 3.12+ with Markdown (uv), plain HTML/CSS/JS, `unittest`, `node --test`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-11-site-structure-design.md`

## Global Constraints

- Menu: Counting in threes `/balanced-ternary/`, Instructions `/instructions/`, Detrytus `/detrytus/`, Trylobite `/trylobite/`, Files `/filesystem/`, Try it `/try/`. The logo links to `/`.
- **Terms:** no page uses a technical term that it or an earlier page in the menu has not explained. Exempt: "If you know Unix", "If you know processors", install steps, "Read more", the `/try/` command list. The home page and footer may name things, in everyday words.
- **Names:** Detrytus and Trylobite are capitalised wherever they are names. Lowercase only in commands, code and URLs.
- Minus is `−` (U+2212) in visible text. No em dashes.
- The palette, typefaces and page width do not change. Colours come from the tokens in `static/style.css`.
- No redirects, no new dependencies, no extra requests beyond one `/trits.js`.
- Commit after each task. Push and open a pull request only where a step says so, checking the PR's state before any later push. Nothing is run on coruscant.

## Review Focus

- **JavaScript off:** the toy must not show; a CSS `display` rule must not defeat its `hidden` attribute. (Task 4)
- **Reload or Back after flipping:** browsers restore form values, so the switches and the total must not disagree. (Task 3)
- **Flipping zero:** JavaScript's `-0` must never be shown or stored. (Task 3)
- **Flipping or stepping while Count runs:** counting stops, and the reader's change stands. (Task 4)
- **A 320px phone:** neither the switches nor the six-item menu may cause sideways scrolling. (Tasks 2, 3)

## Files

| File | Role | Tasks |
|---|---|---|
| `tests/test_site.py` | checks the built `out/` | 1, 2, 4, 6 |
| `static/trits.js`, `tests/trits.test.js` | the switches and counter; their tests | 3, 4 |
| `content/index.md` | the home page | 2, 3 |
| `content/balanced-ternary.md` | the moved tutorial | 2, 4 |
| `content/instructions.md`, `examples/guess.s`, `img/three-way.svg` | the Instructions page | 6 |
| `img/seven.svg` | the home switches without JavaScript | 3 |
| `img/request.svg` | how a page reaches the reader | 8 |
| `build.py`, `static/style.css`, `Makefile`, `README.md` | menu, template, styles, `make test`, file table | 1 to 4, 6 |

---

## Pull request 1: structure (branch `docs/site-structure`, with the spec and this plan)

### Task 1: The site checker, and capitalised names

**Files:** Create `tests/test_site.py`. Modify `Makefile`, `README.md`, `build.py`, `content/*.md`.

**Interfaces:**
- Produces: `make test`, which builds `out/` and then runs `uv run python -m unittest discover tests`. `tests/test_site.py` has `class Page` (an `html.parser.HTMLParser`) with `links: list[str]`, `ids: set[str]`, `prose: str`, and `pages() -> dict[str, Page]` keyed by URL path.

- [ ] **Step 1: Write the failing tests**

`Page.prose` is the text a reader meets outside `<code>`, `<pre>`, `<script>` and `<style>`, plus `aria-label` and the `content` of `description`, `og:title`, `og:description` and `og:site_name`.

```python
def test_internal_links_resolve(self):
    for url, page in pages().items():
        for link in page.links:          # href and src, resolved against url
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
```

- [ ] **Step 2: Run `make test`.** Expected: `test_names_are_capitalised` fails on all five pages; links pass.
- [ ] **Step 3: Capitalise the names** in every page, in `build.py`'s template, logo, `og:site_name` and menu, and in the README's prose. Repository links read "Detrytus repository". Reword the footer's first paragraph to: "This page was served by Trylobite's web server, running on Detrytus, a computer that counts in threes and exists only as a program." (both names linked as now).
- [ ] **Step 4: Run `make test` and `make check`.** Expected: all pass.
- [ ] **Step 5: Commit** "Capitalise Detrytus and Trylobite; check the built site".

### Task 2: The home page, and the tutorial on its own page

**Files:** `git mv content/index.md content/balanced-ternary.md`. Create `content/index.md`. Modify `build.py`, `static/style.css`, `content/{detrytus,trylobite,filesystem,try}.md`, `tests/test_site.py`.

**Interfaces:**
- Consumes: `pages()` from Task 1.
- Produces: `/` containing `<div class="trits" data-start="7">` (empty until Task 3) and `<ol class="stack">`. Menu without Instructions, which Task 6 adds.

- [ ] **Step 1: Write the failing tests**

```python
MENU = ["/balanced-ternary/", "/detrytus/", "/trylobite/", "/filesystem/", "/try/"]

def test_menu(self):          # the hrefs inside <nav>, in order, on every page
    for url, page in pages().items():
        self.assertEqual(page.menu, MENU, url)

def test_sitemap_order(self):
    locs = re.findall(r"<loc>https?://[^/]+([^<]*)</loc>", (OUT / "sitemap.xml").read_text())
    self.assertEqual(locs, ["/", *MENU])

def test_home_leads_to_every_page(self):
    self.assertLessEqual(set(MENU), set(pages()["/"].body_links))   # links in <main>
```

- [ ] **Step 2: Run `make test`.** Expected: the three fail.
- [ ] **Step 3: Move the tutorial.** Keep its title and description. Remove "which is what sent you this page" and the rest of the pitch, so "Has anyone built one?" ends on "a program that pretends to be the machine, so it runs on an ordinary laptop." Change "put the 3 in beside it" to "put the 3 beside it". Its next cards: Detrytus, Try it. Point the four tutorial links in the other pages at `/balanced-ternary/`.
- [ ] **Step 4: Write the home page.** Title "Detrytus and Trylobite: a ternary computer and its operating system". Copy, exactly:

  > # The computer that sent you this page counts in threes.
  >
  > Nobody has built one. It is a program that pretends to be the machine, with an operating system of its own.

  Then the switches' `div`; then a button-styled link "Boot it in your browser" to `/try/` and a plain link "How counting in threes works" to `/balanced-ternary/`; then "How it fits together", the stack, top to bottom: Files, "how they survive a power cut"; Trylobite, "the operating system"; Detrytus, "the machine, and the instructions it follows"; Counting in threes, "the numbers underneath", marked "start here". Each row is one link, full width, resting on the next with no gap. No other sections.
- [ ] **Step 5: Fix the sitemap's order** in `build.py`: `/` first, then the menu's order.
- [ ] **Step 6: Run `make test` and `make check`.** Expected: pass. At 320px wide, neither `/` nor `/detrytus/` scrolls sideways.
- [ ] **Step 7: Commit** "A home page, and the tutorial on its own page".

### Task 3: The switches

**Files:** Create `static/trits.js`, `tests/trits.test.js`, `img/seven.svg`. Modify `content/index.md`, `static/style.css`, `Makefile` (`make test` also runs `node --test tests/*.test.js`).

**Interfaces:**
- Produces, as globals in the page and as `module.exports` under Node (guard on `typeof module`). Trits are `-1 | 0 | 1`, heaviest first.
  - `toTrits(n, places = 4): number[]`
  - `total(trits): number`
  - `flip(trits): number[]`
  - `step(n, by, places = 4): number`, which rolls over
  - `sumText(trits): string`
  - `mount(element)`: turns a `.trits` element into the widget. Runs on every `.trits` at load, only when `document` exists.

- [ ] **Step 1: Write the failing tests**

```js
test("every number from -40 to 40 survives the round trip", () => {
  for (let n = -40; n <= 40; n++) assert.equal(total(toTrits(n)), n);
});
test("seven", () => assert.deepEqual(toTrits(7), [0, 1, -1, 1]));
test("flipping negates, and never makes -0", () => {
  assert.deepEqual(flip([0, 1, -1, 1]), [0, -1, 1, -1]);
  assert.ok(flip([0, 0, 0, 0]).every((t) => Object.is(t, 0)));
});
test("rolls over both ways", () => {
  assert.equal(step(40, 1), -40);
  assert.equal(step(-40, -1), 40);
});
test("sums", () => {
  assert.equal(sumText([0, 1, -1, 1]), "9 − 3 + 1");
  assert.equal(sumText([0, -1, 1, 0]), "−9 + 3");
  assert.equal(sumText([0, 0, 0, 0]), "0");
});
```

- [ ] **Step 2: Run `make test`.** Expected: fails, no `trits.js`.
- [ ] **Step 3: Write the functions.** Run `make test`; expected: pass.
- [ ] **Step 4: Write `mount`.** Each switch is a vertical `<input type="range" min="-1" max="1" step="1" autocomplete="off">`, which brings keyboard, touch and screen reader support. `aria-label` "27s place" and so on; `aria-valuetext` "minus", "zero" or "plus". Set every `value` from `data-start` on mount and again on `pageshow`. Beside them an `<output>` shows `= 7`. The knob takes `--plus`, `--zero` or `--minus`, and the trit's sign is written under it, so colour is not the only cue. No transitions.
- [ ] **Step 5: Draw `img/seven.svg`**, four switches set to 0, +, −, + under 27, 9, 3, 1, ending "= 7", in the style of `img/switches.svg`. It goes inside the home page's `.trits` `div` as the content `mount` replaces.
- [ ] **Step 6: Check in the browser:** flip by mouse and by arrow keys; visible focus; reload after flipping returns to 7; JavaScript off shows the drawing; 320px wide; light and dark. No console errors.
- [ ] **Step 7: Commit** "Home page switches you can flip".

### Task 4: The counter toy

**Files:** Modify `static/trits.js`, `tests/trits.test.js`, `tests/test_site.py`, `content/balanced-ternary.md`, `static/style.css`.

**Interfaces:**
- Consumes: `mount`, `step`, `flip`, `sumText` from Task 3.
- Produces: `<div class="trits" data-start="7" data-counter hidden></div>`. `mount` clears `hidden` and, with `data-counter`, adds the sum and the buttons `−1`, `+1`, `Count`, `Flip all`.

- [ ] **Step 1: Write the failing test**

```python
def test_toy_is_hidden_until_the_script_runs(self):
    html = (OUT / "balanced-ternary/index.html").read_text()
    self.assertRegex(html, r'<div class="trits"[^>]*data-counter[^>]*\bhidden\b')
    self.assertIn(".trits[hidden]", (OUT / "style.css").read_text())
```

- [ ] **Step 2: Run `make test`.** Expected: that test fails.
- [ ] **Step 3: Add the toy** at the end of "Negative numbers for free", after a sentence inviting the reader to try it and to press Count at 40, and `.trits[hidden] { display: none; }`.
- [ ] **Step 4: Write the buttons.** Count steps by +1 every 600 ms and its label becomes "Stop". Any other button, or a flipped switch, stops it first and then does its own job. While it runs the `<output>` has `aria-live="off"`; on stopping it becomes `polite` and its text is written again.
- [ ] **Step 5: Check in the browser:** +1 from 4 shows `+ − −`; Count from 39 passes 40 to −40; flipping during Count stops it and keeps the flip; Flip all on 7 gives −7 and on 0 shows 0; JavaScript off shows nothing; by keyboard alone; 320px wide. Run `make test`.
- [ ] **Step 6: Commit** "A ternary counter in the tutorial".

### Task 5: Verify and open pull request 1

- [ ] **Step 1:** Read all pages once against the terms and names rules; for `/detrytus/` and `/trylobite/`, only the names rule, as later tasks rewrite them.
- [ ] **Step 2:** `make disk`, boot it, and fetch every URL in the sitemap plus `/trits.js` and `/style.css`. Expected: all 200, byte-identical to `out/`.
- [ ] **Step 3:** Push and open the pull request.

---

## Pull request 2: Instructions (branch `feat/instructions`, from `main` once 1 is merged)

### Task 6: The Instructions page

**Files:** Create `content/instructions.md`, `examples/guess.s`, `img/three-way.svg`. Modify `build.py`, `tests/test_site.py`, the tutorial's and home page's links.

**Interfaces:**
- Consumes: `MENU` and the checker.
- Produces: `/instructions/`, with the heading anchors `choice` and `threes` for Task 7 to link to.

- [ ] **Step 1:** Put `/instructions/` second in the test's `MENU`. Run `make test`; expected: fails.
- [ ] **Step 2: Write `examples/guess.s`,** a whole program in which the machine looks for a secret number from −13 to 13 by halving, printing `higher`, `lower` or `found` after each guess. It must contain, verbatim, the pair the page shows:

```
cmp   t0, a0, a1        # a0 the guess, a1 the secret: -, 0 or +
br3   t0, higher, lower # - too low, + too high; 0 carries on: found it
```

  Run it on the Detrytus that `detrytus-wasm.rev` pins, with secrets −13, 0, 5 and 13. Expected: each run ends with `found` and powers off.
- [ ] **Step 3: Write the page.** Title "How a ternary computer follows instructions". The spec's seven sections, in its order. Facts to keep right: 27 registers numbered −13 to +13, number 0 always zero; each instruction is one 27-trit word; `hello.s` prints by storing characters at a negative address, which is the console. Copy `hello.s` from the pinned Detrytus and run it. No opcode numbers or version numbers.
- [ ] **Step 4:** Draw `img/three-way.svg`: one comparison, three roads (−, 0, +). Add the menu entry; make Instructions the tutorial's first next card; its own next cards are Detrytus and Try it; add it to `/try/`'s "What you are typing into".
- [ ] **Step 5:** `make test`; expected: pass. Read the page against the terms rule, as someone who has read only the tutorial.
- [ ] **Step 6: Commit** "A gentle introduction to the instructions".

### Task 7: A gentler `/detrytus/`, and pull request 2

**Files:** Modify `content/detrytus.md`.

- [ ] **Step 1: Edit as the spec's `/detrytus/` section says.** The table loses its "For an operating system" row and its Setun designs; its Design row reads "27 registers, like the chip in your phone". One sentence on what an operating system is goes before the paragraph on rings, traps and memory. The list links to `/instructions/#choice` and `/instructions/#threes`. "If you know processors", last before "Read more", holds what was taken out, "What the emulator does" and the install steps.
- [ ] **Step 2:** Check that every fact in today's page is still somewhere on it or in the tutorial. `make test`; expected: pass.
- [ ] **Step 3:** Repeat Task 5's Step 2. Commit, push, open the pull request.

---

## Pull request 3: Trylobite (branch `feat/trylobite-page`, from `main` once 2 is merged)

### Task 8: Rewrite `/trylobite/`

**Files:** Modify `content/trylobite.md`. Create `img/request.svg`.

- [ ] **Step 1: Check the facts** against Trylobite's `main`: the path of a web request (`netd`, `ipd`, `httpd`, `fsd`, `diskd`), the number of programs, the core count and numbering, and where the kernel's addresses are. Note the file and line for each; they go in the pull request.
- [ ] **Step 2: Write the page** in the spec's five sections, in its order. Draw `img/request.svg` for section 2. Section 5, "If you know Unix", holds today's feature list, process diagram and install steps; it does not say which programs are assembly and which Rust. The order-of-magnitude claims and the name's origin stay.
- [ ] **Step 3:** Read it against the terms rule, as someone who has read the pages before it. Check every fact in today's page is still on it, apart from that language breakdown. `make test`; expected: pass.
- [ ] **Step 4:** Repeat Task 5's Step 2. Commit, push, open the pull request.
