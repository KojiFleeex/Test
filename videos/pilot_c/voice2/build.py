"""Tight-cut ElevenLabs lines into one punchy narration (shorts delivery: fast, steady, compressed).
usage: python build.py <prefix> <tempo>  -> <prefix>_vo.wav (48 kHz mono) + <prefix>_lines.json
"""
import json, subprocess, sys
import numpy as np

SR = 48000
pre, tempo = sys.argv[1], float(sys.argv[2])
# gap BEFORE each line (s): tight run, deadpan beats before the two punchlines
GAPS = [0.0, 0.10, 0.08, 0.10, 0.12, 0.10, 0.12, 0.10, 0.45, 0.35]


def load(f):
    a = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", str(SR),
                        "-af", f"atempo={tempo}", "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(a, np.float32).copy()


def trim(y, thr_db=-42, pad=0.03):
    env = np.convolve(np.abs(y), np.ones(240) / 240, "same")
    on = np.where(env > 10 ** (thr_db / 20))[0]
    a, b = max(on[0] - int(pad * SR), 0), min(on[-1] + int(pad * SR), len(y))
    return y[a:b]


out, lines, t = [], [], 0.25  # short lead-in
out.append(np.zeros(int(t * SR), np.float32))
for i, g in enumerate(GAPS):
    y = trim(load(f"{pre}_{i}.mp3"))
    if i:
        out.append(np.zeros(int(g * SR), np.float32)); t += g
    lines.append({"i": i, "start": round(t, 3), "end": round(t + len(y) / SR, 3)})
    out.append(y); t += len(y) / SR
out.append(np.zeros(int(0.6 * SR), np.float32))
v = np.concatenate(out)
raw = f"/tmp/{pre}_raw.f32"
v.tofile(raw)
# broadcast chain: HPF, de-mud, presence, compression, limiter
af = ("highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=3,"
      "equalizer=f=9000:t=h:w=1:g=1.5,acompressor=threshold=-20dB:ratio=4:attack=5:release=80:makeup=4,"
      "alimiter=limit=0.89")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw,
                "-af", af, f"{pre}_vo.wav"], check=True)
json.dump(lines, open(f"{pre}_lines.json", "w"), indent=1)
print(pre, "dur", round(t + 0.6, 2), "words/s", round(90 / (t - 0.25), 2))
