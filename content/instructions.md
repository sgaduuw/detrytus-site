---
title: How a ternary computer follows instructions
description: What a computer program is made of, explained with drawers, a cupboard and a guessing game, on a machine that counts in threes. No programming needed.
---

# Instructions

<p class="lede">How a machine follows a program. You will not need to have
programmed before, only to have read about
<a href="/balanced-ternary/">counting in threes</a>.</p>

## A program is a list of tiny steps

A computer cannot be asked to "play a guessing game". It can only be given
steps far smaller than that: fetch this number, add those two, see which is
bigger. Each step is called an *instruction*, and a program is a list of
them.

The machine starts at the top of the list and works its way down, one
instruction after another. It is not clever, but it is quick, and guessing
games and web pages alike are made of steps this small.

The instructions a computer understands are its *instruction set* (ISA for
short). This page looks at a few of Detrytus's.

## Twenty-seven drawers

To work on a number, the machine has to have it at hand. It keeps the ones
it is using in 27 drawers, called *registers*. Each holds one number of 27
trits.

The drawers are numbered from −13 to +13, so that they are balanced like
everything else here. The middle one, number 0, is special: it always holds
a zero, whatever you try to put in it. A zero turns out to be a handy thing
to have.

In a program the drawers go by short names, such as `a0` or `t1`. This
instruction adds the numbers in drawers `s0` and `s1`, and puts the answer
in `a0`:

```
add   a0, s0, s1
```

That is the shape of most instructions: what to do, where the answer goes,
and which numbers to use.

## The drawers and the cupboard

Twenty-seven drawers fill up quickly. Everything else is kept in *memory*:
a cupboard with room for millions of numbers, but further away.

Every place in the cupboard has a number of its own, its *address*. To
change something that is kept there, the machine takes three steps:

1. **Load** it: copy it from the cupboard into a drawer.
2. Change it, in the drawer.
3. **Store** it: copy it back to the cupboard.

Addresses can be negative too, and some of the negative ones do not lead to
the cupboard but to a part of the machine, such as the screen. Put a number
there, and that part receives it.

## Making a choice {#choice}

So far the machine can only start at the top and go on to the bottom. To be
any use, it has to be able to choose what to do next.

Say it is playing a guessing game. There is a secret number from −13 to 13,
and after every guess it has to find out whether the guess was too low, too
high, or right. Two instructions do it:

```
cmp   t0, a0, a1        # a0 the guess, a1 the secret: -, 0 or +
br3   t0, higher, lower # - too low, + too high; 0 carries on: found it
```

(Everything after a `#` is a note for people. The machine skips it.)

The first *compares* the guess with the secret. The answer is a single
trit: − if the guess is smaller, 0 if they are the same, + if it is bigger.
It goes into drawer `t0`.

The second looks at that trit and takes one of three roads. On a − it jumps
to the part of the program called `higher`, and on a + to the part called
`lower`. On a 0 it simply carries on to the next instruction: the number
has been found.

![One road comes out of a box that compares the guess with the secret, and splits into three. Minus, the guess was too low, leads to "guess higher". Zero, the same, leads to "found it". Plus, too high, leads to "guess lower".](img/three-way.svg "One comparison, three roads.")

A yes-or-no computer has only two roads at each junction, so it needs two
of them: "is it the same?", then "is it smaller?".

The [whole game](https://github.com/sgaduuw/detrytus-site/blob/main/examples/guess.s)
is about fifty lines, with the machine as both players. It always guesses
halfway between the lowest and the highest number left, and never needs
more than five guesses.

## What threes make easy, and what they don't {#threes}

Some steps come almost for free when you count in threes:

- **Changing a number's sign** is flipping its trits, as you did with the
  [switches](/balanced-ternary/).
- **Multiplying by three** is moving every trit one place to the left and
  putting a 0 on the end, the way multiplying by ten is in everyday
  numbers. Moving trits along like this is called a *shift*. `0+−+` is 7,
  and `+−+0` is 21.
- **Dividing by three** is the same move to the right. The last trit falls
  off, and the answer is rounded to the nearest whole number.

Halving is the catch. A computer that counts in twos halves a number with
a shift. Detrytus has to do a real division, a bigger job, and programs
halve things all the time. The guessing game does it for every guess.

## An instruction is a number too

Where does the machine keep the program itself? In the cupboard, with
everything else.

It can, because an instruction is a number. Some of its trits say what to
do, others say which drawers to use, and it all fits in 27 trits, one
*word*. So the machine fetches a word from the cupboard, does what it says,
moves on to the next one, and goes on like that until it is switched off.

People would rather not write programs as rows of trits, so they write
words like `add` and let another program, an *assembler*, turn them into
numbers.

## Read a whole program

This one puts a greeting on the screen and switches the machine off.

```
# Print a greeting on the console, then power off.

        .equ  CONSOLE_OUT, -19683
        .equ  POWER_OFF,   -39366

start:
        la    t0, message
        li    t1, CONSOLE_OUT
loop:
        lt    t2, 0(t0)          # one code point per tryte
        beqz  t2, done
        sw    t2, 0(t1)
        addi  t0, t0, 1
        j     loop
done:
        li    t1, POWER_OFF
        sw    zero, 0(t1)

message:
        .string "Hello from a balanced-ternary machine!\n"
```

It comes down to this: take the next letter of the message, send it to the
screen, and repeat until there are no more. Here it is from the top.

- The two `.equ` lines are not steps for the machine. They tell the
  assembler what two names stand for: the address of the screen (which the
  program calls the console) and that of the power switch. Both lead to
  parts of the machine, not into the cupboard.
- `start:`, `loop:`, `done:` and `message:` are names too, for places in
  the program, so that other lines can refer to them: to jump to `loop`, or
  to find the `message`.
- `la` puts an address in a drawer. Now `t0` says where the message begins.
- `li` puts a number in a drawer. Now `t1` holds the address of the screen.
- `lt` loads one letter of the message into `t2`. Inside a computer a
  letter is a number as well (its *code point*, as the note calls it), small
  enough to fit in a tryte. `0(t0)` means
  "at the address in `t0`, and 0 places further on".
- `beqz` jumps to `done` if that number is zero. The message ends with a
  zero, so that the program can tell when to stop.
- `sw` stores the letter at the address in `t1`, and there it is on the
  screen.
- `addi` adds 1 to `t0`, which now says where the next letter is.
- `j` jumps back to `loop` to do it again.
- After `done:`, the last two steps store a zero at the address of the
  power switch. That is drawer number 0 at work: `zero` is its name here.

The greeting itself is at the bottom. `.string` tells the assembler to keep
it in memory, with that zero after the last letter. The `\n` at the end of
it starts a new line.

If you have [installed Detrytus](/detrytus/#install), you can run it:

```sh
detrytus run examples/hello.s
```

## Where to go next

<div class="next">
<a href="/instruction-design/"><strong>Designing an instruction set</strong> Who chose these steps, what they had to decide, and where they borrowed from.</a>
<a href="/detrytus/"><strong>Detrytus</strong> The machine that follows these instructions, and how to run it yourself.</a>
<a href="/try/"><strong>Try it</strong> Boot a whole system made of them, in your browser.</a>
</div>
