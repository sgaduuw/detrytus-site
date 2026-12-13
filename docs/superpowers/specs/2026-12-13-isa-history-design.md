# Deeper pages: designing an instruction set, and where Detrytus's came from

Date: 2026-12-13. Status: draft, for Eelco's approval.

"Decided" below means Eelco said it or agreed to it. "Proposed" means
Claude's call, open to correction.

## Why

The site now has accessible basics: Counting in threes, Instructions,
Detrytus, Trylobite, Files and Try it, readable in menu order by someone who
has never programmed. Eelco wants to go deeper, starting with Detrytus's
instruction set: its roots in RISC-V, and the changes and decisions that led
to its present state (decided).

The step from Instructions ("how a machine follows a program") to that
history ("how someone chose these instructions") is new ground: that an
instruction set is a set of decisions, what RISC-V is, and why anyone would
borrow a design instead of starting fresh. It must not feel like a jump into
the deep end (decided), so a bridge page goes between them (decided).

## Goals

- A reader who has finished Instructions can read the bridge page, then the
  history page, without meeting an unexplained term.
- The history is true: every claim about Detrytus traces to its spec, its
  decision log or its git history (see Sources).
- Readers who know RISC-V get the precise differences without the gentle
  path being weighed down by them.

Not goals: changing the menu, a visual redesign, rewriting Instructions or
`/detrytus/`, or explaining the whole ISA. The spec (`docs/isa.md` in the
detrytus repo) stays the reference; these pages tell its story.

It fails if the history page reads as a spec, if simplification makes a
claim untrue, or if "binary came back" reads as a confession rather than a
measured trade-off.

## Approaches

1. **A bridge page, then the history page (picked by Eelco).** Each page has
   one job and the slope stays gentle.
2. **One long page with a gentle first half.** Fewer clicks, but long
   (Instructions alone is about 1,400 words) and the deep end returns
   halfway down.
3. **A bridging section at the end of Instructions, plus the history page.**
   Least new structure, but makes a long page longer, on a different subject.

## Placement and links

| Page | URL (proposed) | Job | Reached from |
|---|---|---|---|
| Designing an instruction set | `/instruction-design/` | Who chose these steps, and how | Instructions, "Where to go next" |
| Where Detrytus's instructions come from | `/instruction-history/` | How Detrytus's set came to be | the bridge page, "Where to go next" |

- **Menu unchanged (proposed, Eelco did not object):** six items. Deeper
  pages are reached from the page before them.
- **The chain:** Instructions' "Where to go next" gains the bridge page as
  its first card, ahead of Detrytus and Try it. The bridge page's "Where to
  go next" leads to the history page. The history page's leads to Detrytus
  (the machine) and Try it.
- **`/detrytus/` "Read more"** gains a link to the history page, for readers
  who arrive there first (proposed).
- **Reading order (proposed):** `build.py` gains one list of every page in
  reading order (home, Counting in threes, Instructions, the bridge, the
  history, Detrytus, Trylobite, Files, Try it). The menu is the subset of it
  that `NAV` names; the sitemap follows the full order. Today the sitemap
  orders by `NAV` and puts anything else after it, which would put the two
  new pages after Try it.

## Content rules (unchanged from the 2026-12-11 spec)

- No term a reader has not met by this point in reading order goes
  unexplained. Exempt: "If you know processors", "If you know RISC-V",
  "Read more".
- Detrytus and Trylobite capitalised as names; lowercase only where literal.
- Minus is `−` (U+2212) in prose. No em dashes.
- Instruction names and code in `code`.
- The drawer and cupboard words from Instructions carry on (drawer =
  register, cupboard = memory), each with the real word beside it where it
  first appears on the page.

## `/instruction-design/`: Designing an instruction set

Assumes Counting in threes and Instructions only. Stays general: it sets up
the vocabulary the history page leans on and does not tell the story.

