---
title: Designing an instruction set
description: Who decides which steps a computer can take, what they have to choose, and why a new design borrows from an old one. Explained with Detrytus, a computer that counts in threes.
---

# Designing an instruction set

<p class="lede">The <a href="/instructions/">Instructions</a> page showed a
machine following steps. This page asks who chose those steps, and how.</p>

## Someone chose these steps

`add`, `lt`, `sw`, the jump that goes three ways: none of them is a law of
nature. Someone decided that Detrytus should have them, and decided just as
firmly what it should not have.

That list of decisions is the machine's *instruction set*, the ISA from the
Instructions page. It is written down as a document, and anything that
follows the document can run the same programs: a chip, or a program
pretending to be one, as Detrytus is.

Writing that document means making a handful of big choices. Every design
makes them, and each one gives something up.

## The choices a designer makes

### How big is a number?

A machine works on numbers of one size at a time, its *word*. A big word
holds big numbers in one go, but every drawer and every trip to the
cupboard has to carry all of it. A small word takes less room, but big
numbers then take several steps.

Detrytus's word is 27 trits, enough for numbers up to about 3.8 trillion
either way. A *tryte*, the size of one letter, is 9 trits. Both come from
multiplying threes (9 is 3 × 3, and 27 is 3 × 3 × 3), so a word cuts
cleanly into 3 trytes, and a tryte into 3 groups of 3 trits.

### How many drawers?

More drawers (*registers*) mean fewer trips to the slow cupboard. But every
instruction has to say which drawers it uses, and the more drawers there
are to choose from, the more trits it takes to name one.

Detrytus has 27, numbered −13 to +13, so 3 trits name any one of them:
three trits can be set 27 different ways. Drawer 0 always holds zero.

### Every instruction the same length?

A machine is quicker if it can start fetching the next instruction while it
is still busy with this one, the way you get the next ingredient out while
the pan heats. For that it has to know where the next instruction starts.

Some designs let an instruction be short or long, which packs a program
tightly. But then the machine cannot tell where the next instruction starts
until it has read this one to the end.

![Two rows of instructions. In the top row they have different lengths, so the start of each one is only known after reading the one before it, marked with question marks. In the bottom row every instruction is one word long, so every start is known in advance: one word, two words, three words further on.](img/lengths.svg "Mixed lengths pack tighter, but every start is a question. Equal lengths: every start is known.")

Detrytus makes every instruction exactly one word (it has short ones too,
but two of them share a word, as you will see further down), so the next
one is always one word further on. Each word is cut into parts in a fixed way.
Here is `add a0, s0, s1` from the Instructions page:

![The instruction add a0, s0, s1 as one word of 27 trits, cut into parts and numbered in the order the instruction is written. 1: the 5 trits at the right end are 0000+, the number 1, which means add. 2: the next 3 trits are 00+, drawer 1, which is a0, where the answer goes. 3: 00−, drawer −1, which is s0, the first number. 4: 0−+, drawer −2, which is s1, the second number. The 13 trits on the left are all 0: add does not use them.](img/fields.svg "One instruction, one word, its parts numbered in the order you say it: add a0, s0, s1.")

Every part is a number, written in trits. The names are only for people:
`a0` is drawer 1, `s0` is drawer −1 and `s1` is drawer −2, and each kind of
instruction has a number of its own, where `add` is 1. The 13 trits on the
left are spare here, but other instructions use them, for example to hold a
number written into the instruction itself.

The drawer parts are in the same places in every instruction that has
them, so the machine can fetch the drawers before it has even worked out
what the instruction does. That saves time too.

### Few simple steps, or many clever ones?

A designer can give the machine clever instructions, each doing a lot: one
that finds a name in a list, say. Or many simple ones, each doing one small
thing, and let programs combine them.

Detrytus mostly takes the simple road. Most of its instructions only work
on drawers, and the ones that reach into the cupboard are chiefly *load*,
which copies from the cupboard into a drawer, and *store*, which copies
back. A design like this is called *load/store*, and it is the road most
new designs take: a simple step can be done quickly, and is easier to get
right.

### Keeping programs apart

A computer runs many programs at once: this web page, the program sending
it, and the *operating system*, the program in charge, which shares the
machine out between the others. If one program goes wrong, it must not be
able to spoil the others' parts of the cupboard.

So the instruction set also has to say what an ordinary program may not do:
read or change another program's part of the cupboard, for one. If it
tries, the machine stops it and hands control to the operating system,
which decides what happens next. Getting those rules right is some of the
most careful work in the whole design.

## Families of machines

Because the design is a document, many machines can follow the same one,
made by different companies, years apart. A program written for the design
runs on all of them. Such a design and its machines are a *family*.

![One written design on the left, with arrows to three different computers that all follow it: a laptop, a desktop and a server, each made by a different company. A program written for the design runs on each of them.](img/family.svg "One design, many machines. A program written for the design runs on every one of them.")

You have met members of the big families without knowing it. Almost every
phone follows *Arm*, a design from the company of the same name, and many
laptops and desktops follow another family, *x86* (said "ex eighty-six").
A program for one family does not run, as it is, on a machine of the other.

## RISC-V

A third family is different. *RISC-V* (said "risk five") began in 2010 at
the University of California, Berkeley, as a research project. *RISC* is
the name for the simple-steps road from above, and RISC-V is the fifth
design of that kind to come from Berkeley. It is open: anyone may make a
machine that follows it, free of charge.

It is built in layers. There is a small base, the instructions every
RISC-V machine has, and optional *extensions* on top, each named by a
letter: M for multiplying and dividing, F and D for numbers with a
fraction part, such as 2.5, C for shorter instructions, and more. A builder picks the ones they
need. (Shorter instructions bring back the question of where the next one
starts. Detrytus answers it its own way: two short instructions share one
word, so every word is still one step further on.)

Because it is open, it has been studied, built and tested by many people,
and its rules are written down with the reasons behind them. That makes it
a good thing to borrow from. Designing an instruction set from nothing
means making hundreds of small decisions and finding out later which were
wrong. Borrowing RISC-V's answers means starting from decisions other
people have already checked.

Detrytus shares a great deal with it: a drawer 0 that always holds zero,
and the load/store road. In places it took RISC-V's rules outright. It also
changed a great deal, because RISC-V was made for a machine that counts in
twos: it has no jump that goes three ways, and no trits. The next page
tells that story.

## If you know processors {#processors}

RISC-V's base is a set such as RV32I or RV64I, and its lettered extensions are gathered into
*profiles*, such as RVA23, so that software can rely on a known set being
present. Detrytus has no optional parts so far: every instruction is mandatory,
and one optional part (vectors) is planned. Its full specification is
[`docs/isa.md`](https://github.com/sgaduuw/detrytus/blob/main/docs/isa.md).

## Where to go next

<div class="next">
<a href="/instruction-history/"><strong>Where Detrytus's instructions come from</strong> What it took from RISC-V, what counting in threes changed, and where binary came back in.</a>
<a href="/detrytus/"><strong>Detrytus</strong> The machine this instruction set describes, and how to run it yourself.</a>
<a href="/try/"><strong>Try it</strong> Boot a whole system made of these instructions, in your browser.</a>
</div>
