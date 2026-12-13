---
title: Detrytus, a balanced-ternary computer
description: Detrytus is a computer that counts in threes, in the line of the Soviet Setun: a modern design, and a program that brings it to life on your own machine.
---

# Detrytus

<p class="lede">A computer that counts in threes, written down in detail and
brought to life by a program that pretends to be it.</p>

Detrytus asks what a ternary computer would look like if it had kept
evolving alongside binary ones for another fifty years. It is in the line
of the **Setun** and **Setun-70**, the ternary computers
[built in Moscow](/balanced-ternary/#setun) from 1958 on, but it cannot run
their programs. It shares their number system,
[balanced ternary](/balanced-ternary/), and the idea that a machine built on
it can be simpler than a binary one. Everything else is a modern design.

The name is *detritus* with a *tryte* in it.

<div class="table-wrap" markdown="1">

| | Setun (1958) and Setun-70 (1970) | Detrytus |
|---|---|---|
| Word | 18 trits (Setun), or 9 for a short one | 27 trits; a tryte is 9 trits |
| Design | older kinds of machine, named [below](#processors) | 27 [registers](/instructions/), like the chip in your phone, which has about as many |
| Made of | tiny magnets and other electronics | a description, and a program that follows it |

</div>

## Built for an operating system

An *operating system* is the program that runs all the others: it starts
them, shares the machine out among them, and keeps them out of each other's
way. It needs help from the machine for that. Detrytus can:

- keep programs apart, so that only the operating system may touch
  everything (*privilege rings*);
- stop a program that does something wrong, and hand control to the
  operating system (*traps*);
- give each program memory of its own, which no other program can see
  (*virtual memory*);
- break into a program when something happens outside it, such as a key
  being pressed (*interrupts*).

All of it is built in balanced ternary. The Setuns had none of it in the
modern sense, and that is what makes Detrytus a modern design.

## Ternary, not binary in disguise

Where counting in threes lets a part be simpler than it would be in an
ordinary computer, the design takes the simpler form:

- [A comparison gives one trit](/instructions/#choice), and one instruction
  jumps three ways on it.
- [Changing a number's sign](/instructions/#threes) and flipping its trits
  are the same instruction.
- [Multiplying or dividing by three](/instructions/#threes) is a shift.
- There are 19,683 possible rules for turning two trits into one, and a
  single instruction can follow any of them.

## If you know processors {#processors}

The instruction set is load/store with 27 registers, like RISC-V or ARM.
The Setun was an accumulator machine, and the Setun-70 a two-stack machine,
both built from ferrite cores and diodes. Further differences from a binary
design:

- Binary search needs one compare per step, not two.
- One instruction computes any of the 19,683 functions of two trits.
- Memory pages, words and tables are centred on their addresses, so
  splitting an address into page and offset is just cutting it into two
  groups of trits.
- The sign of a physical page number says what it is: positive pages are memory,
  negative ones are devices.
- Floating point is ternary too, with every result rounded once.

The `detrytus` command is an assembler, emulator and debugger. The emulator
has the whole instruction set, three privilege levels, paged virtual memory,
a timer, interrupts, up to 729 cores, a console, a disk, an Ethernet network
device that can reach the internet through your computer, and a compiler
that turns hot code into your computer's own instructions as it runs. The
command also compiles Trice, the machine's own C-like language, and
translates `no_std` Rust programs.

## Run it yourself {#install}

You need a [Rust toolchain](https://rustup.rs), 1.97 or later.

```sh
git clone https://github.com/sgaduuw/detrytus
cd detrytus
cargo install --path rust/cli
detrytus run examples/hello.s
```

`detrytus debug examples/bsearch.s` steps through a program instead, and
`detrytus` on its own lists every option.

## Read more

The [Detrytus repository](https://github.com/sgaduuw/detrytus) has the full
documentation, starting with its
[README](https://github.com/sgaduuw/detrytus#readme). The instruction set is
specified in
[`docs/isa.md`](https://github.com/sgaduuw/detrytus/blob/main/docs/isa.md),
and the reasons behind the design are in
[`CONTEXT.md`](https://github.com/sgaduuw/detrytus/blob/main/CONTEXT.md).
How the instruction set got its shape is told on
[Where Detrytus's instructions come from](/instruction-history/).

## Where to go next

<div class="next">
<a href="/trylobite/"><strong>Trylobite</strong> The operating system written for Detrytus, and how it brought you this page.</a>
<a href="/try/"><strong>Try it</strong> Boot Trylobite on Detrytus in your browser, with nothing to install.</a>
</div>
