# V3 voice: natural take (VoiceStudio "Bloky Algenib" 86afe9ab, speed 1.0, no atempo) + story-beat pauses
# inserted in existing silences (midpoint of the gap after the word). Tail = silent end image.
import json, numpy as np, subprocess, wave
SR = 48000
W = json.load(open("words_take.json"))
a = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","voice_v3_take.wav","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32)
PAUSE = {"Ami.": 0.5, "go.": 0.8, "message.": 0.6, "go?": 0.4, "on.": 0.6}   # beats: name/gaze, release, slow-mo end, question, landing/map
ins = []
for i, w in enumerate(W[:-1]):
    if w["w"] in PAUSE and not (w["w"] == "message." and W[i+1]["w"] != "The"):
        ins.append(((w["e"] + W[i+1]["s"]) / 2, PAUSE[w["w"]]))
out, p = [], 0
for t, d in ins:
    k = int(t * SR); out += [a[p:k], np.zeros(int(d * SR), np.float32)]; p = k
out += [a[p:], np.zeros(int(2.0 * SR), np.float32)]
y = np.concatenate(out); y = (np.clip(y, -1, 1) * 32767).astype(np.int16)
w = wave.open("voice.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close()
print("inserted", [(round(t,2), d) for t, d in ins], "->", round(len(y) / SR, 2), "s")
