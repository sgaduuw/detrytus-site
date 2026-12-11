# Site structure: a front door, a gentle path, and two new pages

Date: 2026-12-11. Status: draft, for Eelco's approval.

"Decided" below means Eelco said it or agreed to it. "Proposed" means
Claude's call, open to correction.

## Why

The home page is a tutorial on balanced ternary. The tutorial is worth
keeping, but it is a poor front door: it does not say what the project is,
trylobite first appears in its eighth section, and the best fact about the
site (a ternary computer serves it) is in the footer.

The step after it is also too big. `/detrytus/` meets a reader who has only
learned to count with "accumulator machine", "load/store with 27 registers"
and privilege rings. `/trylobite/` assumes they know Unix.

## Goals

- A visitor understands within seconds what this is, and can start it.
- A reader with no programming background can read the pages in menu order
  without meeting an unexplained term.
- Readers who do know Unix or processors lose nothing.

Not goals: a visual redesign (palette, type and page width stay), changing
the GitHub READMEs, a social preview image, or rewriting `/filesystem/`.

It fails if pages grow to explain everything, if explanations become untrue
in order to be simple, or if the home page turns back into an article.

## Approaches

1. **A new home page, with the tutorial on its own page (picked).** Every
   page gets one job. Costs a new page and a moved URL.
2. **Make `/detrytus/` the home page.** Less work, but it opens with
   instruction-set talk and covers only half the project.
3. **A banner above the tutorial.** Cheapest, but the page keeps two jobs.

## The pages

Menu order, which is also reading order. The logo links to `/`.

| Menu label | URL | Job | Work |
|---|---|---|---|
| (logo) | `/` | What is this, and why care? | new |
| Counting in threes | `/balanced-ternary/` | How the numbers work | moved |
| Instructions | `/instructions/` | How a machine follows a program | new |
| Detrytus | `/detrytus/` | The machine | edited |
| Trylobite | `/trylobite/` | The operating system | rewritten |
| Files | `/filesystem/` | One part of it, in depth | checked, links |
| Try it | `/try/` | Use it | links |

Decided: the tutorial on its own page, an Instructions page ahead of the
deeper ones, capitalised names. Proposed: the URLs, and the exact order.

## Two rules for every page

**Terms.** No page uses a technical term that it, or an earlier page in the
menu, has not explained. Exempt, because they say who they are for: "If you
know Unix", "If you know processors", install steps, "Read more", and the
command list on `/try/`. The home page and the footer (proposed) may name
things the other pages explain, as they have no earlier page to lean on, but
in everyday words: "a program that pretends to be the machine", not
"emulator".

