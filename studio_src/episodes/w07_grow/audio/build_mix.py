"""build_mix.py -- complete soundtrack for W07 "What if you doubled in size every night" (video 05):
score + SFX + ambience + VO, mastered.

    python3 audio/build_mix.py [--cues extra.json ...] [--out mix.wav] [--stems DIR]     (one command, ~1-2 min)

Inputs (re-read on every run, so a new VO install just needs a re-run)
  ../vo_lines.json       end of last line + 3.0 s = video length (world.js TL.duration), snapped UP to the 30 fps grid
  ../words.json          word times (line/word anchors for every cue, see design.py)
  vo.wav                 mono 48 kHz voice, padded / trimmed to the video length. MISSING -> placeholder VO
                         (speech-shaped noise per word from words.json, same timing/level) so the mix can be built
  design.py              ALL sound design cues + location/ambience timeline, anchored to VO lines/words (cues_v05.md)
  score.py               music, sections + hard stops anchored the same way
  --cues                 optional extra absolute cues [{"t", "name", "gain_db"}] (none by default)
Outputs
  mix.wav                48 kHz, stereo, 24 bit, exactly the video length
                         -14 LUFS integrated, true peak <= -1.5 dBTP (BS.1770 K-weighting, 4x oversampled TP limiter)
  stems/{vo,music,sfx,amb}.wav  32-bit float, same master gain, PRE-limiter (sum ~= mix)
  stems/sections.json    music sections + stops (for verify.py)
  credits.txt            CC0 sample credits
Mix rules: music ~12 dB under the voice while it speaks (sidechain ducking on the VO envelope), hits ~ voice
level, foley -12..-18 dB, hard music stops for the gags (score.py). Fight sections may be louder, but their
short-term loudness stays <= -11 LUFS (at most 3 LU above the -14 target; checked and printed).
Needs numpy + scipy, helpers from studio/engine/sfx2.py; CC0 wavs in src/ (fetch_cc0.py / copied from w05_g2).
"""
import argparse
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
import design  # noqa: E402
import score  # noqa: E402
import sfxlib  # noqa: E402

N = design.Timeline().N   # video length in samples (from vo_lines.json)
MUSIC_UNDER_VO = 12.8     # dB (measures ~12 dB VO-music during speech in verify.py)
DUCK_DB = 5.0             # extra sidechain depth while the VO speaks
AMB_DUCK_DB = 3.0
TRIM = {"wind_rush": -3, "bass_hit": -2, "van_engine": -2}   # dB, cues that sit under speech
TARGET_LUFS = -14.0
TP_CEIL = -1.5            # dBTP limiter ceiling (spec <= -1.0; -1.5 leaves room for AAC encoding)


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
    r = np.sqrt(np.maximum(uniform_filter1d(m ** 2, k), 0))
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


VO_TRIM = {}             # dB vs the median line level


def vo_level(T, vo, ramp=.08, pad=.12):
    """dialogue leveling: every VO line to the median line loudness (+VO_TRIM), measured on active speech
    (BS.1770 gated loudness of the line). -> (gain curve, {line: (before, after)})."""
    lev = {}
    for i in sorted(T.lines):
        a, b = _N(max(0, T.L(i) - .05)), _N(min(T.dur, T.E(i) + .05))
        seg = vo[a:b]
        if len(seg) > _N(.45): lev[i] = lufs_integrated(np.vstack([seg, seg]))
    med = float(np.median(list(lev.values())))
    t = np.arange(N) / SR; num = np.zeros(N); den = np.zeros(N)
    gains = {}
    for i, l in lev.items():
        gains[i] = float(np.clip(med + VO_TRIM.get(i, 0) - l, -12, 12))
        m = np.clip(np.minimum((t - (T.L(i) - pad)) / ramp + .5, ((T.E(i) + pad) - t) / ramp + .5), 0, 1)
        num += m * gains[i]; den += m
    g = np.where(den > 0, num / np.maximum(den, 1e-9), 0.0)
    return db(g), lev, gains, med


