import numpy as np, math, wave, subprocess, os
from PIL import Image, ImageDraw
W,H,FPS,DUR=1280,720,30,6.0
src=Image.open('zed_thumbnail.webp').convert('RGB'); SW,SH=src.size
def ease(x): x=min(max(x,0),1); return x*x*(3-2*x)
# (t, cx, cy, zoom)
K=[(0,540,470,2.6),(1.4,540,470,2.4),(1.8,1390,520,2.3),(2.8,1390,520,2.1),(3.3,1020,430,2.0),(4.2,1020,430,1.9),(5.0,836,470,1.0),(6.0,836,470,1.07)]
def cam(t):
    for a,b in zip(K,K[1:]):
        if a[0]<=t<=b[0]:
            e=ease((t-a[0])/(b[0]-a[0])); return tuple(a[i]+(b[i]-a[i])*e for i in (1,2,3))
    return K[-1][1:]
beats=[0.2,0.75,1.3]
def pulse(t):
    return sum(0.035*math.exp(-((t-b)%100)*9) for b in beats if t>=b)+0.0
def shake(t):
    s=0
    for t0,amp in((1.8,28),(4.9,22)):
        if t>=t0: s+=amp*math.exp(-(t-t0)*6)
    return s*math.sin(t*95),s*math.cos(t*83)*0.7
def frame(t):
    cx,cy,z=cam(t); z*=1+pulse(t)+ (0.06*math.exp(-(t-1.8)*8) if t>=1.8 else 0)
    if 3.3<=t<=4.2: z*=1+0.02*abs(math.sin((t-3.3)*12.5))
    dx,dy=shake(t); cx+=dx;cy+=dy
    w=SW/z;h=w*SH/SW
    cx=min(max(cx,w/2),SW-w/2);cy=min(max(cy,h/2),SH-h/2)
    im=src.resize((W,H),Image.BICUBIC,box=(cx-w/2,cy-h/2,cx+w/2,cy+h/2))
    a=np.asarray(im).astype(np.float32)
    # red alarm tint on the clock section, flash on owl hit
    red=0
    if 3.3<=t<=4.4: red=0.18*abs(math.sin((t-3.3)*12.5))
    if 1.8<=t<2.0: red=max(red,0.55*(1-(t-1.8)/0.2))
    if t>=4.9 and t<5.0: red=0.4*(1-(t-4.9)/0.1)
    a[...,0]=a[...,0]*(1-red)+255*red
    # vignette
    yy,xx=np.mgrid[0:H,0:W];v=1-0.35*(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)
    a*=np.clip(v,0.4,1)[...,None]
    return a
os.makedirs('frames',exist_ok=True)
N=int(DUR*FPS)
for i in range(N):
    t=i/FPS
    sp=abs(cam(t+0.02)[0]-cam(t-0.02)[0])/0.04
    n=5 if sp>400 else 1
    acc=sum(frame(t+(k-(n-1)/2)*0.007) for k in range(n))/n
    im=Image.fromarray(np.clip(acc,0,255).astype(np.uint8))
    if n>1:  # speed lines during whip
        d=ImageDraw.Draw(im,'RGBA');rng=np.random.default_rng(i)
        for _ in range(26):
            y=int(rng.integers(0,H));l=int(rng.integers(300,900));x=int(rng.integers(0,W))
            d.line([(x,y),(x+l,y)],fill=(255,255,255,70),width=int(rng.integers(1,4)))
    im.save(f'frames/{i:04d}.png')
# audio
SR=44100;n=int(SR*DUR);au=np.zeros(n);tt=np.arange(n)/SR
def add(t0,sig):
    i=int(t0*SR);j=min(n,i+len(sig));au[i:j]+=sig[:j-i]
def thump(f=55,d=0.25,g=1.0):
    x=np.arange(int(SR*d))/SR;return g*np.sin(2*np.pi*f*x)*np.exp(-x*18)
for b in beats: add(b,thump());add(b+0.17,thump(60,0.2,0.7))
rng=np.random.default_rng(1)
x=np.arange(int(SR*0.5))/SR;add(1.3,rng.normal(0,1,len(x))*np.sin(np.pi*x/0.5)**2*0.25)
add(1.8,thump(45,0.8,1.6)+rng.normal(0,1,int(SR*0.8))*np.exp(-np.arange(int(SR*0.8))/SR*14)*0.3)
add(4.9,thump(40,0.9,1.7))
for k in range(4):
    x=np.arange(int(SR*0.12))/SR;add(3.3+k*0.25,0.25*np.sign(np.sin(2*np.pi*1000*x)))
au=np.tanh(au*0.9)*0.8
with wave.open('a.wav','wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((au*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i','frames/%04d.png','-i','a.wav','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-c:a','aac','-shortest','zed_clip_v1.mp4'],check=True)
