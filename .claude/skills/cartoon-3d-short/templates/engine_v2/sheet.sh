#!/bin/bash
# render the rig contact sheet: sheet.sh out.png
cd "$(dirname "$0")"
sed -e "/<!--#importmap-->/r importmap.html" -e "/<!--#importmap-->/d" t_rig.html > _run_t_rig.html
node shot.cjs "_run_t_rig.html?shot=${2:-sheet}" "$1" 1620 1920 | grep -v "GPU stall" | head -20
