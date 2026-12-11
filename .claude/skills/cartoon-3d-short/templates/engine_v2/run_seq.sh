#!/bin/bash
# run_seq.sh page.html outdir f0 f1 [query]  (inlines importmap)
cd "$(dirname "$0")"; sed -e "/<!--#importmap-->/r importmap.html" -e "/<!--#importmap-->/d" $1 > _run_$1
node seq.cjs "_run_$1" $2 $3 $4 540 960 "$5"
