"""Post-process a Gemini TTS narration (Google AI Studio, made with the free-voice skill) into
voice.wav + timeline.json, in the same format as tts.py / tts2.py.

    python3 engine/tts_gemini.py episodes/<ep> raw_gemini.wav [--maxp 0.15] [--tempo 1.0] [--clean | --natural]

Steps: mono 24 kHz -> trim -> cap pauses (maxp) -> optional tempo (pitch-preserving, ffmpeg atempo)
-> master (EQ, de-ess, compression, -16 LUFS) -> Parakeet ASR word timings for the whole script,
matched to the script words (tts2.Aligner) -> segments get the span of their words.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.path.insert(0, os.path.dirname(__file__))
import tts2  # noqa: E402

SR = tts2.SR
LEAD = tts2.LEAD


def main():
    ep, raw = sys.argv[1], sys.argv[2]
    maxp = tts2.arg("--maxp", 0.15, float)
    tempo = tts2.arg("--tempo", 1.0, float)
    script = json.load(open(os.path.join(ep, "script.json")))

    x, sr = sf.read(raw)
    if x.ndim > 1:
        x = x.mean(1)
    if sr != SR:
        from math import gcd
        g = gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    x = x.astype(np.float32)
    x = tts2.compress_pauses(tts2.trim(x), SR, maxp=maxp)
    if abs(tempo - 1.0) > 1e-3:
        with tempfile.TemporaryDirectory() as d:
            a, b = os.path.join(d, "a.wav"), os.path.join(d, "b.wav")
            sf.write(a, x, SR)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", f"atempo={tempo}", b], check=True)
            x, _ = sf.read(b); x = x.astype(np.float32)
    if "--natural" in sys.argv:  # v5b (user preferred the raw Gemini sound): no presence lift, no de-ess, only HPF/comp/loudness
        x = tts2.master(x, SR, presence=0.0, deess=0.0)
    elif "--clean" in sys.argv:  # v5b anti-hiss master: no presence lift, stronger 2-pass de-ess, -4 dB shelf >6.5k, LPF 10.5k
        x = tts2.master(x, SR, presence=0.0, deess=10.0, ds_thr=7.0, ds_lo=4500, hshelf=-4.0, lpf=10500)
    else:
        x = tts2.master(x, SR)
    voice = np.concatenate([np.zeros(int(LEAD * SR), np.float32), x.astype(np.float32)])

    full = " ".join(s["text"] for s in script["segments"])
    al = tts2.Aligner(tts2.PARAKEET_DIR)
    words, heard = al.align(full, voice, SR, 0.0)
    timeline, k = [], 0
    for i, seg in enumerate(script["segments"]):
        n = len(seg["text"].split())
        ws = words[k:k + n]; k += n
        timeline.append({**seg, "i": i, "start": ws[0]["start"], "end": ws[-1]["end"], "words": ws})
        print(f"{i:02d} {seg.get('scene', ''):6s} {ws[0]['start']:6.2f}-{ws[-1]['end']:6.2f}  {seg['text']}")
    print("asr:", heard)
    sf.write(os.path.join(ep, "voice.wav"), voice, SR)
    dur = round(len(voice) / SR, 3)
    json.dump({"title": script["title"], "format": script["format"], "duration": dur, "voice": "gemini",
               "segments": timeline}, open(os.path.join(ep, "timeline.json"), "w"), indent=1)
    nw = sum(len(s["text"].split()) for s in script["segments"])
    print("duration", dur, "words/s", round(nw / (timeline[-1]["end"] - timeline[0]["start"]), 2))


if __name__ == "__main__":
    main()
