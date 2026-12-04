# The site as a container: trylobite's httpd serving out/, on detrytus.
#
# The build stage makes site.img the way `make disk` does, from the
# trylobite commit trylobite.rev pins, with the detrytus that commit's
# detrytus.rev pins (so the two cannot disagree). The runtime stage holds
# only detrytus, the disk and the entrypoint.
#
# The layers are ordered by how often they change: the toolchain and
# trylobite's own build depend on trylobite.rev alone, so a change to the
# site's pages rebuilds only the last step.

FROM debian:trixie-slim AS build
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# gcc and libc6-dev link the host's Rust (detrytus, tools/fs.py's tryfs).
RUN apt-get update \
	&& apt-get install -y --no-install-recommends \
		ca-certificates curl gcc git libc6-dev make python3 \
	&& rm -rf /var/lib/apt/lists/*

# rustup alone: trylobite's rust-toolchain.toml picks the release.
ENV PATH=/root/.cargo/bin:$PATH
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \
	| sh -s -- -y --no-modify-path --profile minimal --default-toolchain none

COPY --from=ghcr.io/astral-sh/uv:0.13.9 /uv /usr/local/bin/uv
# build.py runs on Debian's Python, with the versions uv.lock names.
ENV UV_PYTHON_DOWNLOADS=never UV_FROZEN=1

COPY trylobite.rev /src/trylobite.rev
WORKDIR /src/trylobite
RUN rev=$(tr -d '[:space:]' < /src/trylobite.rev) \
	&& git init -q \
	&& git remote add origin https://github.com/sgaduuw/trylobite \
	&& git fetch -q --depth 1 origin "$rev" \
	&& git checkout -q FETCH_HEAD \
	&& rustup toolchain install

RUN tools/install-detrytus --root /opt/detrytus
ENV PATH=/opt/detrytus/bin:$PATH

# trylobite's own disk first: it builds the kernel's Rust and every
# program (kept in ~/.cache/trylobite), which the site's disk reuses.
# The Rust build directories (about 2 GB) go in the same step, so that
# no layer, and no build cache, keeps them.
RUN make BLOCKS=243 disk.img kernel && make clean-rust

WORKDIR /src/site
COPY Makefile build.py pyproject.toml uv.lock ./
COPY content content
COPY img img
COPY static static
RUN make disk TRYLOBITE=/src/trylobite && make -C /src/trylobite clean-rust

FROM debian:trixie-slim
RUN apt-get update \
	&& apt-get install -y --no-install-recommends socat \
	&& rm -rf /var/lib/apt/lists/*
COPY --from=build /opt/detrytus/bin/detrytus /usr/local/bin/detrytus
COPY --from=build /src/site/site.img /site/site.img
COPY trylobite.rev /site/trylobite.rev
COPY entrypoint.sh /usr/local/bin/detrytus-site
EXPOSE 80
ENTRYPOINT ["/usr/local/bin/detrytus-site"]
