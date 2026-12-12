"""Script -> voice.wav + timeline.json (segment and estimated word timings).

Usage: python tts.py <episode_dir> [--model-dir DIR]
Uses Kokoro (local, open-source TTS). Model files: kokoro-v1.0.onnx, voices-v1.0.bin
"""
import json, os, re, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ep = sys.argv[1]
model_dir = os.environ.get("KOKORO_DIR", "/tmp/claude-0/s/714727588067/scratchpad/tts")
if "--model-dir" in sys.argv:
    model_dir = sys.argv[sys.argv.index("--model-dir") + 1]

script = json.load(open(os.path.join(ep, "script.json")))
k = Kokoro(os.path.join(model_dir, "kokoro-v1.0.onnx"), os.path.join(model_dir, "voices-v1.0.bin"))
SR = 24000
LEAD = 0.6  # silence before first line


def trim(x, thr=0.012, pad=0.03):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(x), idx[-1] + int(pad * SR))
    return x[a:b]


def word_times(text, start, dur):
    """Estimate per-word timings, weighting by syllable-ish length plus punctuation pauses."""
    words = text.split()
    weights = []
    for w in words:
        core = re.sub(r"[^A-Za-z0-9']", "", w)
        wt = max(1.0, len(core) * 0.9 + 1.5)
        weights.append(wt)
    pauses = [4.0 if re.search(r"[.?!:]$", w) else 2.0 if w.endswith(",") else 0.0 for w in words]
    total = sum(weights) + sum(pauses[:-1])
    t = start
    out = []
    for w, wt, p in zip(words, weights, pauses):
        d = dur * wt / total
        out.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d + dur * p / total
    return out


audio = [np.zeros(int(LEAD * SR), dtype=np.float32)]
t = LEAD
timeline = []
for i, seg in enumerate(script["segments"]):
    s, sr = k.create(seg["text"], voice=seg.get("voice", script["voice"]),
                     speed=seg.get("speed", script["speed"]), lang="en-us")
    assert sr == SR
    s = trim(s.astype(np.float32))
    d = len(s) / SR
    timeline.append({**seg, "i": i, "start": round(t, 3), "end": round(t + d, 3),
                     "words": word_times(seg["text"], t, d)})
    audio.append(s)
    gap = seg.get("gap", 0.25)
    audio.append(np.zeros(int(gap * SR), dtype=np.float32))
    t += d + gap
    print(f"{i:02d} {seg['scene']:6s} {t-d-gap:6.2f}-{t-gap:6.2f}  {seg['text']}")

voice = np.concatenate(audio)
peak = np.max(np.abs(voice))
voice = voice / peak * 0.89
sf.write(os.path.join(ep, "voice.wav"), voice, SR)
json.dump({"title": script["title"], "format": script["format"], "duration": round(len(voice) / SR, 3),
           "segments": timeline}, open(os.path.join(ep, "timeline.json"), "w"), indent=1)
print("duration", len(voice) / SR)
