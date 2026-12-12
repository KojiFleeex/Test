"""build_mix.py -- final soundtrack for W04 "10x Gravity" (score + SFX + ambience + VO, mastered).

    python3 build_mix.py [CUE_DIR] [--cues a.json b.json] [--sets sets.json] [--out mix.wav] [--stems DIR]

Inputs
  vo.wav                 next to this script (mono 48 kHz, 141.35 s); padded to 141.4 s
  CUE_DIR/sfx_act*.json  (default: this folder) [{"t": s, "name": "<sfx name>", "gain_db": 0}, ...]
                         --cues overrides the glob with explicit files (e.g. sfx_test.json)
  sets.json              optional [{"t0": s, "t1": s, "set": "A|B|C"}] (looked up in CUE_DIR, then here);
                         default timeline = sfxlib.DEFAULT_SETS
Outputs
  mix.wav                48 kHz, stereo, 24 bit, exactly 141.4 s (6 787 200 frames)
                         -14 LUFS integrated, true peak <= -1 dBTP (BS.1770 K-weighting, 4x oversampled TP limiter)
  stems/{vo,music,sfx,amb}.wav  32-bit float, same master gain, PRE-limiter (sum ~= mix)
  credits.txt            CC0 sample credits
Mix rules (REF_TARGETS.md SOUND): music ~14 dB under the voice while it speaks (sidechain ducking on the VO
envelope), hits ~ voice level, foley -12..-18 dB, hard music stops at the blackout / bonk (score.py).
Needs numpy + scipy, helpers from studio/engine/sfx2.py. Render time ~1-2 min.
"""
import argparse
import glob
import json
import os
import struct
import sys
import wave

import numpy as np
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import lfilter, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "../../../engine")))
from sfx2 import SR, _N, hp, _K1, _K2  # noqa: E402
import score  # noqa: E402
import sfxlib  # noqa: E402

DUR = 141.4
N = _N(DUR)
MUSIC_UNDER_VO = 14.0     # dB
DUCK_DB = 5.0             # extra sidechain depth while the VO speaks
AMB_DUCK_DB = 3.0
TARGET_LUFS = -14.0
TP_CEIL = -1.3            # dBTP limiter ceiling (spec <= -1.0)


def db(v): return 10 ** (v / 20)


# ---------------------------------------------------------------- loudness
def kweight(x):
    return np.vstack([lfilter(*_K2, lfilter(*_K1, c)) for c in x])


def block_power(x, w=.4, hop=.1):
    y = kweight(x)
    c = np.concatenate([[0], np.cumsum(np.sum(y * y, axis=0))])
    W, H = _N(w), _N(hop)
    idx = np.arange(0, y.shape[1] - W + 1, H)
    return (c[idx + W] - c[idx]) / W, idx


def lufs_integrated(x):
    ms, _ = block_power(x)
    l = -0.691 + 10 * np.log10(ms + 1e-20)
    g = ms[l > -70]
    if not len(g): return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(g)) - 10
    g = ms[(l > -70) & (l > rel)]
    return -0.691 + 10 * np.log10(np.mean(g))


def true_peak_db(x):
    return 20 * np.log10(np.max(np.abs(np.vstack([resample_poly(c, 4, 1) for c in x]))) + 1e-12)