def line_levels(T, vo2):
    out = {}
    for i in sorted(T.lines):
        a, b = _N(max(0, T.L(i) - .05)), _N(min(T.dur, T.E(i) + .05))
        if b - a > _N(.45): out[i] = lufs_integrated(vo2[:, a:b])
    return out


def gap_swell(T, swell_db=6.0, min_gap=.6, att=.08, rel=.25):
    """music gain curve: +swell_db inside VO gaps >= min_gap (attack after the line ends, release done by the next line)."""
    t = np.arange(N) / SR; g = np.zeros(N)
    ids = sorted(T.lines)
    for a, b in zip(ids, ids[1:]):
        e, s0 = T.E(a), T.L(b)
        if s0 - e < min_gap: continue
        up = np.clip((t - e) / att, 0, 1); down = np.clip((s0 - t) / rel, 0, 1)
        g = np.maximum(g, np.minimum(up, down) * ((t > e) & (t < s0)))
    g = .5 - .5 * np.cos(np.pi * g)
    return db(swell_db * g)


def sfx_protect(fx, vo, env, under_db=8.0, win=.05, vwin=.4, floor_db=-15.0):
    """keep SFX >= under_db below the VO while it speaks (short-term RMS); designed hits in gaps are untouched."""
    k = _N(win)
    v = np.sqrt(np.maximum(uniform_filter1d(hp(vo.mean(0), 120) ** 2, _N(vwin)), 0)) + 1e-9   # speech level, not syllables
    f = np.sqrt(np.maximum(uniform_filter1d(hp(fx.mean(0), 120) ** 2, k), 0)) + 1e-9
    need = np.minimum(1.0, v * db(-under_db) / f)
    need = np.where(env > .3, np.maximum(need, db(floor_db)), 1.0)
    need = minimum_filter1d(need, _N(.03))
    # smooth: fast attack (10 ms) / 150 ms release via decimated follower
    d = 48; o = need[::d]; e = np.empty_like(o); cur = 1.0
    aa, ar = np.exp(-d / (.01 * SR)), np.exp(-d / (.15 * SR))
    for i, x in enumerate(o):
        cur = aa * cur + (1 - aa) * x if x < cur else ar * cur + (1 - ar) * x
        e[i] = cur
    g = np.minimum(np.interp(np.arange(N), np.arange(len(e)) * d, e), 1.0)
    return fx * g[None, :], g


def sfx_bus(cues, ref):
    bus = np.zeros((2, N)); seen = {}; cache = {}; bad = []
    for t, name, g in cues:
        if name not in sfxlib.SFX: bad.append((t, name)); continue
        k = seen.get(name, 0); seen[name] = k + 1
        key = (name, k % 3)                      # 3 seeded variations per name
        if key not in cache: cache[key] = sfxlib.render_sfx(name, ref, seed=k % 3)
        x, sync = cache[key]
        p = _N(t - sync)
        if p < 0: x = x[:, -p:]; p = 0
        m = min(x.shape[1], N - p)
        if m > 0: bus[:, p:p + m] += db(g + TRIM.get(name, 0)) * x[:, :m]
    return bus, bad, seen


def write_credits(path):
    man = json.load(open(os.path.join(HERE, "src", "manifest.json")))
    lines = ["Sound credits - W07 'What if you doubled in size every night' (video 05)",
             "Music: original score, fully synthesised in score.py (no samples).",
             "SFX: synthesised in sfxlib.py unless listed below. All recordings below are CC0 1.0 (public domain)",
             "via Freesound / Openverse; attribution not required but given for transparency.", ""]
    for k, v in sorted(man.items()):
        lines.append(f"src/{k}.wav  \"{v['title']}\"" + (f" by {v['author']}" if v['author'] else "")
                     + f"  - {v['license']}" + (f" - {v['url']}" if v['url'] else ""))
    lines += ["", "Synthesised SFX: " + ", ".join(sorted(sfxlib.SYNTHETIC)),
              "Sample-based SFX: " + ", ".join(f"{k} ({v}.wav)" for k, v in sorted(sfxlib.SAMPLED.items())),
              "Ambience: synth room tone / crickets / wind / insect drones / drips / pipe hum, layered with the CC0 street,",
              "birds recordings above; synthesised surf, gulls, control-room hum, wind above the clouds."]
    open(path, "w").write("\n".join(lines) + "\n")


