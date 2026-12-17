# Pausen kuerzen nur in echter Stille (Pegel), nicht nach Whisper-Zeitmarken (die verschluckten "one hundred").
import numpy as np, subprocess, sys, wave
KEEP=float(sys.argv[1]) if len(sys.argv)>1 else .2; TH=-42; SR=48000
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","voice_raw.wav","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32)
H=int(.01*SR); n=len(a)//H
db=20*np.log10(np.sqrt(np.mean(a[:n*H].reshape(n,H)**2,1))+1e-9)
sil=db<TH; cuts=[]; i=0
while i<n:
    if sil[i]:
        j=i
        while j<n and sil[j]: j+=1
        L=(j-i)*.01
        if L>KEEP+.06 and i>0 and j<n:
            mid=(i+j)/2*.01; rem=L-KEEP; cuts.append((mid-rem/2,mid+rem/2))
        i=j
    else: i+=1
out=[];p=0;F=int(.01*SR)
for s,e in cuts:
    s=int(s*SR);e=int(e*SR);seg=a[p:s].copy();seg[-F:]*=np.linspace(1,0,F);out.append(seg);p=e
out.append(a[p:].copy())
for k in range(1,len(out)): out[k][:F]*=np.linspace(0,1,F)
y=(np.clip(np.concatenate(out),-1,1)*32767).astype(np.int16)
w=wave.open("voice_cut_1.00.wav","wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(y.tobytes());w.close()
print("cuts",len(cuts),"->",round(len(y)/SR,2),"s")