**Names.** Detrytus and Trylobite are capitalised wherever they are names:
menu, logo, headings, titles, `og:site_name`, descriptions, body text, image
alt text and labels. They stay lowercase where literal: commands, code, URLs,
repository names. The origin-of-the-name lines ("*detritus* with a *tryte*
in it") keep their lowercase common nouns. This sentence-starts fix applies
to `build.py`'s template and footer too.

## `/`: the new home page

```
+0- Detrytus   Counting in threes  Instructions  Detrytus  Trylobite  Files  Try it

The computer that sent you this page counts in threes.
Nobody has built one. It is a program that pretends to be
the machine, with an operating system of its own.

        27     9     3     1
       [0]   [+]   [-]   [+]   =  7

[ Boot it in your browser ]    How counting in threes works

How it fits together
   Files                 how they survive a power cut
   Trylobite             the operating system
   Detrytus              the machine, and the instructions it follows
   Counting in threes    the numbers underneath             start here
```

- **Main action (proposed):** "Boot it in your browser", to `/try/`. The
  tutorial link is second. Eelco was told this is the default and has not
  objected.
- **Switches (proposed):** the one bold element. Four three-position
  switches worth 27, 9, 3 and 1, starting at 7, the tutorial's example. The
  reader flips them and the total follows, from -40 to 40. They reuse the
  look of `img/switches.svg`. They work by keyboard and touch, announce the
  total to screen readers, and respect reduced motion. Without JavaScript
  they are a static drawing showing 7.
- **The stack (proposed):** replaces the four equal cards, on this page only.
  Each row is a link and rests on the row below.
- The footer keeps its "served by" line on every page, reworded to match.
- Short: no sections beyond these.

## `/balanced-ternary/`: the tutorial

Today's `content/index.md`, moved whole with its illustrations and title,
with three changes to its text:

- "Has anyone built one?" keeps the Setun's history but ends at the what-if
  question. The closing pitch for trylobite and `/try/` moves to the home
  page.
- The wording fix "put the 3 in beside it" becomes "put the 3 beside it".
- "Where to go next" points to Instructions first, then Try it.

It also gains a **counter toy** (decided; the details are proposed), at the
end of "Negative numbers for free", where the reader has met both counting
and flipping:

```
   27     9     3     1
  [0]   [+]   [-]   [+]   =  7        9 - 3 + 1

  [ -1 ]  [ +1 ]  [ Count ]  [ Flip all ]
```

- It is the home page's four switches, from the same script, plus buttons
  and the sum worked out. The switches can still be flipped by hand.
- -1 and +1 step, showing the carry. Count steps by itself until stopped,
  and only when asked. Flip all negates.
- Past 40 (`++++`) it rolls over to -40 (`----`), like a mileage counter,
  and back the other way.
- The same access rules as the home page's switches. While Count runs, a
  screen reader is not read every number; it hears the one it stops on.
- Without JavaScript the toy is absent and the page reads as it does today.

## `/instructions/`: the new page

A gentle introduction to the instruction set, for someone who has read only
the tutorial. The term "instruction set" is introduced on the page; "ISA" is
mentioned once as its abbreviation.

1. **A program is a list of tiny steps.** Each does one small thing.
2. **Twenty-seven drawers.** Registers. They are numbered -13 to +13, and
   the middle one, 0, always holds zero: balanced, like everything else.
3. **The drawers and the cupboard.** Memory is bigger but further away.
   Numbers are loaded, changed and stored.
4. **Making a choice.** The centrepiece: a higher-or-lower guessing game.
   One comparison gives one trit, and one jump goes three ways on it.
   ```
   cmp   t0, a0, a1        # a0 the guess, a1 the secret: -, 0 or +
   br3   t0, higher, lower # - too low, + too high; 0 carries on: found it
   ```
5. **What threes make easy, and what they don't.** Negating is flipping,
   and multiplying by three is a shift. Halving is the catch: it needs a
   real division.
6. **An instruction is a number too.** Every instruction is one word of 27
   trits, so programs live in memory beside the numbers they work on.
   (Proposed addition.)
7. **Read a whole program.** Detrytus's `examples/hello.s`, line by line,
   with the command to run it.

Staying accurate: the instruction set is a draft (0.15) and the site follows
Detrytus's `main`, so the page gives no opcode numbers or version numbers.
Every example is run on the pinned Detrytus before publishing.

One new illustration at least, in the style of `img/`: the three-way jump.

## `/detrytus/`: gentler

- The Setun comparison keeps its table. The Design row says it plainly, for
  example "27 registers, like the chip in your phone". Setun's accumulator
  and two-stack designs are dropped from the table, as the page cannot
  explain them briefly. The paragraph repeating the Setun's history shrinks
  to a sentence linking to the tutorial.
- "Ternary, not binary in disguise" stays a short list. Items the
  Instructions page explains link there.
- The "For an operating system" row leaves the table. The paragraph under
  it, which already says each feature in plain words, stays, after one
  sentence on what an operating system is (proposed).
- A closing "If you know processors" section (proposed), like Trylobite's
  "If you know Unix", keeps what the edits above take out: the Setun and
  Detrytus designs, rings, cores, devices, the compiler, Trice and Rust,
  then the install steps.

## `/trylobite/`: rewritten

1. **What an operating system does.** It shares one machine among many
   programs and keeps them out of each other's way.
2. **How this page reached you.** One request, step by step, in place of the
   diagram: the network program hears the browser and passes the request to
   the web server, which asks the files program, which asks the disk program;
   the page goes back the same way. Process names (`ipd`, `httpd`, `fsd`,
   `diskd`) may be given once each, as names. Drawn as an illustration.
3. **A small kernel and many helpers.** The kernel runs the programs and
   carries their messages. The word "microkernel" arrives here.
4. **Where you can see the threes.** Kept, in plainer words.
5. **If you know Unix.** Today's feature list, the process diagram, what it
   is written in, and the install steps. Nothing is lost.

Each claim is checked against Trylobite's `main`. Known today: `init`,
`consd`, `piped`, `netd` and `diskd` are assembly; `fsd`, `ipd` and the
programs are Rust; the kernel is both. Trylobite #226 plans to port those
five to Rust, so the page avoids a breakdown that would soon be wrong.

## Other pages

- `/filesystem/`: its facts were checked on 2026-12-06. Apply the two rules
  and update the link to the balancing puzzle.
- `/try/`: apply the names rule, update the links, add Instructions.
- "Where to go next" cards stay on inner pages, first card being the next
  page in menu order.

## Build and search

- `build.py`: the new menu; `/` listed first in the sitemap although it is
  not in the menu; new titles and descriptions.
- Four links to `/` meant the tutorial and become `/balanced-ternary/`:
  in `detrytus.md`, `trylobite.md`, `filesystem.md` and `try.md`.
- No redirects: every existing URL keeps working. `/` changes meaning. The
  sitemap was submitted on 2026-12-06, so little search standing is at risk.
- Titles (proposed):
  - `/`: "Detrytus and Trylobite: a ternary computer and its operating system"
  - `/balanced-ternary/`: today's home page title
  - `/instructions/`: "How a ternary computer follows instructions"
- Everything still has to be served by Trylobite's httpd, so a page stays a
  single request where it can: SVG inlined, and small scripts.

## Delivery

Three pull requests, each fit to deploy alone (proposed):

1. **Structure:** home page, moved tutorial with its counter toy, names
   everywhere, links.
2. **Instructions:** the new page, its menu entry, the `/detrytus/` edits.
3. **Trylobite:** the rewrite.

Until the second lands, the tutorial's next card points to `/detrytus/`.

## Done when

- Every internal link and anchor in `out/` resolves.
- Every page returns 200 from a booted Trylobite disk.
- The home page and the tutorial's toy work by keyboard alone, at phone
  width, and in light and dark, and both pages read well with JavaScript off.
- Each page has been read once against the terms rule, and a search finds no
  lowercase "detrytus" or "trylobite" used as a name.
- Every code example has been run.

## Left to the builder

Exact wording, the illustrations, how the switches are built, the stack's
styling, and how the guessing game's surrounding code is written.
