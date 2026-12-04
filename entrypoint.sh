#!/bin/sh
# Boot the site's trylobite disk on detrytus and serve it on port 80.
#
# Three things here are not obvious:
#
# - The disk is copied from the image at every start, so every boot is
#   of the same known disk. The machine writes to its disk as it runs
#   (access times, at least); a restart forgets that, which is fine.
#
# - The console's input never ends. trylobite always starts a shell on
#   the console, and the shell exits at end of input, which powers the
#   machine off. A container's stdin is /dev/null, so detrytus reads a
#   FIFO instead, opened for reading and writing: it holds its own
#   writer, so a read waits forever rather than seeing end of input.
#   detrytus is exec'd with it, so it is the process a stop signals.
#
# - detrytus' --forward listens on 127.0.0.1 only, which a published
#   container port does not reach (it arrives on the container's own
#   address). socat listens on every address at PORT and relays each
#   connection to the forward at INNER. If socat ends, it takes the
#   machine with it, so the container stops rather than running on
#   unreachable; if the machine ends, the container's init exits and
#   the kernel ends socat with the rest of the container.
#
# detrytus has no SIGTERM handler, so a stop ends it at once, as long as
# it is not PID 1 (PID 1 ignores signals it does not handle): run the
# container with an init (podman --init, RunInit=true in a quadlet).
#
# The paths and ports can be set from the environment, to run this
# outside a container.
set -eu

image=${SITE_IMAGE:-/site/site.img}
scratch=${SITE_SCRATCH:-/run/site}
port=${SITE_PORT:-80}
inner=${SITE_INNER_PORT:-8080}

mkdir -p "$scratch"
rm -f "$scratch/site.img" "$scratch/console"
cp "$image" "$scratch/site.img"
mkfifo "$scratch/console"

# $$ is this shell, which the exec below makes detrytus.
(
	socat "TCP-LISTEN:$port,fork,reuseaddr" "TCP:127.0.0.1:$inner" </dev/null || true
	echo "detrytus-site: the relay on port $port ended; stopping the machine" >&2
	kill -TERM $$ 2>/dev/null || true
) &

exec detrytus run --live --net user --forward "$inner:80" --disk "$scratch/site.img" \
	<>"$scratch/console"
