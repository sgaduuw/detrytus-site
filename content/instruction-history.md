---
title: Where Detrytus's instructions come from
description: How the instruction set of Detrytus, a computer that counts in threes, grew out of the Setun's idea and a modern RISC shape, measured against RISC-V, what it does differently, and where binary came back in.
---

# Where Detrytus's instructions come from

<p class="lede">Detrytus's instruction set was not invented in one go. It
started from the shape of a modern design, rebuilt in threes, and has
reached version 0.17 since. This is that story, version by version. It follows
on from <a href="/instruction-design/">Designing an instruction set</a>.</p>

![A timeline of Detrytus's instruction set, one row per date, from versions 0.1 to 0.4 on 18 November 2026 to 0.17 on 13 December 2026. 18 Nov, 0.1 to 0.4: first draft, Linux dropped, bit operations, the address book. 20 Nov, 0.5: several cores. 21 Nov, 0.6 to 0.11: short instructions, measured. 25 Nov, 0.12: fractions in threes built, binary ones kept out. 4 Dec, 0.13 and 0.14: a clock that lasts, binary loads and stores. 5 Dec, 0.15: block operations. 12 Dec, 0.16: dividing by zero stops the program. 13 Dec, 0.17: cores side by side. Filled dots mark the steps in the binary story.](img/timeline.svg "Seventeen versions in less than four weeks. The filled dots are the steps in the binary story, further down.")

## Two parents

Detrytus has two parents, and each gave it something different.

The [Setun](/balanced-ternary/#setun), built at Moscow State University in
1958, and its successor the Setun-70 gave it the idea: a computer that
counts with minus one, zero and plus one.

RISC-V gave it a yardstick. The Setun was built for the 1950s. RISC-V is
a modern design, open for anyone to read and use, with an operating-system
side built for running many programs at once and keeping them apart.
Detrytus shares much of its shape and was measured against it at every
step.

![Two parents on the left: the Setun, from 1958, giving counting in threes, and RISC-V, from 2010, giving the shape of a modern machine. Arrows from both lead to Detrytus on the right.](img/parents.svg "The Setun gave Detrytus its counting, RISC-V its shape.")

## The first draft: a modern shape, in threes

The first version of the instruction set, 0.1, was written on
18 November 2026. It took the Setun's counting and the shape of a modern
RISC machine: simple steps, only loads and stores reaching into the
cupboard, every instruction the same length, and a drawer 0 that always
holds zero.

The plan was to run Linux on it, a widely used operating system.

## Why Linux was dropped

That plan did not last the day. Version 0.2, the same day, dropped it.

Linux is written in a programming language called C, and both take binary
for granted, all the way down. Linux is full of tricks that only work in
twos: a row of on/off switches packed into one number, one bit each, or
sizes like 4,096 that are 2 doubled over and over. To run it, Detrytus
would have had to pretend to be a binary machine, and then it would just be
a binary computer that happens to keep its numbers in trits.

So Detrytus stayed a ternary machine, with no binary machine pretending
underneath, and it got
an operating system written for it instead: [Trylobite](/trylobite/).
Version 0.2 also added what such an operating system needs from a machine,
such as a clock that interrupts programs (so that no program can hog the
machine) and a source of random numbers (for things like passwords).

## What came from RISC-V

Some rules Detrytus took from RISC-V outright, because they had been
worked out and tested already, and a home-made rule would only have
brought new mistakes.

**The cupboard's address book.** The cupboard is divided into *pages*,
19,683 places each. Two programs can both use "page 1" without getting in
each other's way: each program's addresses go through a table, kept by
the operating system, that sends its pages to different real pages. The same table says what a program may do there:
read it, change it, or run it as instructions.

![Two programs, A and B, both use page 1. Each goes through its own table: A's sends page 1 to real page 5, B's to real page 7. So the two programs never touch each other's things.](img/addressbook.svg "Same page, different real pages: each program has its own table.")

Version 0.4 filled in the rules for those tables, such as what happens when
a program breaks one, with RISC-V's answers, changed to fit trits.

**The order things happen in.** A machine can have several *cores*, each
following its own program at the same time, all sharing one cupboard.
What one core may count on seeing of another's work is a tricky set of
rules, and Detrytus's are modelled on RISC-V's, made a little simpler.

**Some names.** It even borrowed the names of a few special drawers from
RISC-V.

## What Detrytus does differently

Most of the rest changed. Most changes come from counting in threes, which
makes some things simpler, and the design takes the simpler form wherever
it can. The last two come from Detrytus being one machine with one
operating system. Each is something RISC-V does one way and Detrytus
another.

**A compare has three answers.** In RISC-V, a compare says yes or no, so a
jump goes one of two ways. In Detrytus a compare says less, same or more,
and one jump goes three ways: the guessing game on the
[Instructions page](/instructions/#choice).

**One instruction for all the logic.** Binary machines have separate
instructions that combine two numbers bit by bit. One is AND, which gives 1
only where both bits are 1. For trits, Detrytus has one instruction instead, `tlut`,
which takes a small table saying what to give for each pair of trits. The
table that does the job of AND gives the smaller of the two:

![A 3 by 3 table. Rows are the first trit, columns the second, each −, 0 or +. Each box holds the smaller of the two: − whenever either trit is −, 0 when the smaller is 0, and + only where both are +.](img/table.svg "One table: the smaller of the two trits, the ternary AND.")

A table has 9 boxes and each holds one trit, one of 3 values, just as a
tryte has 9 trits. So there are as many tables as tryte values: 19,683. AND, OR and the
rest are just names for a few of them.

**No numbers without a sign.** Binary machines have two kinds of number,
one that can be negative and one that cannot, and some instructions come in
versions for each kind. In balanced ternary every number has its sign built
in, so there is only one kind, and where RISC-V needs three versions of an
instruction, Detrytus needs one.

**A sign instead of a switch.** Where a binary design spends a bit as an
on/off switch, Detrytus often uses the sign of a number. The sign of a
page's number says what it is: ordinary memory (plus), a device such as the console
(minus), or the code the machine starts up with (page 0). Who is in charge
is one trit too: an ordinary program (−1), the operating system (0) or the
machine itself (+1).

**Things sit around their address, not after it.** Each address in the
cupboard holds one tryte, so a word, three trytes, takes up three
addresses. Laid out the binary way, a word at address 0 would fill addresses
0, 1 and 2. In Detrytus it sits around its address, from −1 to +1, just as 0
sits in the middle of −1, 0, +1. It looks odd, but with numbers that run
from minus to plus it is the even-handed choice.

![Two rows of numbered places in the cupboard. In the top row, binary style, a word at address 0 starts at 0 and covers 0, 1 and 2. In the bottom row, Detrytus style, the word at address 0 is centred on it and covers −1, 0 and +1; the next word, at address 3, covers 2, 3 and 4.](img/centred.svg "A word starts at its address in binary designs. In Detrytus it sits around it.")

**Short instructions reach every drawer.** RISC-V can squeeze some
instructions into half the space, but many of those short forms can only
name 8 of its 32 drawers. Detrytus packs two short instructions into one
word, and each short form can still name all 27 drawers. Version 0.8 chose
which instructions get a short form by measuring Trylobite's own programs:
the share of their instructions that could be short went from 51% to 64%.

**No optional parts.** RISC-V lets a builder choose which extensions a
machine has, and then had to define sets of them so that software knows
what to expect. Detrytus has only one machine, so every instruction is
always there. (One optional part, for working on many numbers at once, is
planned.)

## Binary strikes back

Counting in threes is the whole point of Detrytus. But the world around
it counts in twos: files, networks, keyboards and screens all speak
binary, mostly in *bytes*, groups of 8 bits. Binary did not come back all
at once. Each step was argued over, and the two that let binary in were
measured first. These are
the filled dots on the timeline at the top.

- **From almost the start, a little.** Version 0.2 already had a few
  instructions that work on bits, for jobs that are defined in bits.

- **Kept out: binary fractions.** Detrytus has its own instructions for
  numbers with a fraction part, in threes, built in 0.12. But programs
  written for binary machines use binary fractions. Rather than give
  Detrytus binary instructions for those too, they went to a separate
  device on the side, reached like any other device. The main
  instruction set stayed ternary.

- **Let in: binary loads and stores (0.14).** Trylobite's programs were
    then written in Rust, another language made for binary machines. They
    were written for Detrytus, so they could do without the bit tricks that
    sank Linux. But Rust still keeps a number in memory the binary way: as 4
    bytes, each in a tryte of its own. So every time a program read or
    wrote such a number, Detrytus had to take it apart or put it together
    from four pieces, step by step.

    ![A binary number made of 4 bytes, each byte sitting in a tryte of its own, four trytes in a row. Before 0.14, joining them into one number took many steps; since 0.14, one instruction does it.](img/bytes.svg "A binary number in memory: four bytes, one per tryte.")

    Measured on Trylobite, that took between 10 and 19.5% of all the steps
    its programs took, and about 30% of the steps of the program that
    keeps its files. So 0.14 added instructions that do it in one go.

- **Let in: block operations (0.15).** Serving a web page, this one
  included, spent 11.2 steps on every byte it sent (the network carries
  bytes, and inside Detrytus each byte waits in a tryte of its own), most
  of them in small loops that copied a tryte or a word at a time, or added
  bytes up to catch mistakes on the way. 0.15 added instructions that
  copy, fill or add up a whole block at once.

## Later changes

The design keeps changing as Trylobite asks more of it.

- **0.13: a clock that lasts.** The machine's clock ran out of room after
  about 44 days, and a machine that had been waiting that long got stuck.
  0.13 gave the clock twice as many trits.
- **0.16: dividing by zero stops the program.** Before, it quietly gave an
  answer, as RISC-V does, which leaves checking to the program. A program
  that forgot got a believable but wrong number. Now the machine stops it
  and hands control to the operating system (or the firmware below it).
- **0.17: what cores working at the same time may rely on.** Until now,
  Detrytus's cores have taken turns. Soon they will truly run at the same
  time, and 0.17 says exactly what a program may count on when they do.

## Still open

The project wants the main instruction set to stay as ternary as possible.
Binary is there because the world needs it, not because Detrytus wants it.
And yet 0.14 and 0.15 put binary instructions in the main set, because the
measurements said so.

Where binary belongs, in the main set, on a device on the side, or nowhere,
is something people disagree about, and that part of the instruction set
is being experimented with. The project's notes for developers
[record it as unsettled](https://github.com/sgaduuw/detrytus/blob/main/CONTEXT.md),
and the next version could go either way.

## Details for RISC-V experts {#riscv}

You can skip this; the story ends above. The differences in RISC-V's
terms, each in
[`docs/isa.md`](https://github.com/sgaduuw/detrytus/blob/main/docs/isa.md):

- Memory model: RVWMO, simplified. Loads from the same address are always
  ordered, and only three plain kinds of dependency carry order (5.5).
- Paging: three levels, with a 9-entry root table that fits one cache line
  at the centre of the page `ptbr` names (9.1, 9.2). A page-table entry's
  one valid trit says invalid, pointer or leaf, where RISC-V needs a valid
  bit plus the convention that `R = W = X = 0` means pointer (9.3).
- Traps: three rings (−1 user, 0 kernel, +1 machine), each of the upper two
  with its own trap CSRs, named with `m` and `s` prefixes (`mtvec`,
  `stvec`). The sign of the cause does the job of `mcause`'s top bit (8.1, 8.2, 8.5).
- One `mulh` covers `mulh`, `mulhu` and `mulhsu` (7.1).
- `cas` reads its expected value from `rd`, to fit
  a three-register format; `amotlut` covers `amoand`, `amoor` and `amoxor`;
  no unsigned `amomin`/`amomax` (7.9).
- Floats share the integer register file (4.1); `feq`, `flt` and `fle`
  return a trit, with 0 for unordered (7.11).
- `cycle`, `time` and `instret` are 54-trit counts read as two words, since
  0.13 (8.2).
- Integer division by zero traps, cause +10, since 0.16 (7.1).

## Where to go next

<div class="next">
<a href="/detrytus/"><strong>Detrytus</strong> The machine this instruction set describes, and how to run it yourself.</a>
<a href="/try/"><strong>Try it</strong> Boot Trylobite on Detrytus in your browser, with nothing to install.</a>
</div>
