import numpy as np, scipy.io.wavfile as w
from scipy import signal
from PIL import Image, ImageDraw
import sys
for i in range(1,8):
    sr,x=w.read(f"v0{i}.wav"); x=x.astype(np.float64)/32768
    f,t,S=signal.stft(x,sr,nperseg=2048,noverlap=2048-512)
    D=20*np.log10(np.abs(S)+1e-9); sel=f<=12000; D=D[sel]; fs=f[sel]
    mx=np.percentile(D,99.9); D=np.clip((D-(mx-75))/75,0,1)
    W=1600;H=520
    im=Image.fromarray((D[::-1]*255).astype(np.uint8)).resize((W,H),Image.BILINEAR)
    # colormap
    a=np.array(im)/255.
    rgb=np.stack([np.clip(a*3-1,0,1),np.clip(a*3-0.5-np.abs(a-0.5)*2,0,1)**1,np.clip(1.5-np.abs(a*3-0.8),0,1)*(a>0)],-1)
    img=Image.fromarray((rgb*255).astype(np.uint8)); d=ImageDraw.Draw(img)
    dur=len(x)/sr
    for s in range(0,int(dur)+1,5):
        px=s/dur*W; d.line([(px,0),(px,H)],fill=(90,90,90)); d.text((px+2,2),f"{s}s",fill=(255,255,255))
    for hz in (500,1000,2000,4000,8000):
        py=H-hz/12000*H; d.line([(0,py),(W,py)],fill=(90,90,90)); d.text((2,py-10),f"{hz}",fill=(255,255,255))
    img.save(f"v0{i}_spec.png")
