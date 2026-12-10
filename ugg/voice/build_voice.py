"""Swap-able voice track for the full video.

A "voice set" is just a folder of clips named after the segment ids in
src/video/full/segments.json (h01.wav, h02.wav, ...), from ANY TTS or a human
recording. This script turns it into everything the video needs:

  public/voice/<name>/narration.wav   mastered voice-only track (48 kHz)
  public/voice/<name>/lines/<id>.wav  the trimmed single lines (for editing)
  src/video/full/timing.<name>.json   segment start/duration
  src/video/full/words.<name>.json    whisper word timestamps
  src/video/full/shot_timing.json     cut times for every shot (+ voice name)

usage:
  python3 voice/build_voice.py <name> <clip_dir> [--tempo 1.0] [--whisper-lib PATH]
Then re-render. Nothing in the animation code changes when the voice changes.
"""
import argparse, json, os, re, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FULL = os.path.join(ROOT, "src/video/full")
SR = 48000

ap = argparse.ArgumentParser()
ap.add_argument("name"); ap.add_argument("clips")
ap.add_argument("--tempo", type=float, default=1.0)
ap.add_argument("--whisper-lib", default="")
ap.add_argument("--gap", type=float, default=0.22, help="pause between lines (s)")
ap.add_argument("--video", default="full", help="folder under src/video/ (full = Rome)")
a = ap.parse_args()
FULL = os.path.join(ROOT, "src/video", a.video)

segs = json.load(open(f"{FULL}/segments.json"))
shots = json.load(open(f"{FULL}/shots.json"))
out_dir = f"{ROOT}/public/voice/{a.name}" if a.video == "full" else f"{ROOT}/public/voice/{a.video}/{a.name}"; os.makedirs(f"{out_dir}/lines", exist_ok=True)

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def trim(x, th=0.02):
    i = np.where(np.abs(x) > th)[0]
    return x[max(0, i[0] - int(.04 * SR)): i[-1] + int(.12 * SR)] if len(i) else x

def save(p, x):
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

# 1) concatenate lines with pauses (longer at chapter changes and around Krog's own lines)
parts, t, timing = [np.zeros(int(.35 * SR))], .35, []
for i, s in enumerate(segs):
    x = trim(load(f"{a.clips}/{s['id']}.wav"))
    save(f"{out_dir}/lines/{s['id']}.wav", x)
    timing.append({"id": s["id"], "speaker": s.get("speaker", "narrator"), "start": t, "dur": len(x) / SR})
    nxt = segs[i + 1] if i + 1 < len(segs) else None
    gap = a.gap
    if nxt and nxt.get("chapter") != s.get("chapter"): gap = 0.6
    elif nxt and nxt.get("speaker") != s.get("speaker"): gap = 0.32
    parts += [x, np.zeros(int(gap * SR))]; t += len(x) / SR + gap
raw = f"{out_dir}/_raw.wav"; save(raw, np.concatenate(parts))

# 2) master (tempo, EQ, compression, loudness)
af = (f"atempo={a.tempo}," if a.tempo != 1.0 else "") + \
     "highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=6500:t=q:w=2:g=-2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", af, "-ar", str(SR), f"{out_dir}/narration.wav"], check=True)
os.remove(raw)
k = 1 / a.tempo
for s in timing: s["start"] = round(s["start"] * k, 3); s["dur"] = round(s["dur"] * k, 3)
total = round((t + 1.2) * k, 3)
json.dump({"voice": a.name, "total": total, "segs": timing}, open(f"{FULL}/timing.{a.name}.json", "w"), indent=1)

# 3) whisper word timestamps on the final track
words = []
try:
    if a.whisper_lib: sys.path.insert(0, a.whisper_lib)
    from faster_whisper import WhisperModel
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{out_dir}/narration.wav", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    m = WhisperModel("small.en", device="cpu", compute_type="int8")
    ws, _ = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=1)
    words = [[round(w.start, 3), round(w.end, 3), w.word.strip()] for sgm in ws for w in sgm.words]
except Exception as e:
    print("whisper unavailable, using proportional timing:", e)
json.dump(words, open(f"{FULL}/words.{a.name}.json", "w"))

# 4) shot cut times: cue phrase -> word time (fallback: character position in the line)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
segd = {s["id"]: s for s in segs}; tim = {s["id"]: s for s in timing}
out = []
for sh in shots:
    s, tt = segd[sh["seg"]], tim[sh["seg"]]
    i = s["t"].lower().find(sh["cue"].lower())
    if i < 0: raise SystemExit("cue not found: " + sh["k"] + " " + sh["cue"])
    start = tt["start"] + tt["dur"] * i / len(s["t"])
    if i == 0:
        start = tt["start"] - 0.12
    elif words:
        cue = [norm(w) for w in sh["cue"].split()][:2]
        c = [w for j, w in enumerate(words) if norm(w[2]) == cue[0] and tt["start"] - .2 <= w[0] <= tt["start"] + tt["dur"]
             and (len(cue) < 2 or (j + 1 < len(words) and norm(words[j + 1][2]) == cue[1]))]
        if c: start = min(c, key=lambda w: abs(w[0] - start))[0] - 0.05
    out.append({"k": sh["k"], "start": round(max(0, start), 3)})
out[0]["start"] = 0
for x, y in zip(out, out[1:]):  # keep order and a minimum shot length
    if y["start"] < x["start"] + 0.9: y["start"] = round(x["start"] + 0.9, 3)
prev = json.load(open(f"{FULL}/shot_timing.json")) if os.path.exists(f"{FULL}/shot_timing.json") else {}
json.dump({"voice": a.name if a.video == "full" else f"{a.video}/{a.name}", "total": total, "shots": out, "sfx": prev.get("sfx", {})}, open(f"{FULL}/shot_timing.json", "w"), indent=1)
d = [y["start"] - x["start"] for x, y in zip(out, out[1:])]
print(f"voice '{a.name}': {total:.1f}s, {len(out)} shots, mean {np.mean(d):.2f}s, min {min(d):.2f}s, max {max(d):.2f}s, {len(words)} words")
