---
title: Trylobite, an operating system for a ternary computer
description: What an operating system does, and how one for a computer that counts in threes brought you this page. Trylobite is small, Unix-like, and has a shell, files, networking and ssh.
---

# Trylobite

<p class="lede">The operating system of a computer that counts in threes. It
sent you this page.</p>

Trylobite runs on [Detrytus](/detrytus/). Nobody has built that machine, so
you start Trylobite inside a program that pretends to be it: [in your
browser](/try/), or [on your own computer](#install) in a few minutes.

The name is *trilobite* with a *tryte* in it: an ancient sea creature,
living among the detritus.

## What an operating system does

A computer has one screen, one disk and one connection to the internet, and
dozens of programs that want to use them. The operating system makes that
work. It gives each program its turn, hands out the memory, and keeps
the programs out of each other's way, so that one that goes wrong does not
take the others down with it.

It also comes with programs of its own. Trylobite has about sixty: to look
at files and change them, to draw pictures, to write text, and to let other
people in from far away. You use them by typing their names.

## How this page reached you

Your browser asked for this page. Several programs
worked together to answer:

1. The **network** program (`ipd`) heard your browser's request come in, and
   passed it on.
2. The **web server** (`httpd`), the program that hands out web pages, saw
   which page you wanted. It does not keep the pages itself, so it asked for
   this one.
3. The **files** program (`fsd`) keeps track of [where every file
   is](/filesystem/). It worked out where this page is kept on the disk.
4. The **disk** program (`diskd`) fetched it from there.

Then the page went back the way the request had come: from the disk to the
files program, to the web server, to the network, to you.

![Four programs in a row: network, web server, files and disk, with your browser above the first. The request goes from the browser to the network and along the row to the disk, and the page comes back the same way. A bar under the programs is the kernel, which carries their messages.](img/request.svg "The request goes in, and the page comes back. The kernel is explained below.")

(A page can skip most of the trip. Another computer stands in front
of this one, keeps a copy of a page for a while, and hands that out.)

## A small kernel and many helpers

None of those four programs may touch another one's memory. They can only
send each other messages, as if by post. The part of Trylobite that
delivers the post is called the *kernel*.

The kernel is the heart of any operating system, the one part that is
allowed to do everything. That makes it the part where a mistake does the
most harm. So Trylobite's does as little as it can. It runs the programs,
gives each its own memory, carries their messages, and keeps track of
which files they are using. Everything else, even looking after the disk,
is left to an ordinary program.

A kernel this small is called a *microkernel*. In many other operating
systems, the disk, the files and the network are all inside the kernel.

## Where you can see the threes

Nothing is binary underneath, so a few things look different from an
ordinary computer:

- **−1 is just a number.** Programs often ask the kernel to do something,
  and on many systems the answer −1 means "that failed". Here −1 is nothing
  special: a failure is a negative number with a name, which says what went
  wrong.
- **Choices are trits.** Asking for a file can come with extra wishes, such
  as "make it if it isn't there". Each wish has a weight, such as 3, 9 or
  27, and you [add them up](/filesystem/#options) like the weights on the
  scale.
- **The middle is zero.** The kernel's own memory has negative addresses,
  and a program's has positive ones. Trylobite can share its
  work among up to nine *processors*, the parts of a machine that follow
  instructions, and they are numbered −4 to +4.

## If you know Unix

Trylobite is a small Unix-like system, and will feel familiar:

- **Use a shell.** `ls`, `cat`, `cd`, pipes, redirection, variables,
  quoting, line editing with history and Tab completion, and job control
  with Ctrl-Z, `jobs`, `fg` and `bg`.
- **Run real programs.** `grep`, `sort`, `find`, `diff`, `tar`, `less`,
  `ps`, `top`, `kill`, `df`, a `vi` editor, and toys like `mandel`, which
  shows the Mandelbrot set and lets you zoom in on it.
- **Keep files.** Files live on a disk image, in a copy-on-write filesystem
  with owners, permissions and timestamps, which a power cut can never
  leave half written.
- **Go online.** `ping`, `nc`, `host`, an NTP client that sets the clock,
  and a web server, the one this page came from.
- **Log in remotely.** `sshd` works with ordinary OpenSSH, so you can `ssh`
  into the machine from your own terminal.
- **Use several cores.** Up to nine, which can be added and removed while
  it runs.

Drivers and filesystem are processes like any other:

```
          ┌──▶ fsd (files) ──▶ diskd (disk) ──▶ block device
          ├──▶ consd (console) ──▶ console
  sh ─────┼──▶ piped (pipes)
          └──▶ ipd (ARP, ping, UDP, TCP) ──▶ netd (frames) ──▶ network device
```

Trylobite is written in
[Tryst](https://github.com/sgaduuw/detrytus/blob/main/docs/tryst.md),
Detrytus's own language, with Detrytus assembly where it meets the
machine. The cryptography is in Rust, which Detrytus's own tools translate
from the compiler's intermediate code to Detrytus machine code.

## Run it yourself {#install}

The quickest way is [in your browser](/try/): it boots in a few seconds,
with nothing to install.

To run it on your own computer instead, you need
[rustup](https://rustup.rs) (Rust 1.97 or later), Python 3 and `make`. It
takes no special hardware and no root access.

```sh
git clone https://github.com/sgaduuw/trylobite
cd trylobite
tools/install-detrytus
make
make run
```

The first `make` compiles every program and takes a few minutes. You then
get the boot messages and a `$` prompt: try `ls`, `hello | upper`, `ps`,
`mandel` or `vi notes`. `exit` powers the machine off.

## Read more

The [Trylobite repository](https://github.com/sgaduuw/trylobite) has the
full documentation: its
[README](https://github.com/sgaduuw/trylobite#readme), the kernel and every
system call in
[`docs/kernel.md`](https://github.com/sgaduuw/trylobite/blob/main/docs/kernel.md),
and the disk format in
[`docs/filesystem.md`](https://github.com/sgaduuw/trylobite/blob/main/docs/filesystem.md).

## Where to go next

<div class="next">
<a href="/filesystem/"><strong>How files are kept</strong> A look inside one part of Trylobite: how your files survive a sudden power cut.</a>
<a href="/try/"><strong>Try it</strong> Boot Trylobite in your browser and try its programs.</a>
</div>
