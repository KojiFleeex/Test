import json, numpy as np, subprocess, sys, wave
W=json.load(open("words_raw.json"))
raw=subprocess.run(["ffmpeg","-v","error","-i","voice_raw.wav","-ac","1","-ar","48000","-f","f32le","-"],capture_output=True).stdout
a=np.frombuffer(raw,np.float32); SR=48000; KEEP=float(sys.argv[1]) if len(sys.argv)>1 else .16
cuts=[]
for i in range(len(W)-1):
    g=W[i+1]["s"]-W[i]["e"]
    if g>KEEP+.04:
        mid=(W[i]["e"]+W[i+1]["s"])/2; rem=g-KEEP
        cuts.append((mid-rem/2,mid+rem/2))
out=[];p=0;F=int(.01*SR)
for s,e in cuts:
    s=int(s*SR);e=int(e*SR); seg=a[p:s].copy(); seg[-F:]*=np.linspace(1,0,F); out.append(seg); p=e
    nxt=a[p:p+F].copy()
seg=a[p:].copy(); out.append(seg)
for k in range(1,len(out)): out[k][:F]*=np.linspace(0,1,F)
y=np.concatenate(out); y=(np.clip(y,-1,1)*32767).astype(np.int16)
w=wave.open("voice_cut.wav","wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(y.tobytes());w.close()
print("cut",len(cuts),"->",len(y)/SR,"s")
