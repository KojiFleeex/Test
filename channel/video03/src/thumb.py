from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import sys
ST='/home/user/studio/studio/episodes/w05_g2/stills/'; F='/home/user/studio/studio/episodes/w05_g2/fonts/LilitaOne-Regular.ttf'
W,H=1920,1080
L=Image.open(ST+'t900.50.png').convert('RGB'); R=Image.open(ST+'t920.50.png').convert('RGB')
# left: crushed face, zoom
L=L.crop((560,0,1460,1080))
L=ImageEnhance.Color(L).enhance(.85); 
tint=Image.new('RGB',L.size,(70,40,90)); L=Image.blend(L,tint,.12)
R=R.resize((1920,1080))
R=ImageEnhance.Color(R).enhance(1.15); R=ImageEnhance.Contrast(R).enhance(1.06)
can=Image.new('RGB',(W,H)); can.paste(R,(360,0)); 
# diagonal split mask for left panel
m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); x0,x1=860,700
d.polygon([(0,0),(x0,0),(x1,H),(0,H)],fill=255)
Lc=Image.new('RGB',(W,H)); Lc.paste(L,(-40,0)); can.paste(Lc,(0,0),m)
d=ImageDraw.Draw(can)
# zigzag lightning divider
pts=[(x0,0),(x0-40,300),(x0+20,330),(x1-30,700),(x1+30,720),(x1,H)]
for w,c in [(34,(20,14,30)),(18,(255,214,40))]: d.line(pts,fill=c,width=w,joint='curve')
def txt(s,xy,size,fill,stroke=10,anchor='la',rot=0):
    f=ImageFont.truetype(F,size); tmp=Image.new('RGBA',(W,H),(0,0,0,0)); td=ImageDraw.Draw(tmp)
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sh); sd.text((xy[0]+8,xy[1]+10),s,font=f,fill=(0,0,0,150),anchor=anchor,stroke_width=stroke,stroke_fill=(0,0,0,150))
    sh=sh.filter(ImageFilter.GaussianBlur(8)); td.text(xy,s,font=f,fill=fill,anchor=anchor,stroke_width=stroke,stroke_fill=(18,12,26))
    tmp=Image.alpha_composite(sh,tmp)
    if rot: tmp=tmp.rotate(rot,center=xy,resample=Image.BICUBIC)
    can.paste(tmp,(0,0),tmp)
# chips
def chip(s,xy,bg,fg):
    f=ImageFont.truetype(F,64); b=d.textbbox(xy,s,font=f); pad=22
    d.rounded_rectangle((b[0]-pad,b[1]-pad+4,b[2]+pad,b[3]+pad),radius=18,fill=bg,outline=(18,12,26),width=6); d.text(xy,s,font=f,fill=fg)
chip('DAY 1',(60,50),(235,60,70),(255,255,255))
chip('YEAR 1',(1600,50),(40,200,120),(255,255,255))
txt('10x',(40,715),215,(255,214,40),stroke=14,rot=4)
txt('GRAVITY',(50,925),118,(255,255,255),stroke=11,rot=4)
can=can.filter(ImageFilter.UnsharpMask(2,60,3))
can.save('/home/user/Test/channel/video03/thumbnail.png'); can.resize((640,360)).save('th_prev.jpg',quality=90)