def placeholder_vo(T):
    """stand-in voice until vo.wav exists: band-limited noise with syllable AM per word (words.json timing)."""
    rng = np.random.default_rng(5)
    from sfx2 import bp, pink
    out = np.zeros(N)
    for i, ws in T.words.items():
        for w in ws:
            a, b = _N(w["s"]), _N(w["e"])
            if b <= a or a >= N: continue
            n = min(b, N) - a; t = np.arange(n) / SR
            syl = max(1, round(len(w["w"]) / 3.5))
            am = np.abs(np.sin(np.pi * syl * t / (n / SR))) ** .7
            out[a:a + n] += bp(pink(n, rng), 200, 3500) * am * np.minimum(1, np.minimum(t, n / SR - t) / .02)
    return out / (np.abs(out).max() + 1e-9) * .5


def fight_check(T, mix):
    """short-term (3 s) loudness max inside the fights: must stay <= TARGET + 3 = -11 LUFS."""
    B = T.beats()
    k = kweight(mix); p = (k ** 2).sum(axis=0)
    st = uniform_filter1d(p, _N(3.0)); stl = -0.691 + 10 * np.log10(st + 1e-12)
    res = {}
    for nm, a, b in (("fight1", B["s11"], B["s14"]), ("fight2", B["s17"], B["s20"]), ("rematch", B["s23"], B["s27"]),
                     ("faint", B["s28"], B["s29"]), ("whole", 0, T.dur)):
        res[nm] = float(stl[_N(a):_N(b)].max())
    return res