```
Designing an instruction set
  Someone chose these steps      the list on Instructions was decided by someone
  The choices a designer makes   how big a number, how many drawers,
                                 every instruction the same length or not,
                                 few simple steps or many clever ones,
                                 keeping programs apart from each other
  Families of machines           one design, many machines: x86, Arm, RISC-V
  RISC-V                         an open design anyone may build, well documented,
                                 small at its core; why borrowing beats inventing
  If you know processors         aside: RISC and CISC, extensions and profiles
  Where to go next               → Where Detrytus's instructions come from
```

- **Someone chose these steps.** Instructions showed a machine following
  steps. Those steps are not laws of nature: a designer chose which ones a
  machine has, and the list is its *instruction set*, the ISA from
  Instructions.
- **The choices.** Each with Detrytus's answer as the example:
  - how big a number: 27 trits a word, 9 a tryte;
  - how many drawers: 27, with drawer 0 always zero;
  - same length or not: every Detrytus instruction is one word, so the
    machine always knows where the next one starts;
  - few simple steps or many clever ones: Detrytus has many small steps
    that each do one thing, and only touches the cupboard with load and
    store (the "load/store" idea, named here);
  - keeping programs apart: a machine that runs many programs at once has to
    stop one from spoiling another's memory. One sentence, no rings or
    paging detail.
- **Families.** A design is written down once and many machines follow it,
  so a program written for the family runs on any of them. x86 (most
  laptops and desktops for decades), Arm (phones, and now many laptops),
  RISC-V (the newest of the three).
- **RISC-V.** Begun at the University of California, Berkeley, in 2010.
  Open: anyone may build a machine that follows it, without asking or
  paying. A small core that every machine has, plus optional *extensions*
  (multiplication, floating point, shorter instructions) a builder may add.
  Carefully written down and widely tested, which is why a new design can
  borrow its answers instead of inventing and debugging its own.
- **If you know processors (aside).** RISC versus CISC; RISC-V's base
  integer ISA and lettered extensions; profiles, which exist to undo the
  fragmentation optional extensions cause. One short paragraph.
- Length: about 900 to 1,200 words (proposed).

## `/instruction-history/`: Where Detrytus's instructions come from

Told in the order it happened, with spec versions and dates as signposts.

```
Where Detrytus's instructions come from
  Two parents                 Setun gave the counting, RISC-V the shape
  The first draft (0.1)       RISC-V's shape in trits, aiming to run Linux
  Why Linux was dropped (0.2) C and Linux assume binary; Detrytus gets its own system
  What came from RISC-V       drawer 0 is zero, load and store, drawer names,
                              instruction layouts, page-table rules (0.4),
                              the memory-ordering rules, trap names
  What threes changed         three-way branch; one table step for all logic;
                              no unsigned numbers, so one step where RISC-V needs three;
                              a sign instead of a flag; centred memory;
                              short instructions that reach all 27 drawers;
                              no optional extras
  Binary strikes back         the outside world is binary: bit operations (0.2),
                              binary floats kept out on a coprocessor, then binary
                              loads (0.14) and block operations (0.15), measured first
  Later changes               division by zero traps (0.16); what parallel
                              cores may rely on (0.17)
  Still open                  how much binary belongs in the core
  If you know RISC-V          aside: the precise differences, linked to the spec
  Where to go next            → Detrytus, Try it
```

- **Two parents.** The Setun (1958) and Setun-70 (1970) gave the idea of a
  balanced-ternary machine; links to `/balanced-ternary/#setun`. RISC-V gave
  the shape of a modern one.
- **The first draft (0.1, 2026-11-18).** Setun's counting reshaped around a
  modern RISC core: load/store, every instruction the same width, a drawer
  that is always zero, privilege rings, traps, atomics. Booting Linux was the
  goal.
- **Why Linux was dropped (0.2, the same day).** C, and Linux with it,
  assume binary: two's-complement integers, unsigned integers in pure
  binary, 8-bit bytes, bitmaps and power-of-two pages. Running it would have
  meant translating RISC-V code and pretending to be binary, turning
  Detrytus into a binary machine with ternary storage. So the instruction
  set stayed ternary and Detrytus got an operating system of its own,
  Trylobite (link `/trylobite/`). 0.2 also added what such a system expects
  of a machine.
