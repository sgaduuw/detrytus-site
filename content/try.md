---
title: Run a ternary computer in your browser: Trylobite on Detrytus
description: Boot Trylobite on Detrytus, a balanced-ternary computer, in an emulator compiled to WebAssembly, and type at its shell. Nothing to install.
stylesheet: https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/css/xterm.css
---

# Try Trylobite

<p class="lede">This is Trylobite booting on Detrytus, in your browser. The
emulator was compiled to WebAssembly, and the disk is a copy of
Trylobite's own. Nothing you type leaves this page.</p>

<div id="try" class="try">
<div id="try-terminal" class="try-terminal" aria-label="Trylobite console"></div>
<p id="try-status" class="try-status" role="status">Press the button to boot. It downloads about 1.7 MB.</p>
<p><button id="try-boot" type="button">Boot Trylobite</button></p>
</div>

Some things to type at the `$` prompt, each followed by Enter:

- `ls /bin` lists the programs, with their sizes in trytes.
- `uname -a` says what is running.
- `rthreads` counts primes on several threads at once, and says how
  many of the machine's three harts (its processor cores) it used.
- `date` reads the clock, which comes from your computer.
- `cat /etc/passwd` shows a file.
- `echo hello > notes`, then `ls -l notes` and `cat notes`, writes a file
  to the [copy-on-write disk](/filesystem/) and reads it back.
- `df` says how much of the disk's 243 blocks is in use.
- `echo $((3 * 9))` does arithmetic, in ternary underneath.
- `mandel` shows the Mandelbrot set, worked out in the machine's own
  ternary floating point. Move the cursor with the arrow keys, zoom in on
  it with `+` and out with `-`, and press `q` to leave.
- `exit` ends the shell, and the machine powers off.

There is no network here: the machine has no network card, so the
programs that need one wait for it. Whatever you change on the disk is
gone when you leave or reload the page.

## What you are typing into

- [Counting in threes](/balanced-ternary/): balanced ternary, the way of writing numbers
  everything here is built on.
- [Instructions](/instructions/): the tiny steps every program is made of.
- [Detrytus](/detrytus/): the machine, a balanced-ternary computer that
  exists as a specification and an emulator.
- [Trylobite](/trylobite/): the operating system at the `$` prompt.
- [How files are kept](/filesystem/): how the disk you are writing to
  survives a sudden power cut.

<noscript><p>This page needs JavaScript and WebAssembly.</p></noscript>

<script src="https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/lib/xterm.js"></script>
<script src="/try/try.js"></script>
