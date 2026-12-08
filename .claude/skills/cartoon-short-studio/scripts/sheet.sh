#!/usr/bin/env bash
# Mid-frame sheet of every shot after `render3d.js <ep> --still shots`:  sheet.sh <episode_dir> out.jpg [cols]
ep="$1"; out="$2"; cols="${3:-7}"; d="$ep/stills"
ls "$d" | python3 -c "import sys;fs=sorted(sys.stdin.read().split(),key=lambda f:float(f[1:-4]));print('\n'.join(\"file '$d/\"+f+\"'\" for f in fs[1::3]))" > /tmp/_mids.txt
n=$(wc -l < /tmp/_mids.txt); rows=$(( (n + cols - 1) / cols ))
ffmpeg -v error -y -f concat -safe 0 -i /tmp/_mids.txt -vf "scale=270:480,tile=${cols}x${rows}" -frames:v 1 "$out" && echo "$out ($n shots)"
