#!/usr/bin/env bash
cd "$(dirname "$0")" || exit
UUID="water-glasses@juliosantos73.github.io"
XDG_DATA_HOME="$(mktemp -d)"
export XDG_DATA_HOME
mkdir -p "$XDG_DATA_HOME/gnome-shell/extensions"
cp -r "$UUID" "$XDG_DATA_HOME/gnome-shell/extensions/"
glib-compile-schemas "$XDG_DATA_HOME/gnome-shell/extensions/$UUID/schemas"
dbus-run-session -- bash -c "(sleep 5; gnome-extensions enable $UUID) & gnome-shell --devkit --wayland"
