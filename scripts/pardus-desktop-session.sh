#!/usr/bin/env bash
set -euo pipefail
mode=$1
app=$2
out=$3
testapp() {
  "$app/resources/dersteyim/bin/node" /work/scripts/pardus-ui.cjs "$app" "$out"
}
if [[ "$mode" == xvfb ]]; then testapp; exit; fi
export XDG_RUNTIME_DIR="$(mktemp -d)" XDG_CURRENT_DESKTOP=GNOME LIBGL_ALWAYS_SOFTWARE=1 XDG_SESSION_TYPE=x11 LANG=tr_TR.UTF-8
shell=
cleanup() { [[ -z "$shell" ]] || kill "$shell" 2>/dev/null || true; rm -rf "$XDG_RUNTIME_DIR"; }
trap cleanup EXIT
if [[ "$mode" == gnome-x11 ]]; then
  gnome-shell --x11 --replace --sm-disable > "$out/gnome-oturum.log" 2>&1 &
  shell=$!
  ready=0
  for _ in {1..75}; do
    id=$(xprop -root _NET_SUPPORTING_WM_CHECK | grep -oE '0x[0-9a-f]+' | head -1 || true)
    if [[ -n "$id" ]] && xprop -id "$id" _NET_WM_NAME | grep -qiE 'GNOME Shell|Mutter'; then ready=1; break; fi
    kill -0 "$shell" 2>/dev/null || break
    sleep 0.4
  done
  (( ready )) || { cat "$out/gnome-oturum.log"; exit 1; }
  xprop -id "$id" _NET_WM_NAME | tee "$out/gnome-dogrulama.txt"
  export CI_OZONE=x11
else
  MUTTER_DEBUG_DUMMY_MODE_SPECS=1600x1100 gnome-shell --nested --wayland --sm-disable > "$out/gnome-oturum.log" 2>&1 &
  shell=$!
  ready=0
  for _ in {1..75}; do
    for socket in "$XDG_RUNTIME_DIR"/wayland-*; do
      if [[ -S "$socket" ]]; then
        export WAYLAND_DISPLAY="${socket##*/}"
        if timeout 2s wayland-info > "$out/gnome-dogrulama.txt" 2>/dev/null; then ready=1; break 2; fi
      fi
    done
    kill -0 "$shell" 2>/dev/null || break
    sleep 0.4
  done
  (( ready )) || { cat "$out/gnome-oturum.log"; exit 1; }
  export XDG_SESSION_TYPE=wayland CI_OZONE=wayland
  export CI_PARENT_DISPLAY="$DISPLAY"
  xdotool mousemove 550 450 key Escape
  sleep 0.6
  unset DISPLAY
fi
kill -0 "$shell"
testapp
kill -0 "$shell"
