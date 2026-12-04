# make            render the site into out/
# make disk       a trylobite disk image (site.img) that serves it
# make run        boot that disk, the site on http://localhost:8080/
#
# TRYLOBITE is a trylobite checkout. Its own build makes the disk, with
# httpd and dhcp enabled (no sshd: only port 80 is forwarded), and then
# `tools/fs.py www` puts out/ in /var/www over its placeholder index.html.

TRYLOBITE ?= ../trylobite
PORT ?= 8080
BLOCKS ?= 243

SOURCES := build.py $(wildcard content/*.md img/*.svg static/*)

.PHONY: all disk run check clean
all: out/index.html

out/index.html: $(SOURCES)
	uv run build.py out

disk: site.img
site.img: out/index.html
	$(MAKE) -C $(TRYLOBITE) DISK=$(abspath $@.tmp) BLOCKS=$(BLOCKS) ENABLED="dhcp httpd" $(abspath $@.tmp)
	$(TRYLOBITE)/tools/fs.py www $@.tmp out
	mv $@.tmp $@

run: site.img
	detrytus run --live --net user --forward $(PORT):80 --disk site.img

check:
	uv run ruff check build.py
	uv run ruff format --check build.py

clean:
	rm -rf out site.img site.img.tmp
