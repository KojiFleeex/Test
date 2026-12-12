"""verify.py -- objective checks of mix.wav + stems (no listening possible).

    python3 audio/verify.py [mix.wav]  -> ffmpeg ebur128 summary (I / LRA / true peak), length vs video, clipping,
                                          per-section RMS of mix + stems (music sections from stems/sections.json),
                                          per-location ambience level, VO-vs-music gap, every hard stop,
                                          check/spectrogram.png (+ music_spec.png)
"""
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build_mix import read_wav, lufs_integrated, block_power, speech_blocks, SR, _N  # noqa: E402
import json  # noqa: E402

_OLD = [("hook", 0, 16.1), ("biology", 16.1, 26.9), ("tunnel", 26.9, 30.45), ("blackout", 30.45, 31.95),
            ("g-loc", 31.95, 39.9), ("lab", 39.9, 48.3), ("act2 bed", 48.6, 68), ("act2 stairs", 68, 79.2),
            ("act2 lunch", 79.2, 90.4), ("twist", 90.7, 112.4), ("timelapse", 112.4, 123.8),
            ("goodnews", 123.8, 130.6), ("after bonk", 130.6, 131.5), ("outro pad", 131.5, 134.4),
            ("riser", 134.4, 140.3), ("tail", 140.3, 141.4)]


def ebur(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    M = [(float(a), float(b)) for a, b in re.findall(r"t:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+|-inf)", r) if b != "-inf"]
    I = float(re.search(r"I:\s+(-?[\d.]+) LUFS", r.split("Summary:")[1]).group(1))
    LRA = float(re.search(r"LRA:\s+(-?[\d.]+) LU", r.split("Summary:")[1]).group(1))
    TP = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", r.split("Summary:")[1]).group(1))
    return I, LRA, TP, np.array(M)


def lu(x):
    p = np.sum(np.mean(x ** 2, axis=1))
    return 10 * np.log10(p + 1e-20)


def main(path):
    info = json.load(open(os.path.join(HERE, "stems", "sections.json")))
    SECTIONS = sorted([(k, a, b) for k, (a, b) in info["sections"].items()], key=lambda x: x[1])
    I, LRA, TP, M = ebur(path)
    ok = lambda c: "ok" if c else "FAIL"
    print(f"ffmpeg ebur128: I={I:.1f} LUFS [{ok(abs(I + 14) <= .5)}]  LRA={LRA:.1f} LU  TruePeak={TP:.1f} dBTP [{ok(TP <= -1.0)}]")
    mix = read_wav(path)
    vid = os.path.join(os.path.dirname(HERE), "video_noaudio.mp4")
    vlen = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid],
                                capture_output=True, text=True).stdout.strip() or "nan") if os.path.exists(vid) else float("nan")
    print(f"frames={mix.shape[1]} ({mix.shape[1] / SR:.3f} s, video {vlen:.3f} s [{ok(abs(mix.shape[1] / SR - info['dur']) < 1e-6 and not abs(vlen - info['dur']) > .034)}]) "
          f"ch={mix.shape[0]} sr={SR}  clipped samples={(np.abs(mix) >= .9999).sum()}")
    stems = {}
    for k in ("vo", "music", "sfx", "amb"):
        raw = open(os.path.join(HERE, "stems", k + ".wav"), "rb").read()
        stems[k] = np.frombuffer(raw[44:], "<f4").astype(float).reshape(-1, 2).T
    print(f"\n{'section':12s} {'t0':>6s} {'t1':>6s} {'mixM':>6s} {'music':>6s} {'vo':>6s} {'sfx':>6s} {'amb':>6s}   (mean-square level, dB)")
    for name, a, b in SECTIONS:
        sl = slice(_N(a), _N(b))
        m = M[(M[:, 0] > a + .4) & (M[:, 0] <= b)][:, 1] if len(M) else []
        mm = f"{np.mean(m):6.1f}" if len(m) else "   -  "
        print(f"{name:12s} {a:6.2f} {b:6.2f} {mm} " + " ".join(f"{lu(stems[k][:, sl]):6.1f}" for k in ("music", "vo", "sfx", "amb")))
    print("\nambience per location (amb stem, mean-square dB):")
    by = {}
    for a, b, kind in info["amb"]:
        by.setdefault(kind, []).append(lu(stems["amb"][:, _N(a + .3):_N(min(b, info["dur"]) - .3)]) if b - a > .8 else None)
    print("  " + "  ".join(f"{k} {np.nanmax([v for v in vs if v is not None] or [np.nan]):.1f}" for k, vs in sorted(by.items())))
    # music under voice during speech
    sp, idx = speech_blocks(stems["vo"])
    mp, _ = block_power(stems["music"]); vp, _ = block_power(stems["vo"])
    live = sp & (mp[:len(sp)] > 1e-12)
    d = 10 * np.log10(np.mean(vp[:len(sp)][live]) / np.mean(mp[:len(sp)][live]))
    print(f"\nVO - music during speech (K-weighted): {d:.1f} dB  (target 12-14)")
    # stop checks on the music stem: RMS just before / during each silence, last sample above -40 dB of the local max
    mus = stems["music"]
    def rms_db(a, b): return 20 * np.log10(np.sqrt(np.mean(mus[:, _N(a):_N(b)] ** 2)) + 1e-12)
    env = np.sqrt(np.convolve(mus.mean(0) ** 2, np.ones(_N(.005)) / _N(.005), "same"))
    for t, t1 in info["stops"]:
        t1 = min(t1, info["dur"])
        pre = rms_db(t - .3, t - .01); post = rms_db(t + .01, max(t + .03, t1 - .02))
        i0 = _N(t - .3); seg = env[i0:_N(t + .3)]
        last = i0 + np.nonzero(seg > seg.max() * 10 ** (-40 / 20))[0]
        cut_at = (last[last < _N(t + .2)].max()) / SR if len(last) else float("nan")
        print(f"stop @{t:7.2f}-{t1:7.2f}: music before {pre:6.1f} dBFS, during {post:7.1f} dBFS, last >-40dB {cut_at:.3f}s")
    os.makedirs(os.path.join(HERE, "check"), exist_ok=True)
    for src, out, h in [(path, "spectrogram.png", 512), (os.path.join(HERE, "stems", "music.wav"), "music_spec.png", 384)]:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-lavfi",
                        f"showspectrumpic=s=1800x{h}:mode=combined:scale=log:fscale=log:legend=1:start=20:stop=16000",
                        os.path.join(HERE, "check", out)], check=True)
    print("spectrograms -> check/")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "mix.wav"))
