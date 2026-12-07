import numpy as np, scipy.io.wavfile as w, sys
from scipy import signal
from PIL import Image, ImageDraw
n,t0,t1,fmax,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
sr,x=w.read(n+".wav"); x=x.astype(float)/32768
x=x[int(t0*sr):int(t1*sr)]
f,t,S=signal.stft(x,sr,nperseg=1024,noverlap=1024-128)
D=20*np.log10(np.abs(S)+1e-9); D=D[f<=fmax]
D=np.clip((D-(-105))/65,0,1)
W=1500;H=500
a=np.array(Image.fromarray((D[::-1]*255).astype(np.uint8)).resize((W,H),Image.BILINEAR))/255.
rgb=np.stack([np.clip(a*2.5-0.8,0,1),np.clip(a*2.5-1.4,0,1),np.clip(a*3,0,1)*(1-np.clip(a*1.2-0.5,0,1))],-1)
im=Image.fromarray((rgb*255).astype(np.uint8)); d=ImageDraw.Draw(im)
for s in np.arange(np.ceil(t0),t1,1):
    px=(s-t0)/(t1-t0)*W; d.line([(px,0),(px,H)],fill=(70,70,70)); d.text((px+2,2),f"{s:.0f}s",fill=(255,255,255))
for hz in range(1000,int(fmax)+1,1000):
    py=H-hz/fmax*H; d.line([(0,py),(W,py)],fill=(70,70,70)); d.text((2,py-10),f"{hz}",fill=(255,255,255))
im.save(out)