# ---------------------------------------------------------------- main
def build(cue_files=None, out=None, stems_dir=None):
    T = design.Timeline(cue_files)
    assert T.N == N
    vp = os.path.join(HERE, "vo.wav")
    vo = read_wav(vp).mean(axis=0) if os.path.exists(vp) else placeholder_vo(T)
    if not os.path.exists(vp): print("NOTE: no vo.wav -> PLACEHOLDER VO (speech-shaped noise on words.json timing)")
    if len(vo) > N: print(f"WARNING vo.wav is {len(vo) / SR - N / SR:.3f} s longer than the video -> trimmed")
    vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
    gvo, lev0, gvo_d, vmed = vo_level(T, vo)
    vo = vo * gvo
    vo = np.vstack([vo, vo])
    ref = lufs_integrated(vo)
    env = vo_envelope(vo)

    raw, stops, sections = score.build_score(N, T)
    mus, mgain = level_music(raw, vo, env)
    mus = mus * gap_swell(T)[None, :]                                 # music breathes in the VO gaps
    tt = np.arange(N) / SR
    mus = mus * np.clip((T.dur - .09 - tt) / .35, 0, 1)[None, :] ** .5   # sting/end-card swell fades out by 191.0

    cues = sorted(T.design_cues())
    fx, bad, seen = sfx_bus(cues, ref)
    fx, fxg = sfx_protect(fx, vo, env)
    print(f"sfx_protect: max reduction {20 * np.log10(fxg.min() + 1e-9):.1f} dB, "
          f"{np.mean(fxg < db(-1)) * 100:.1f} % of the time > 1 dB")

    sets = T.amb_sets()
    beds = sfxlib.ambience(N, sets, ref, lufs_integrated)
    amb = sum(beds.values()) * db(-AMB_DUCK_DB * env)[None, :]
    t = np.arange(N) / SR
    amb *= np.clip((t - .02) / .3, 0, 1)[None, :]                     # soft start

    t_ = np.arange(N) / SR; gr = np.zeros(N)
    for a, b, d_, _ in T.scene_rides():                                  # scene dynamics (design.py)
        gr += d_ * np.clip(np.minimum((t_ - a) / .4 + .5, (b - t_) / .4 + .5), 0, 1)
    gr = db(gr)[None, :]
    mus, fx, amb = mus * gr, fx * gr, amb * gr                          # scene rides: NOT on the leveled VO
    pk = max(np.abs(x).max() for x in (vo, mus, fx, amb))                 # gain staging: every stem <= -1 dBFS
    g0 = min(1.0, db(-1.0) / pk)
    vo, mus, fx, amb = vo * g0, mus * g0, fx * g0, amb * g0
    print(f"pre-sum stem peaks (after staging {20 * np.log10(g0):+.1f} dB): " +
          ", ".join(f"{k} {20 * np.log10(np.abs(x).max() + 1e-12):.1f}" for k, x in (("vo", vo), ("music", mus), ("sfx", fx), ("amb", amb))) + " dBFS")
    stems = {"vo": vo, "music": mus, "sfx": fx, "amb": amb}
    mix = vo + mus + fx + amb
    mix = np.vstack([hp(c, 25) for c in mix])
    g_total = 1.0
    for _ in range(5):
        g = db(TARGET_LUFS - lufs_integrated(mix)); g_total *= g
        mix = limiter(mix * g)
    mix = limiter(mix, TP_CEIL - .1)
    fades = np.ones(N); k = _N(.005); fades[:k] = np.linspace(0, 1, k); fades[-_N(.08):] = np.linspace(1, 0, _N(.08))
    mix *= fades[None, :]
    assert mix.shape == (2, N)

    out = out or os.path.join(HERE, "mix.wav")
    write_wav24(out, mix)
    stems_dir = stems_dir or os.path.join(HERE, "stems")
    os.makedirs(stems_dir, exist_ok=True)
    for k, v in stems.items():
        write_wav_f32(os.path.join(stems_dir, k + ".wav"), np.vstack([hp(c, 25) for c in v]) * g_total)
    json.dump({"dur": N / SR, "sections": sections, "stops": stops, "amb": sets},
              open(os.path.join(stems_dir, "sections.json"), "w"), indent=1)
    write_credits(os.path.join(HERE, "credits.txt"))
    I, TP = lufs_integrated(mix), true_peak_db(mix)
    n_design = len(T.design_cues())
    print(f"cues: {n_design} (design.py, incl. {len(T.cues)} extra from {[os.path.basename(f) for f in T.cue_files]})")
    if bad: print("UNKNOWN sfx names skipped:", bad)
    vid = os.path.join(design.EP, "video_noaudio.mp4")
    if os.path.exists(vid):
        import subprocess
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid],
                           capture_output=True, text=True).stdout.strip()
        if r: print(f"video_noaudio.mp4 = {float(r):.3f} s, mix = {N / SR:.3f} s" + ("" if abs(float(r) - N / SR) < .034 else "  <-- MISMATCH"))
    ll = line_levels(T, stems["vo"] * g_total)
    vals = np.array(list(ll.values())); medf = np.median(vals)
    print(f"VO lines (active speech, final): median {medf:.1f} LUFS, spread {vals.min() - medf:+.1f} .. {vals.max() - medf:+.1f} dB"
          f" (before leveling {min(lev0.values()) - vmed:+.1f} .. {max(lev0.values()) - vmed:+.1f})")
    fc = fight_check(T, mix)
    print("short-term max (3 s) LUFS: " + ", ".join(f"{k} {v:.1f}" for k, v in fc.items()) + "  (limit -11.0)")
    print(f"music gain {mgain:+.1f} dB, master gain {20 * np.log10(g_total):+.1f} dB")
    print(f"wrote {out}: {N} frames = {N / SR:.3f} s, I={I:.2f} LUFS, TP={TP:.2f} dBTP, "
          f"sample peak={20 * np.log10(np.abs(mix).max()):.2f} dBFS")
    return mix


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--cues", nargs="*")
    ap.add_argument("--out")
    ap.add_argument("--stems")
    a = ap.parse_args()
    build([os.path.abspath(f) for f in a.cues] if a.cues else None, a.out, a.stems)
