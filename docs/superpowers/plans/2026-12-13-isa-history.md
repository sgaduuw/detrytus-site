# ISA History Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a bridge page ("Designing an instruction set") and a history page ("Where Detrytus's instructions come from") after Instructions, reached by links, with a reading order the sitemap follows.

**Architecture:** Pages stay Markdown rendered by `build.py`; illustrations are SVGs in `img/`, inlined. `build.py` gains one reading-order list of every page; the menu stays `NAV`. The stdlib checker in `tests/test_site.py` gains reachability, chain and reading-order checks. A short entry in detrytus's `CONTEXT.md` lands first so the history page's "Still open" is traceable.

**Tech Stack:** Python 3.12+ with Markdown (uv), plain HTML/CSS, SVG, `unittest`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-13-isa-history-design.md`

## Global Constraints

- Menu unchanged: Counting in threes, Instructions, Detrytus, Trylobite, Files, Try it.
- New URLs: `/instruction-design/` (content `content/instruction-design.md`), `/instruction-history/` (content `content/instruction-history.md`).
- Reading order: `/`, `/balanced-ternary/`, `/instructions/`, `/instruction-design/`, `/instruction-history/`, `/detrytus/`, `/trylobite/`, `/filesystem/`, `/try/`.
- **Terms:** no term a reader has not met earlier in reading order goes unexplained. Exempt: "If you know processors", "If you know RISC-V", "Read more". Drawer = register and cupboard = memory carry on, with the real word beside each where it first appears on a page.
- **Names:** Detrytus and Trylobite capitalised as names; lowercase only in commands, code and URLs.
- Minus is `−` (U+2212) in visible text, SVG labels included. No em dashes.
- **Illustrations:** wherever there is a good reason (a structure, layout, sequence or comparison the reader would otherwise hold in their head); no decoration, no quota. Drawn with the classes in `static/style.css`, never fixed colours; full `alt`.
- **Sources:** every claim about Detrytus traces to detrytus `origin/main` at a commit recorded in the PR (0.17 on 2026-12-13); the local `~/Projects/detrytus` checkout is far behind, so read with `git show origin/main:PATH` after `git fetch`. RISC-V, x86 and Arm facts are checked against RISC-V International's or the vendor's own pages. A claim that cannot be traced is cut.
- The palette, typefaces and page width do not change. No redirects.
- Commit after each task. Push and open a PR only where a step says so; check the PR's state before any later push; never force-push. Nothing is run on coruscant.

## Review Focus

- **A simplification that turns false**, above all on binary: Detrytus has had bit operations since 0.2 (`band`, `bor`, `bxor`, `bsh`), kept binary floats out on a coprocessor, and added binary loads and stores (0.14) and block operations (0.15). Reviewer checks each claim against the recorded commit. (Tasks 3, 5)
- **Jargon leaking into the gentle sections:** RVWMO, CSR, hart, opcode, TLB, two's complement outside the asides. (Tasks 3, 5)
- **Wide pictures at 320px:** a timeline or field diagram must scale, not scroll sideways. (Tasks 3, 5)
- **Dark mode:** pictures drawn with classes only; check both colour schemes. (Tasks 3, 5)
- **The disk:** the site must still fit `BLOCKS ?= 243`, or `BLOCKS` is raised with the measured need. (Tasks 4, 6)

## Files

| File | Role | Tasks |
|---|---|---|
| detrytus `CONTEXT.md` | the stance on binary in the core | 0 |
| `build.py` | reading order, sitemap | 1 |
| `tests/test_site.py` | reachability, chain, reading order | 1, 3, 5 |
| `README.md` | the illustration rule, file table | 1 |
| `content/instruction-design.md`, `img/*.svg` | the bridge page | 2, 3 |
| `content/instruction-history.md`, `img/*.svg` | the history page | 5 |
| `content/instructions.md`, `content/detrytus.md` | links into the chain | 3, 5 |
| `Makefile` | `BLOCKS`, only if measured short | 4, 6 |

---

## Pull request A: detrytus `CONTEXT.md` (detrytus repo, branch `docs/binary-in-the-core` from `origin/main`)

### Task 0: Record the stance on binary in the core

**Files:** Modify detrytus `CONTEXT.md` (append at the end, its convention).

- [ ] **Step 1:** In a fresh worktree of `~/Projects/detrytus` off `origin/main`, read its `AGENTS.md` and the last three `CONTEXT.md` entries for form.
- [ ] **Step 2: Write the entry** `### 2026-12-13 · Binary in the core: a stance, not a settlement`. Content, nothing more: the core is meant to stay as ternary as possible (Eelco, 2026-12-08); binary floats went to a coprocessor on the bus on that ground (cite that entry by title); 0.14 and 0.15 added binary loads, stores and block operations on measured cost (cite both entries); where binary operations belong is contested and being experimented with, and is not settled. Say that it records a direction and a tension, not a decision. No em dashes.
- [ ] **Step 3:** Run detrytus's doc checks if `AGENTS.md` names any. Commit "docs: record the stance on binary in the core", push, open the PR with Zev drafting the body. Wait for Eelco's merge before Task 5.

---

## Pull request 1: the bridge (site branch `docs/isa-history-design`, holding the spec and this plan)

### Task 1: Reading order, checks and the illustration rule

**Files:** Modify `build.py`, `tests/test_site.py`, `README.md`.

**Interfaces:**
- Produces: `build.READING_ORDER: list[str]` of URL paths; `build.main()` exits non-zero naming any content page missing from it; `sitemap()` lists pages in `READING_ORDER`'s order. Test constant `READING_ORDER` mirrors it.

- [ ] **Step 1: Write the failing tests** in `tests/test_site.py`:

```python
READING_ORDER = ["/", "/balanced-ternary/", "/instructions/", "/instruction-design/",
                 "/detrytus/", "/trylobite/", "/filesystem/", "/try/"]

def test_sitemap_order(self):  # replaces the old one
    ...
    self.assertEqual(locs, READING_ORDER)

def test_every_page_is_reachable_from_home(self):
    # breadth-first over body_links from "/", internal links only, anchors stripped
    self.assertEqual(reached, set(pages()))

def test_chain(self):
    self.assertIn("/instruction-design/", pages()["/instructions/"].body_links)
```

  (`/instruction-history/` joins `READING_ORDER` and the chain in Task 5.) Keep `test_home_leads_to_every_page` and `test_menu`.
- [ ] **Step 2:** `make test`. Expected: FAIL (no `/instruction-design/` yet). Then stub `content/instruction-design.md` with front matter and one heading, and run again. Expected: FAIL on `test_sitemap_order` (the stub sorts after `/try/`) and `test_chain`.
- [ ] **Step 3: Implement `READING_ORDER` in `build.py`;** `sitemap()` orders by it; `main()` raises `SystemExit` naming any rendered URL not in it. Add a temporary `content/zz.md`, run `uv run build.py out`, expected: exits non-zero naming `/zz/`; delete it.
- [ ] **Step 4:** `make test`. Expected: only `test_chain` fails.
- [ ] **Step 5: README:** add the spec's illustration rule as the first bullet of "Writing"; add the two pages to the file table if it lists content.
- [ ] **Step 6: Commit** "Reading order for pages off the menu, and the illustration rule".

### Task 2: Check the outside facts

- [ ] **Step 1:** Check against RISC-V International's own pages (riscv.org): begun at UC Berkeley in 2010; open to implement without licence fees; base integer ISA plus lettered extensions (M, A, F, D, C); profiles and why. Note each URL and the sentence it supports in the PR description draft. Anything unconfirmed is cut from Task 3.

### Task 3: The bridge page

**Files:** Write `content/instruction-design.md`; create SVGs in `img/` as earned; modify `content/instructions.md`.

**Interfaces:**
- Consumes: `READING_ORDER`, the chain test.
- Produces: `/instruction-design/`, whose next card leads to `/instruction-history/` (added in Task 5; until then its next cards are Detrytus and Try it).

- [ ] **Step 1: Write the page** per the spec's `/instruction-design/` section: title "Designing an instruction set", its sections in order, Detrytus's answer to each choice, "If you know processors" as one aside, about 900 to 1,200 words. Facts from detrytus `origin/main` `docs/isa.md` sections 4.1 and 6 only.
- [ ] **Step 2: Illustrations** that earn their place under the rule: likely one instruction word cut into its fields (trit positions and formats from isa.md 6), and one design with many machines.
- [ ] **Step 3:** Make the bridge the first card in Instructions' "Where to go next".
- [ ] **Step 4:** `make test`. Expected: PASS.
- [ ] **Step 5: Reader's review.** Dispatch a fresh reviewer as a middle school student (12 to 14) who has read the home page, Counting in threes and Instructions, and nothing else: every word, sentence or jump that loses them, where they would stop, and where a picture would help or did not. Fix every finding unless the fix would make a claim untrue; note those for the PR.
- [ ] **Step 6:** Check 320px and dark mode in the browser pane. Commit "A page on designing an instruction set".

### Task 4: Verify and open pull request 1

- [ ] **Step 1:** `make disk` (TRYLOBITE at its pinned rev), boot it, fetch every sitemap URL plus `/trits.js` and `/style.css`. Expected: all 200 and byte-identical to `out/`. If the disk is short, raise `BLOCKS` to the measured need plus headroom and say so in the PR.
- [ ] **Step 2:** One fresh reviewer (Granny) over the whole diff, checking every factual claim against the recorded detrytus commit and the Task 2 URLs. Fix findings, each with a test where the checker can express it.
- [ ] **Step 3:** Push, open the PR (Zev drafts the body; recorded detrytus commit and source URLs in it), bind it.

---

## Pull request 2: the history (site branch `feat/instruction-history`, from `main` once 1 and A are merged)

### Task 5: The history page

**Files:** Write `content/instruction-history.md`; SVGs as earned; modify `tests/test_site.py`, `content/instruction-design.md`, `content/detrytus.md`.

- [ ] **Step 1:** Add `/instruction-history/` after `/instruction-design/` in both `READING_ORDER`s, and chain asserts: bridge → history, history → `/detrytus/`. `make test`. Expected: FAIL.
- [ ] **Step 2: Write the page** per the spec's `/instruction-history/` section, sections in its order, "Binary strikes back" as the heading with straight text, "Later changes" for 0.16 and 0.17, "Still open" citing the Task 0 entry, "If you know RISC-V" as the aside, about 1,500 to 2,000 words. Sources as the spec lists them, read at the recorded commit; figures quoted with their dates, none re-derived.
- [ ] **Step 3: Illustrations** that earn their place: likely the two parents, a timeline 0.1 to 0.17, and a RISC-V-versus-Detrytus pair (two-way and three-way branch, or a start-based and a centred word).
- [ ] **Step 4:** Bridge's next card leads to the history; history's next cards are Detrytus and Try it; `/detrytus/` "Read more" links to it. `make test`. Expected: PASS.
- [ ] **Step 5:** Reader's review as in Task 3 Step 5, the reader having also read the bridge page. Fix as there.
- [ ] **Step 6:** Check 320px and dark mode. Commit "Where Detrytus's instructions come from".

### Task 6: Verify and open pull request 2

- [ ] **Step 1:** As Task 4, Steps 1 to 3.
