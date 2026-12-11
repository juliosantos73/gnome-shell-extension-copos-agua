#!/usr/bin/env bash
# Builds the extension package (dist/*.shell-extension.zip) and tests it
# in a nested GNOME Shell session. Use --no-test to only build the package.
set -euo pipefail
cd "$(dirname "$0")"

UUID="water-glasses@juliosantos73.github.io"
DIST="$PWD/dist"
ZIP="$DIST/$UUID.shell-extension.zip"

mkdir -p "$DIST"
gnome-extensions pack --extra-source=assets --out-dir="$DIST" --force "$UUID"
unzip -l "$ZIP"

if [[ "${1:-}" == "--no-test" ]]; then
    exit 0
fi

# The data and cache dirs must be on the same filesystem, or the install fails
T="$(mktemp -d)"
XDG_DATA_HOME="$T" XDG_CACHE_HOME="$T/cache" dbus-run-session -- bash -c \
    "gnome-extensions install '$ZIP' && \
     { (sleep 5; gnome-extensions enable $UUID) & \
       gnome-shell --devkit --wayland; }"
