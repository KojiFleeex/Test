import sys, json
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
import subprocess, numpy as np
pcm = subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32)/32768
segs, _ = m.transcribe(audio, word_timestamps=True, language="en", beam_size=5)
W = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump(W, open(sys.argv[2], "w"), indent=0)
print(len(W), "words; last end", W[-1]["e"])
gaps = [(round(W[i+1]["s"] - W[i]["e"], 2), W[i]["w"]) for i in range(len(W)-1)]
print("gaps>0.25:", [g for g in gaps if g[0] > 0.25])