def limiter(x, ceil_db=TP_CEIL, win=.012):
    """look-ahead brickwall on the 4x oversampled peak: g = movavg_W(forward-min_W(need)) <= need everywhere."""
    up = np.vstack([resample_poly(c, 4, 1) for c in x])
    pk = np.abs(up).max(axis=0)
    pk = pk[:4 * x.shape[1]].reshape(-1, 4).max(axis=1)
    pk = np.pad(pk, (0, x.shape[1] - len(pk)), constant_values=0)
    need = np.minimum(1.0, db(ceil_db) / np.maximum(pk, 1e-9))
    W = _N(win)
    fmin = minimum_filter1d(need, W, origin=-(W // 2) + (0 if W % 2 else 1), mode="nearest")   # min over [i, i+W)
    g = uniform_filter1d(fmin, W, origin=W // 2 - (0 if W % 2 else 1), mode="nearest")      # mean over (i-W, i]
    g = np.minimum(g, need)    # numerical safety
    return x * g[None, :]


# ---------------------------------------------------------------- io
def read_wav(path):
    w = wave.open(path)
    assert w.getframerate() == SR, path
    sw, nch = w.getsampwidth(), w.getnchannels()
    raw = w.readframes(w.getnframes())
    if sw == 2: x = np.frombuffer(raw, "<i2").astype(float) / 32768
    elif sw == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3)
        v = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
        x = np.where(v >= 1 << 23, v - (1 << 24), v).astype(float) / (1 << 23)
    elif sw == 4: x = np.frombuffer(raw, "<i4").astype(float) / 2 ** 31
    else: raise ValueError(sw)
    return x.reshape(-1, nch).T


def write_wav24(path, x):
    v = np.round(np.clip(x, -1, 1 - 2 ** -23) * (1 << 23)).astype(np.int32).T.reshape(-1)
    b = np.empty((len(v), 3), np.uint8)
    b[:, 0] = v & 255; b[:, 1] = (v >> 8) & 255; b[:, 2] = (v >> 16) & 255
    with wave.open(path, "wb") as w:
        w.setnchannels(x.shape[0]); w.setsampwidth(3); w.setframerate(SR); w.writeframes(b.tobytes())


def write_wav_f32(path, x):
    data = x.T.astype("<f4").tobytes()
    ch = x.shape[0]
    hdr = b"RIFF" + struct.pack("<I", 36 + len(data)) + b"WAVE"
    hdr += b"fmt " + struct.pack("<IHHIIHH", 16, 3, ch, SR, SR * ch * 4, ch * 4, 32)
    hdr += b"data" + struct.pack("<I", len(data))
    with open(path, "wb") as f:
        f.write(hdr); f.write(data)


# ---------------------------------------------------------------- parts
def vo_envelope(vo, att=.012, rel=.28):
    """smoothed VO level 0..1 (1 = speaking) for sidechain ducking."""
    m = np.abs(vo).max(axis=0)
    k = _N(.01)
    r = np.sqrt(uniform_filter1d(m ** 2, k))
    thr = np.percentile(r[r > 1e-4], 40) if np.any(r > 1e-4) else 1e-3
    on = np.clip((20 * np.log10(r + 1e-9) - 20 * np.log10(thr) + 12) / 10, 0, 1)
    # attack/release follower (decimated for speed)
    d = 48; o = on[::d]; e = np.empty_like(o); cur = 0.0
    aa, ar = np.exp(-d / (att * SR)), np.exp(-d / (rel * SR))
    for i, v in enumerate(o):
        cur = aa * cur + (1 - aa) * v if v > cur else ar * cur + (1 - ar) * v
        e[i] = cur
    return np.interp(np.arange(len(on)), np.arange(len(e)) * d, e)


def speech_blocks(vo):
    ms, idx = block_power(vo)
    l = -0.691 + 10 * np.log10(ms + 1e-20)
    return l > lufs_integrated(vo) - 10, idx


def level_music(mus, vo, env):
    """duck + set the music so that, during speech, it sits MUSIC_UNDER_VO dB under the voice."""
    ducked = mus * db(-DUCK_DB * env)[None, :]
    sp, idx = speech_blocks(vo)
    ms, _ = block_power(ducked)
    ms = ms[:len(sp)]
    live = sp & (ms > 1e-12)
    l_mus = -0.691 + 10 * np.log10(np.mean(ms[live]) + 1e-20)
    gain = lufs_integrated(vo) - MUSIC_UNDER_VO - l_mus
    return ducked * db(gain), gain


def load_cues(cue_dir, files):
    if not files:
        files = sorted(glob.glob(os.path.join(cue_dir, "sfx_act*.json")))
    cues = []
    for f in files:
        for c in json.load(open(f)):
            cues.append((float(c["t"]), str(c["name"]), float(c.get("gain_db", 0)), os.path.basename(f)))
    return sorted(cues), files


def load_sets(cue_dir, path):
    cand = [path] if path else [os.path.join(cue_dir, "sets.json"), os.path.join(HERE, "sets.json")]
    for p in cand:
        if p and os.path.exists(p):
            return [(float(s["t0"]), float(s["t1"]), s["set"]) for s in json.load(open(p))], p
    return list(sfxlib.DEFAULT_SETS), "default"


def sfx_bus(cues, ref):
    bus = np.zeros((2, N)); seen = {}; cache = {}; bad = []
    for t, name, g, src in cues:
        if name not in sfxlib.SFX: bad.append((t, name, src)); continue
        k = seen.get(name, 0); seen[name] = k + 1
        key = (name, k % 3)                      # 3 seeded variations per name
        if key not in cache: cache[key] = sfxlib.render_sfx(name, ref, seed=k % 3)
        x, sync = cache[key]
        p = _N(t - sync)
        if p < 0: x = x[:, -p:]; p = 0
        m = min(x.shape[1], N - p)
        if m > 0: bus[:, p:p + m] += db(g) * x[:, :m]
    return bus, bad, seen


def write_credits(path):
    man = json.load(open(os.path.join(HERE, "src", "manifest.json")))
    lines = ["Sound credits - W04 '10x Gravity'",
             "Music: original score, fully synthesised in score.py (no samples).",
             "SFX: synthesised in sfxlib.py unless listed below. All recordings below are CC0 1.0 (public domain)",
             "via Freesound / Openverse; attribution not required but given for transparency.", ""]
    for k, v in sorted(man.items()):
        lines.append(f"src/{k}.wav  \"{v['title']}\"" + (f" by {v['author']}" if v['author'] else "")
                     + f"  - {v['license']}" + (f" - {v['url']}" if v['url'] else ""))
    lines += ["", "Synthesised SFX: " + ", ".join(sorted(sfxlib.SYNTHETIC)),
              "Ambience: bedroom room tone + hum (synth) with distant street (CC0 street clip, low-passed);",
              "street = CC0 Cologne street recording + synth wind; lab = synth mains hum + air handling."]
    open(path, "w").write("\n".join(lines) + "\n")


# ---------------------------------------------------------------- main
def build(cue_dir, cue_files=None, sets_path=None, out=None, stems_dir=None):
    vo = read_wav(os.path.join(HERE, "vo.wav")).mean(axis=0)
    vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
    vo = np.vstack([vo, vo])
    ref = lufs_integrated(vo)
    env = vo_envelope(vo)

    mus, mgain = level_music(score.build_score(N), vo, env)

    cues, files = load_cues(cue_dir, cue_files)
    fx, bad, seen = sfx_bus(cues, ref)

    sets, sets_src = load_sets(cue_dir, sets_path)
    beds = sfxlib.ambience(N, sets, ref, lufs_integrated)
    amb = sum(beds.values()) * db(-AMB_DUCK_DB * env)[None, :]
    t = np.arange(N) / SR                                   # blackout: the world goes dull
    bo = np.clip(np.minimum((t - score.STOP_BLACKOUT) / .05, (score.STOP_BLACKOUT + score.SILENCE_AFTER_BLACKOUT - t) / .4), 0, 1)
    amb *= (1 - .85 * bo)[None, :]
    amb *= np.clip((score.CUT_END + .01 - t) / .01, 0, 1)[None, :]    # hard cut with the picture

    stems = {"vo": vo, "music": mus, "sfx": fx, "amb": amb}
    mix = vo + mus + fx + amb
    mix = np.vstack([hp(c, 25) for c in mix])
    g_total = 1.0
    for _ in range(5):
        g = db(TARGET_LUFS - lufs_integrated(mix)); g_total *= g
        mix = limiter(mix * g)
    mix = limiter(mix, TP_CEIL - .1)
    fades = np.ones(N); k = _N(.005); fades[:k] = np.linspace(0, 1, k); fades[-_N(.05):] = np.linspace(1, 0, _N(.05))
    mix *= fades[None, :]
    assert mix.shape == (2, N)

    out = out or os.path.join(HERE, "mix.wav")
    write_wav24(out, mix)
    stems_dir = stems_dir or os.path.join(HERE, "stems")
    os.makedirs(stems_dir, exist_ok=True)
    for k, v in stems.items():
        write_wav_f32(os.path.join(stems_dir, k + ".wav"), np.vstack([hp(c, 25) for c in v]) * g_total)
    write_credits(os.path.join(HERE, "credits.txt"))
    I, TP = lufs_integrated(mix), true_peak_db(mix)
    print(f"cues: {len(cues)} from {[os.path.basename(f) for f in files]}  sets: {sets_src}")
    if bad: print("UNKNOWN sfx names skipped:", bad)
    missing = sorted(set(sfxlib.SFX) - set(seen))
    if missing: print("names not cued:", missing)
    print(f"music gain {mgain:+.1f} dB, master gain {20 * np.log10(g_total):+.1f} dB")
    print(f"wrote {out}: {N} frames = {N / SR:.3f} s, I={I:.2f} LUFS, TP={TP:.2f} dBTP, "
          f"sample peak={20 * np.log10(np.abs(mix).max()):.2f} dBFS")
    return mix


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cue_dir", nargs="?", default=HERE)
    ap.add_argument("--cues", nargs="*")
    ap.add_argument("--sets")
    ap.add_argument("--out")
    ap.add_argument("--stems")
    a = ap.parse_args()
    build(os.path.abspath(a.cue_dir), a.cues, a.sets, a.out, a.stems)
