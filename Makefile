# make            render the site into out/
# make disk       a trylobite disk image (site.img) that serves it
# make test       check the rendered site
# make run        boot that disk, the site on http://localhost:8080/
# make try        the /try/ page's emulator and disk, in static/try/
#
# TRYLOBITE is a trylobite checkout. Its own build makes the disk, with
# httpd and dhcp enabled (no sshd: only port 80 is forwarded), and then
# `tools/fs.py www` puts out/ in /var/www over its placeholder index.html.
# httpd's service file is trylobite's with two keys added. recheck=: the pages
# change only when the disk is rebuilt, so a kept page is sent without
# asking the file server whether it changed (a trylobite older than the
# key ignores it). log.disabled=: httpd's lines go straight to the console,
# the container's log. log.console=1 goes through trylobite's log server,
# whose queue can drop lines, and writes a disk that every start replaces.

TRYLOBITE ?= ../trylobite
DETRYTUS_SRC ?= ../detrytus
PORT ?= 8080
BLOCKS ?= 243

SOURCES := build.py $(wildcard content/*.md img/*.svg static/*)

.PHONY: all disk run try test check clean
all: out/index.html

out/index.html: $(SOURCES)
	uv run build.py out

disk: site.img
site.img: out/index.html
	$(MAKE) -C $(TRYLOBITE) DISK=$(abspath $@.tmp) BLOCKS=$(BLOCKS) ENABLED="dhcp httpd" $(abspath $@.tmp)
	$(TRYLOBITE)/tools/fs.py www $@.tmp out
	rm -rf $@.svc && mkdir $@.svc
	{ cat $(TRYLOBITE)/usr/share/svc/httpd; echo recheck=86400; echo log.disabled=1; } > $@.svc/httpd
	$(TRYLOBITE)/tools/fs.py services $@.tmp $@.svc httpd
	rm -rf $@.svc
	mv $@.tmp $@

# /try/: detrytus's rust/wasm module, and a trylobite disk with no
# services that want a network (the browser's machine has none). Both
# gzipped; the page unpacks them. Needs the wasm32-unknown-unknown target.
# DETRYTUS_SRC, not DETRYTUS: trylobite's tools/fs.py reads $DETRYTUS as
# the detrytus binary, and make exports command-line variables to it.
try: static/try/detrytus.wasm.gz static/try/disk.img.gz

static/try/detrytus.wasm.gz: FORCE
	cargo build --manifest-path $(DETRYTUS_SRC)/Cargo.toml --release -p detrytus-wasm --target wasm32-unknown-unknown
	gzip -9cn $(DETRYTUS_SRC)/target/wasm32-unknown-unknown/release/detrytus_wasm.wasm > $@

static/try/disk.img.gz: FORCE
	$(MAKE) -C $(TRYLOBITE) DISK=$(abspath try.img.tmp) BLOCKS=$(BLOCKS) ENABLED="" $(abspath try.img.tmp)
	gzip -9cn try.img.tmp > $@
	rm -f try.img.tmp

FORCE:

run: site.img
	detrytus run --live --net user --forward $(PORT):80 --disk site.img

test: out/index.html
	uv run python -m unittest discover tests
	node --test tests/*.test.js

check:
	uv run ruff check build.py tests
	uv run ruff format --check build.py tests

clean:
	rm -rf out site.img site.img.tmp site.img.svc try.img.tmp static/try/*.gz