- **What came from RISC-V.** Plainly, as a list a reader can follow:
  drawer 0 always zero; only load and store touch the cupboard; the drawer
  names (`a0`, `t0`, `s0`, `sp`, `ra`); the instruction layouts named R, I,
  S, B, U and J; the rules for the cupboard's address book (page tables),
  filled in from RISC-V's answers in 0.4 because they are well tested; the
  rules for which order several cores see the cupboard change in (RVWMO,
  simplified); the names of the trap registers. One plain sentence each for
  page tables and memory order, detail left to the aside.
- **What threes changed.** Each with a one-line "RISC-V does X; Detrytus
  does Y, because threes":
  - a compare has three outcomes, so one branch goes three ways (link
    `/instructions/#choice`);
  - one `tlut` instruction with a truth table does every tritwise logic
    operation (all 19,683 of them), where RISC-V has one instruction per
    bitwise operation; Detrytus's own AND, OR and XOR on bits are a
    separate, binary group, told under "Binary strikes back";
  - no unsigned numbers, so one `mulh` does what RISC-V needs `mulh`,
    `mulhu` and `mulhsu` for, and atomics need no unsigned min/max;
  - a sign or a single trit instead of a flag or a table: the sign of a page
    number says whether it is memory or a device, the sign of a trap cause
    whether it is an interrupt, privilege is one trit;
  - centred memory: a word sits around its address, not after it, so an
    address splits into page and offset just by cutting trits;
  - two short instructions share a word, and their 3-trit drawer fields
    reach all 27 drawers, where RISC-V's short forms reach 8;
  - every instruction is mandatory: no optional extensions, since a
    one-machine project gains nothing from them (RISC-V's profiles exist to
    undo the fragmentation they cause).
- **Binary strikes back (decided heading).** The joke stays in the heading;
  the text is straight (decided). It is a progression, not a single
  comeback, because binary was there from the start: 0.2 already had
  bit operations (`band`, `bor`, `bxor`, `bsh`; isa.md 7.6) for
  algorithms specified in bits. Binary floating point was kept out of the
  core on purpose and put on a coprocessor on the bus (CONTEXT.md, "Binary
  floating point as a coprocessor on the bus", 2026-11-25; platform.md).
  The outside world speaks binary: files, networks, devices. 0.14 added binary loads and stores because joining four
  bytes in software took 10 to 19.5% of all steps on Trylobite, about 30% of
  its file server's. 0.15 added block operations (copy, fill, checksums,
  saving many drawers at once) because serving a file spent most of its
  11.2 steps a byte on loops a tryte at a time. Told as a measured trade-off:
  measure first, then add the instruction.
- **Later changes.** 0.16: integer division by zero traps (cause +10),
  where RISC-V returns a fixed answer (CONTEXT.md, "Integer division by zero
  traps (#134)"). 0.17: what parallel harts may rely on (CONTEXT.md,
  "Parallel harts: the contract before the code (#114)"). One plain
  paragraph each; the 0.17 change also updates the memory-order wording in
  the aside.
- **Still open (decided, Eelco 2026-12-13).** Said plainly on the page:
  the project wants the core to stay as ternary as possible, yet 0.14 and
  0.15 put binary instructions in it, and that part of the ISA is a point
  of contention being experimented with. Where binary operations belong
  (in the core, on a coprocessor, or not at all) is not settled. No
  promises of future versions either way. Source: a new detrytus
  `CONTEXT.md` entry, written and merged before this page (see below).
- **If you know RISC-V (aside).** A compact list with links into the spec:
  RVWMO's two simplifications (same-address loads always ordered; only three
  kinds of dependency carry order), the 9-entry root page table, per-ring trap
  banks named `m`/`s`, cause sign versus `mcause`'s top bit, the page-table
  entry's valid trit versus a valid bit plus `R = W = X = 0`, `fcmp`'s total
  order, the 54-trit counters of 0.13.
- Length: about 1,500 to 2,000 words (proposed). Figures with their dates
  as the source states them; none re-derived.

## Illustrations (decided, Eelco 2026-12-13; applies to the whole site)

