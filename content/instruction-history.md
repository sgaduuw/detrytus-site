---
title: Where Detrytus's instructions come from
description: How the instruction set of Detrytus, a computer that counts in threes, grew out of the Setun and RISC-V, what counting in threes changed, and where binary came back in.
---

# Where Detrytus's instructions come from

<p class="lede">Detrytus's instruction set was not invented in one go. It
started from the shape of a modern design, rebuilt in threes, and has
reached version 0.17 since. This is that story, version by version. It follows
on from <a href="/instruction-design/">Designing an instruction set</a>.</p>

## Two parents

Detrytus has two parents, and each gave it something different.

The [Setun](/balanced-ternary/#setun), built at Moscow State University in
1958, and its successor the Setun-70 gave it the idea: a computer that counts with
minus one, zero and plus one.

RISC-V gave it the shape. The Setun was built for the 1950s. RISC-V is
built for what a computer does today, such as running many programs at
once and keeping them apart, and its rules are written down and have been
tested by many people.

![Two parents on the left: the Setun, from 1958, giving counting in threes, and RISC-V, from 2010, giving the shape of a modern machine. Arrows from both lead to Detrytus on the right.](img/parents.svg "The Setun gave Detrytus its counting, RISC-V its shape.")

## The first draft: RISC-V's shape, in threes

The first version of the instruction set, 0.1, was written on
18 November 2026. It took the Setun's counting and the shape of a modern
RISC machine: simple steps, only loads and stores reaching into the
cupboard, every instruction the same length, and a drawer 0 that always
holds zero.

The plan was to run Linux on it, a widely used operating system.

## Why Linux was dropped

That plan lasted a day. Version 0.2, the same day, dropped it.

Linux is written in a programming language called C, and C takes binary for
granted. It expects numbers to be stored the way a binary machine stores
them, it expects a byte of exactly 8 bits, and Linux is full of tricks that
only work in twos: rows of on/off flags, and sizes that double each time.
To run it, Detrytus would have had to pretend to be a binary machine, and
then it would just be a binary computer that happens to keep its numbers in
trits.

So the instruction set stayed ternary all the way through, and Detrytus got
an operating system written for it instead: [Trylobite](/trylobite/).
Version 0.2 also added what such an operating system expects from a
machine, from a clock that interrupts programs to a source of random
numbers.

## What came from RISC-V

Some rules Detrytus took from RISC-V outright, because they had been
worked out and tested already, and a home-made rule would only have
brought new mistakes:

- **The cupboard's address book.** Programs do not see the cupboard as it
  really is. Each one sees its own version, and a table, kept by the
  operating system, says where each of its pieces really lives. Version
  0.4 filled in the rules for those tables (who may read, write or run
  what, and what happens when a program breaks a rule) with RISC-V's
  answers, changed to fit trits.
- **The order things happen in.** When several cores share a cupboard,
  each working at the same time, one core's changes can reach another in a
  surprising order. Detrytus's rules for what a program may rely on are
  modelled on RISC-V's, made simpler in two places.
- **The names.** The drawers that handle a *trap* (what happens when a
  program does something it may not, and the machine hands control to the
  operating system) are named the way RISC-V names them: `mtvec`, `stvec`
  and so on.

## What threes changed

Most of the rest changed, because counting in threes makes some things
simpler, and the design takes the simpler form wherever it can. Each
change below is something RISC-V does one way and Detrytus another.

**A compare has three answers.** In RISC-V, a compare says yes or no, so a
jump goes one of two ways. In Detrytus a compare says less, same or more,
and one jump goes three ways: the guessing game on the
[Instructions page](/instructions/#choice).

**One instruction for all the logic.** Binary machines have separate
instructions for combining bits: AND, OR, XOR. Detrytus has one, `tlut`,
which takes a small table saying what to do with each pair of trits. There
are 19,683 such tables, and every one is a different way to combine trits.
AND, OR and the rest are just names for a few of them.

**No numbers without a sign.** Binary machines have two kinds of number,
one that can be negative and one that cannot, and many instructions come
in pairs, one for each kind. In balanced ternary every number has a sign
built in, so there is only one kind. Where RISC-V needs three instructions
to get the top half of a multiplication (`mulh`, `mulhu` and `mulhsu`),
Detrytus needs one.

**A sign instead of a switch.** Where a binary design spends a bit as an
on/off switch, Detrytus often uses the sign of a number. The sign of a
place in the cupboard says whether it is ordinary memory (plus), a device
such as the screen (minus), or the code the machine starts up with (zero). The sign of a trap's number says
whether the program caused it or something outside did. And who is in
charge, an ordinary program, the operating system or the machine itself,
is one trit: −1, 0 or +1.

**Things sit around their address, not after it.** In a binary machine, a
word at address 0 fills 0, 1, 2 and so on. In Detrytus it sits around its
address, from −1 to +1, just as 0 sits in the middle of −1, 0, +1. It
looks odd, but with numbers that run from minus to plus it is the
even-handed choice, and the arithmetic of addresses comes out simpler.

![Two rows of numbered places in the cupboard. In the top row, binary style, a word at address 0 starts at 0 and covers 0, 1 and 2. In the bottom row, Detrytus style, the word at address 0 is centred on it and covers −1, 0 and +1; the next word, at address 3, covers 2, 3 and 4.](img/centred.svg "A word starts at its address in binary designs. In Detrytus it sits around it.")

**Short instructions reach every drawer.** RISC-V can squeeze some
instructions into half the space, but many of those short forms can only
name 8 of its 32 drawers. Detrytus packs two short instructions into one
word, and each short form can still name all 27 drawers. Version 0.8 chose
which instructions get a short form by measuring Trylobite's own code: the
share of its instructions that could be short went from 51% to 64%.

**No optional parts.** RISC-V lets a builder choose which extensions a
machine has, and then had to define sets of them so that software knows
what to expect. Detrytus has only one machine, so every instruction is
always there. (One optional part, for working on many numbers at once, is
planned.)

## Binary strikes back

Counting in threes is the whole point of Detrytus. But the world around
it counts in twos: files, networks, keyboards and screens all speak
binary. Binary did not come back all at once, and each time it was
measured and argued over first.

![A timeline of Detrytus's instruction set, one row per date, from versions 0.1 to 0.4 on 18 November 2026 to 0.17 on 13 December 2026. 18 Nov, 0.1 to 0.4: first draft, Linux dropped, bit operations. 20 Nov, 0.5: several cores. 21 Nov, 0.6 to 0.11: waiting for a change, short instructions measured. 25 Nov, 0.12: ternary fractions, binary ones kept out. 4 Dec, 0.13 and 0.14: a longer clock, binary loads and stores. 5 Dec, 0.15: block operations. 12 Dec, 0.16: dividing by zero stops the program. 13 Dec, 0.17: cores side by side, and the stance on binary recorded. Filled dots mark the steps in the binary story.](img/timeline.svg "Seventeen versions in less than four weeks, and where binary came in.")

- **From the start, a little.** Version 0.2 already had a few instructions
  that work on bits, for jobs that are defined in bits.
- **Kept out: binary fractions.** Programs written for binary machines use
  binary numbers with a fraction part. Rather than give Detrytus binary
  instructions for them, they went to a separate device on the side, the
  way some early PCs had a separate chip for maths. The core stayed
  ternary.
- **Let in: binary loads and stores (0.14).** Trylobite's programs are
  written in Rust, a language that, like C, keeps numbers in binary form
  in memory. Every time they read one, Detrytus had to put it together
  from four pieces, step by step. Measured on Trylobite, that took between
  10 and 19.5% of all the steps its programs took, and about 30% of its
  file server's. So 0.14 added instructions that do it in one go.
- **Let in: block operations (0.15).** Serving a web page, this one
  included, spent 11.2 steps on every byte it sent, most of them in small
  loops copying a tryte or a word at a time. 0.15 added instructions that
  copy, fill or check a whole block at once.

## Later changes

The design keeps changing as Trylobite asks more of it.

- **0.16: dividing by zero stops the program.** Before, it quietly gave an
  answer, as RISC-V does, which leaves checking to the program. A program
  that forgot got a believable but wrong number. Now the machine stops it
  and hands control to the operating system.
- **0.17: what cores working at the same time may rely on.** Detrytus is
  getting cores that really run side by side. Before they do, 0.17 says
  exactly what a program may count on when they do.

## Still open

The project wants the core of the instruction set to stay as ternary as
possible. Binary is a concession to a binary world, not part of what
Detrytus is. And yet 0.14 and 0.15 put binary instructions in the core,
because the measurements said so.

Where binary belongs, in the core, on a device on the side, or nowhere, is
a point of contention, and that part of the instruction set is being
experimented with. It is
[written down as unsettled](https://github.com/sgaduuw/detrytus/blob/main/CONTEXT.md),
and the next version could go either way.

## If you know RISC-V {#riscv}

The differences in RISC-V's terms, each in
[`docs/isa.md`](https://github.com/sgaduuw/detrytus/blob/main/docs/isa.md):

- Memory model: RVWMO, simplified. Loads from the same address are always
  ordered, and only three plain kinds of dependency carry order (5.5).
- Paging: three levels, with a 9-entry root table that fits one cache line
  at the centre of the page `ptbr` names (9.1, 9.2). A page-table entry's
  one valid trit says invalid, pointer or leaf, where RISC-V needs a valid
  bit plus the convention that `R = W = X = 0` means pointer (9.3).
- Traps: three rings (−1 user, 0 kernel, +1 machine), each of the upper two
  with its own trap CSRs, named with `m` and `s` prefixes. The sign of the
  cause does the job of `mcause`'s top bit (8.5).
- `cas` reads its expected value from `rd`, as x86's `cmpxchg` does, to fit
  a three-register format; `amotlut` covers `amoand`, `amoor` and `amoxor`;
  no unsigned `amomin`/`amomax` (7.9).
- Floats share the integer register file, and comparisons return a trit,
  with 0 for unordered (7.11).
- `cycle`, `time` and `instret` are 54-trit counts read as two words, since
  0.13 (8.2).
- Integer division by zero traps, cause +10, since 0.16 (7.1).

## Where to go next

<div class="next">
<a href="/detrytus/"><strong>Detrytus</strong> The machine this instruction set describes, and how to run it yourself.</a>
<a href="/try/"><strong>Try it</strong> Boot Trylobite on Detrytus in your browser, with nothing to install.</a>
</div>
