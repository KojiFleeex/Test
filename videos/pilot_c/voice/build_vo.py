import numpy as np, soundfile as sf, json
from kokoro_onnx import Kokoro
k = Kokoro("/root/tts/kokoro-v1.0.onnx", "/root/tts/voices-v1.0.bin")
parts=[]; t=0.4; lines=[]; sr=24000
parts.append(np.zeros(int(0.4*sr)))
for row in open("lines.txt"):
    gap, text = row.strip().split("|",1)
    g=float(gap); parts.append(np.zeros(int(g*sr))); t+=g
    s, sr = k.create(text, voice="bm_george", speed=1.0, lang="en-gb")
    # trim leading/trailing silence
    nz=np.where(np.abs(s)>0.01)[0]; s=s[max(nz[0]-240,0):nz[-1]+480]
    lines.append({"text":text,"start":round(t,3),"end":round(t+len(s)/sr,3)})
    parts.append(s); t+=len(s)/sr
parts.append(np.zeros(int(1.2*sr)))
a=np.concatenate(parts); sf.write("voice.wav", a, sr)
json.dump(lines, open("lines.json","w"), indent=1)
print(len(a)/sr); [print(l) for l in lines]