Pictures often say what words struggle to. Wherever there is a good reason
for one, add it; don't overdo it. A good reason is a structure, a layout, a
sequence or a comparison that a reader would otherwise have to hold in
their head. Decoration is not a reason. Every picture is in the site's
existing SVG style (`img/*.svg`, inlined by `build.py`, drawn with the
stylesheet's classes, with a full `alt`).

The rule goes into the README's "Writing" section in the first PR, so it
holds for every page, not just these two.

Candidates the builder judges against that rule (proposed, not a quota):

- bridge page: one instruction word cut into its fields (what an
  instruction looks like as a number); a family tree of designs (one
  written design, many machines);
- history page: the two parents feeding into Detrytus; a timeline of the
  versions from 0.1 to 0.17; a RISC-V-versus-Detrytus pair where a
  picture beats a sentence (a two-way branch beside a three-way one, or a
  word that starts at its address beside one centred on it).

The reader's review (below) also reports where a picture would have helped
and where one did not.

## Sources

The history covers the ISA up to its version on detrytus `origin/main`
when the page is written (0.17 on 2026-12-13), not a local checkout, which
may be far behind. The builder fetches first, records the commit in the PR,
and the reviewer checks against the same commit. Section numbers below are
as of 0.15 and are re-checked against that commit:

- `CONTEXT.md`: Project direction; The ISA (2026-11-18 entries); "Binary
  loads and stores (ISA 0.14)"; "Block operations and binary loads
  (ISA 0.15)"; "A 54-trit time (ISA 0.13)".
- `docs/isa.md`: sections 2, 4, 5.5, 6, 6.1, 7, 8.5, 9.3, 11, 13.
- git history of `docs/isa.md`: 71c71c4 (0.1), da62cfe (0.2, "Drop Linux
  as a goal", and the first bit operations).
- `CONTEXT.md` "Binary floating point as a coprocessor on the bus",
  "Integer division by zero traps (#134)", "Parallel harts: the contract
  before the code (#114)"; `docs/platform.md` on the float coprocessor.

General facts about RISC-V, x86 and Arm (Berkeley, 2010, extensions,
profiles) are checked against RISC-V International's own pages before they
go in. A claim that cannot be traced is cut, not softened.

## Tests

`make test` gains (proposed):

- **Every page is reachable from home** by following body links, replacing
  "home links to every menu page" as the broader check (the menu check
  stays).
- **Sitemap follows the reading order**, now including the two new pages
  in their place.
- **The chain:** Instructions links to the bridge, the bridge to the
  history, the history to `/detrytus/`.
- Existing checks (links resolve, names capitalised, menu) cover the new
  pages unchanged.

## Build and serving

- The site is served from a Trylobite disk of `BLOCKS ?= 243`. Two pages of
  this length add text that must still fit: the builder measures
  `make disk` with the new pages and raises `BLOCKS` only if needed.
- One PR per page (proposed): the bridge with the reading-order change and
  the tests, then the history page. Each gets one fresh reviewer, the same
  as the 2026-12-11 work; the reviewer checks every factual claim against
  the sources.
- **A reader's review (decided, Eelco 2026-12-13).** Each page also gets a
  review pass from the perspective of a middle school student (about 12 to
  14) who has read the earlier pages in order and nothing else. It reports
  every word, sentence or jump that would lose them, and where they would
  stop reading. Findings are fixed before the PR is opened; a finding is
  dropped only if fixing it would make a claim untrue, and that is said in
  the PR.

## Left to the builder

Exact wording and section lengths within the outlines; which
illustrations earn their place, under the rule above; the order of items inside each list; the `description` front
matter for each page.

## Before the history page: a detrytus CONTEXT.md entry

The "Still open" section must be traceable, so a short entry goes into
detrytus's `CONTEXT.md` first, in its own PR on the detrytus repo
(decided): the core is meant to stay as ternary as possible; binary
floats went to a coprocessor on that ground; 0.14 and 0.15 added binary
loads, stores and block operations on measured cost; the placement of
binary operations is contested and being experimented with, and not
settled. It records the stance and the tension, not a decision. The
history page cites it.
