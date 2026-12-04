---
title: Try trylobite in your browser
description: Boot trylobite, the operating system for the balanced-ternary computer detrytus, on an emulator running in your browser, and type at its shell.
---

# Try trylobite

<p class="lede">This is trylobite booting on detrytus, in your browser. The
emulator was compiled to WebAssembly, and the disk is a copy of
trylobite's own. Nothing you type leaves this page.</p>

<div id="try" class="try">
<div id="try-terminal" class="try-terminal" aria-label="trylobite console"></div>
<p id="try-status" class="try-status" role="status">Press the button to boot. It downloads about 1.7 MB.</p>
<p><button id="try-boot" type="button">Boot trylobite</button></p>
</div>

Some things to type at the `$` prompt, each followed by Enter:

- `ls /bin` lists the programs, with their sizes in trytes.
- `uname -a` says what is running.
- `rthreads` counts primes on several threads at once, and says how
  many of the machine's three harts (its processor cores) it used.
- `date` reads the clock, which comes from your computer.
- `cat /etc/passwd` shows a file.
- `echo $((3 * 9))` does arithmetic, in ternary underneath.
- `rmandel` draws a Mandelbrot set, in a Rust program compiled for detrytus.
- `exit` ends the shell, and the machine powers off.

There is no network here: the machine has no network card, so the
programs that need one wait for it. Whatever you change on the disk is
gone when you leave or reload the page.

<noscript><p>This page needs JavaScript and WebAssembly.</p></noscript>

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/css/xterm.css">
<script src="https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/lib/xterm.js"></script>
<script src="/try/try.js"></script>
