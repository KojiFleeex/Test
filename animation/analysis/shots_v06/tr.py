import sys,subprocess
from PIL import Image,ImageDraw
import numpy as np
# usage: tr.py name f1 f2 ...
name=sys.argv[1]; fr=[int(x) for x in sys.argv[2:]]
raw=np.fromfile('hi.raw',np.uint8).reshape(-1,284,160,3)
W,H=160,284
im=Image.new('RGB',(W*min(len(fr),8),H*((len(fr)+7)//8)))
for k,f in enumerate(fr):
    t=Image.fromarray(raw[f]);ImageDraw.Draw(t).text((3,3),str(f),fill=(255,255,0))
    im.paste(t,((k%8)*W,(k//8)*H))
im.save(f'tr/{name}.jpg',quality=80)
