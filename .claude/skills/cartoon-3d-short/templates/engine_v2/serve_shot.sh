#!/bin/bash
# inline importmap then screenshot: serve_shot.sh page.html out.png [query]
cd "$(dirname "$0")"; src=$1; out=$2; q=$3
sed -e "/<!--#importmap-->/r importmap.html" -e "/<!--#importmap-->/d" $src > _run_$src
node shot.cjs "_run_$src?$q" $out 540 960 | grep -v "^$" | head -20
