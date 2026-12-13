import sys, os, glob
from PIL import Image, ImageDraw
d=sys.argv[1]; fs=sorted(glob.glob(os.path.join(d,'f','*.jpg'))); out=os.path.join(d,'sheets'); os.makedirs(out,exist_ok=True)
# one sheet = 2 seconds = 60 frames, every 3rd frame -> 20 tiles 5x4
W=180
for si in range(0,len(fs),60):
    sel=fs[si:si+60:3]; ims=[Image.open(p) for p in sel]
    h=int(ims[0].height*W/ims[0].width); sh=Image.new('RGB',(W*5,h*4),'black'); dr=ImageDraw.Draw(sh)
    for k,im in enumerate(ims):
        x,y=(k%5)*W,(k//5)*h; sh.paste(im.resize((W,h)),(x,y)); n=si+k*3
        dr.rectangle([x,y,x+70,y+14],fill='black'); dr.text((x+2,y+1),f"f{n} {n/30:.1f}s",fill='yellow')
    sh.save(os.path.join(out,f"s_{si//60:03d}.jpg"),quality=85)
