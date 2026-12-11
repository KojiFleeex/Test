#!/bin/bash
# render shots a b c in parallel -> out/o_*.png + out/sheet.jpg
cd "$(dirname "$0")"
for s in ${SHOTS:-a b c}; do ( sed -e "/<!--#importmap-->/r importmap.html" -e "/<!--#importmap-->/d" t_terrain.html > _run_t_$s.html; node shot.cjs "_run_t_$s.html?shot=$s&$1" out/o_$s.png 540 960 2>&1 | grep -v "^$\|GL Driver" ) & done; wait
python3 -c "
from PIL import Image
ims=[Image.open(f'out/o_{s}.png') for s in 'abc']
c=Image.new('RGB',(540*3,960))
for k,i in enumerate(ims): c.paste(i,(540*k,0))
c.save('out/sheet.jpg',quality=88)"
