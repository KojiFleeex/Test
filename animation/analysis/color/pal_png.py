import json,pandas as pd,numpy as np
from PIL import Image,ImageDraw,ImageFont
pal=json.load(open('palettes.json')); df=pd.read_csv('frames_all.csv')
more=json.load(open('more.json'))
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
except: F=FB=ImageFont.load_default()
def tc(h):
    r,g,b=[int(h[i:i+2],16) for i in (1,3,5)]; return (0,0,0) if .2126*r+.7152*g+.0722*b>130 else (255,255,255)
for m,p in pal.items():
    d=df[df.mood==m]; mm=d.median(numeric_only=True)
    im=Image.new('RGB',(1000,430),(24,24,28)); dr=ImageDraw.Draw(im)
    dr.text((16,10),f'{m}  (n={len(d)} Frames)',font=FB,fill=(255,255,255))
    s=f"Y mean {mm.Ymean:.2f} med {mm.Ymed:.2f} p2 {mm.Yp2:.2f} p98 {mm.Yp98:.2f} std {mm.Ystd:.2f} | S {mm.Smean:.2f} | C*p50 {mm.Cp50:.0f} p90 {mm.Cp90:.0f} | vig {more['mood:'+m]['corner_over_center']:.2f}"
    dr.text((16,42),s,font=F,fill=(210,210,210))
    x=16; w=(1000-32)//len(p)
    for hexv,share,y in p:
        dr.rectangle([x,70,x+w-4,230],fill=hexv); dr.text((x+6,200),hexv,font=F,fill=tc(hexv)); dr.text((x+6,76),f'{share*100:.0f}%',font=F,fill=tc(hexv)); x+=w
    # frame thumbs
    fs=list(d.file); sel=[fs[int(i)] for i in np.linspace(0,len(fs)-1,min(6,len(fs)))]
    x=16
    for f in sel:
        t=Image.open(f'f/{f}.png').resize((150,120),Image.LANCZOS); # crop centre portion
        t=Image.open(f'f/{f}.png').crop((0,140,480,700)).resize((150,175)); im.paste(t,(x,245)); x+=160
    dr.text((16,415-0),'hi15%: '+more['mood:'+m]['hi']+'  lo15%: '+more['mood:'+m]['lo']+'  black pt: '+more['mood:'+m]['bp']+'  white pt: '+more['mood:'+m]['wp'],font=F,fill=(200,200,200))
    im.save(f'palette_{m}.png')
