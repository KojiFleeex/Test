#!/usr/bin/env bash
# Sheet of the stills after `render3d.js <ep> --still shots`:  sheet.sh <episode_dir> out.jpg [cols] [all]
# default = the mid still of every shot (270x480 tiles); 4th arg "all" = start/mid/end of every shot (180x320 tiles).
ep="$1"; out="$2"; cols="${3:-7}"; mode="${4:-mid}"; d="$(realpath "$ep")/stills"; L=$(mktemp)
ls "$d" | python3 -c "import sys;fs=sorted(sys.stdin.read().split(),key=lambda f:float(f[1:-4]));fs=fs if '$mode'=='all' else fs[1::3];print('\n'.join(\"file '$d/\"+f+\"'\" for f in fs))" > "$L"
n=$(wc -l < "$L"); rows=$(( (n + cols - 1) / cols )); sz=$([ "$mode" = all ] && echo 180:320 || echo 270:480)
ffmpeg -v error -y -f concat -safe 0 -i "$L" -vf "scale=$sz,tile=${cols}x${rows}" -frames:v 1 "$out" && echo "$out ($n stills)"; rm -f "$L"
