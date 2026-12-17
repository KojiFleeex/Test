import json, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
src=sys.argv[1]; out=sys.argv[2]
raw=subprocess.run(["ffmpeg","-v","error","-i",src,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
a=np.frombuffer(raw,np.float32)
m=WhisperModel("medium.en",device="cpu",compute_type="int8")
segs,_=m.transcribe(a,word_timestamps=True,language="en")
W=[{"w":w.word.strip(),"s":round(w.start,3),"e":round(w.end,3)} for s in segs for w in s.words]
json.dump(W,open(out,"w"),indent=0); print(len(W),"words, end",W[-1]["e"])
