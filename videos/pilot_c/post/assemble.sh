#!/bin/sh
# frames + captions + mix -> final mp4 (1080x1920, 24 fps)
set -e
cd "$(dirname "$0")"
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i ../frames/f_%04d.png -i mix.wav \
  -vf "scale=1080:1920:flags=lanczos,ass=captions.ass" \
  -af "loudnorm=I=-14:TP=-1.0:LRA=7" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "../Why Egyptians Threw Away The Brain.mp4"
echo done
