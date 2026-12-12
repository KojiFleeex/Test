import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; files=sys.argv[2:]
W,H=960,540; cols=2; rows=(len(files)+1)//2
im=Image.new('RGB',(W*cols,H*rows))
d=ImageDraw.Draw(im)
for i,f in enumerate(files):
    a=Image.open(f).convert('RGB').resize((W,H)); x,y=(i%cols)*W,(i//cols)*H; im.paste(a,(x,y)); d.text((x+8,y+8),f.split('/')[-1],fill=(255,255,0))
im.save(out)
