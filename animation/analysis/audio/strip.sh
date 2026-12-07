# usage: strip.sh vid t0 step n out
v=$1; t0=$2; st=$3; n=$4; out=$5
rm -f /tmp/claude-0/s/737107970028/scratchpad/s_*.png
for k in $(seq 0 $((n-1))); do t=$(python3 -c "print($t0+$k*$st)"); ffmpeg -v error -y -ss $t -i ../../src_links/$v.mp4 -frames:v 1 -vf scale=240:-1 /tmp/claude-0/s/737107970028/scratchpad/s_$(printf %02d $k).png; done
ffmpeg -v error -y -framerate 1 -i /tmp/claude-0/s/737107970028/scratchpad/s_%02d.png -vf tile=${n}x1 -frames:v 1 $out
