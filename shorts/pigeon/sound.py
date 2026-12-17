# Sound for "How A Pigeon Saved 194 Soldiers" (DIORAMA). Adapted from shorts/cats/sound.py (same chain, same rules, same mechanism signature).
# Real samples (Openverse CC0 / CC BY, credits in shorts/molasses/sfx_dl/CREDITS.md + shorts/ice/sfx_dl/CREDITS.md), cleaned by
# shorts/molasses/sfxlib.py. Music = approved Pixabay track Sonican "Whimsical Curious Music" (04; dazzle used 05 -> alternate,
# references/MUSIC.md, file shorts/ice/sfx_dl/music.wav), 16.5 LU under the voice, -3 dB duck on words, paused on "Why?", dipped before the hold reveal, OUT for the last 2 s (loop, no closing chord). SFX bus voice-sidechained.
# Master -14 LUFS, TP <= -1 dBTP. Output mix.wav 48 kHz stereo. Every time hangs on a WORD (cats_keys K) -> new take = re-run.
# LOOP: everything ringing past the end is wrapped onto the start.
# usage: python sound.py
import os, sys, json, collections
import numpy as np
from scipy import signal as _sg
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "audio")
MOL = os.path.join(HERE, "..", "molasses")
sys.path.insert(0, AUD); sys.path.insert(0, MOL)
from dsp import biquad, SR, ns, dbg, rng, lp, hp, pan, st, place, widen, integrated, true_peak, read_wav, read_wav_at, soften_cuts, write_wav, fades, momentary_max
import instruments as I
import sfx_gen as G
import sfxlib as L

# ============================================================ contract (engine_v2/v2/stories/cats_layout.js + pigeon_keys.js)
FPS, PRE, END = 30, 3, 1436
FR = END + PRE
DUR = FR / FPS; N = ns(DUR); PAD = ns(4.0)
vt = lambda f: (f + PRE) / FPS
import re as _re
_kj = open(os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "engine_v2", "v2", "stories", "pigeon_keys.js"), encoding="utf-8").read()
K = json.loads(_re.search(r"export const K = (?:strict\()?(\{.*?\})", _kj).group(1))

# ============================================================ samples
RAWS = [os.path.join(HERE, "..", "ice", "sfx_dl", "raw"), L.RAW]
def _load(i):
    if i not in L._cache:
        import wave
        p = next(os.path.join(d, i + ".wav") for d in RAWS if os.path.exists(os.path.join(d, i + ".wav")))
        with wave.open(p, "rb") as w:
            n, ch = w.getnframes(), w.getnchannels(); raw = w.readframes(n); sr = w.getframerate()
        assert sr == SR, (i, sr)
        L._cache[i] = (np.frombuffer(raw, "<i2").astype(np.float64) / 32768.0).reshape(-1, ch).mean(1)
    return L._cache[i]
L.load = _load
_pr = L.prep
POOL = {}
def _mk(name, items): POOL[name] = [a for a in items if len(a) > 64]
_mk("splash", [_pr("60466366", lpf=8000, gdepth=35, fb=.5), _pr("e1feeabe", t1=2.5, lpf=8000, gdepth=35, fb=.5), _pr("d84a648f", t1=2.5, lpf=8000, gdepth=35, fb=.5)])
_mk("plop", [_pr("56bb430b", lpf=7000, gdepth=38)])
_mk("anvil", [_pr(i, lpf=9000, gdepth=40, fb=.4) for i in ("89a73851", "e6ebaebe", "f1a82be4", "b57905f7")])
_mk("clank", [_pr(i, lpf=9000, gdepth=40) for i in ("2e4847fe", "d4fef66d", "353b0f1a", "eda4ef4b", "ff318bd7")])
_mk("rivet", [_pr("5d50f6a2", t1=1.2, lpf=8000, gdepth=38, fb=.2)])
_mk("chain", [_pr("8b05e6f9", t1=2.5, lpf=8000, gdepth=35, fb=.3)])
_mk("woodcrack", [_pr("90a9a5c2", lpf=8000), _pr("0f0df267", t1=1.2, lpf=8000)])
_mk("scrape", [_pr(i, lpf=7000, hpf=200, gdepth=35) for i in ("2e0fe0da", "35fc2ab5", "5892387e", "71e089c4")])
_mk("bub", [_pr(i, lpf=8000, gdepth=40, fb=.01) for i in ("54410e5a", "778a4c44", "8a497b13")])
_mk("rasp", [_pr("86e36606", lpf=6000, hpf=300, gdepth=35), _pr("8914db77", t0=3.4, t1=5.6, lpf=6000, hpf=300, gdepth=35)])
_mk("waves", [_pr("3dc7d50c", t0=20.0, t1=26.0, mode="rms", target=-24, hpf=150, lpf=3500, gdepth=0, fa=.8, fb=1.2),
              _pr("88336cd5", t0=4.0, t1=10.0, mode="rms", target=-24, hpf=150, lpf=3500, gdepth=0, fa=.8, fb=1.2)])
_mk("woodcreak", [_pr("5ed7b499", t1=2.4, lpf=6000, gdepth=38)])
_mk("gullC", [_pr("a7dd4db1", t0=1.4, t1=3.4, lpf=8000, hpf=300, gdepth=30, fb=.4)])
_mk("gasp", [_pr(i, lpf=7000, gdepth=35) for i in ("8e913f26", "5f6a964a", "dc075e45")])
_mk("tok", [_pr(i, lpf=7000, gdepth=40) for i in ("c807c3a5", "2d74dfa6", "f59ad5bb", "8a3add3a", "0ce0533d", "bd1e7dfa")])
_mk("base", L.hits("371af256", -25, .12, maxlen=.3)[:4] + [_pr(i, lpf=7000, gdepth=40) for i in ("170bd73c", "a05c0c67")])
_mk("thud", [_pr("33fba93b", t1=.7, lpf=2500), _pr("92496458", t1=.7, lpf=2500), _pr("3e394aa2", t1=.7, lpf=2500), _pr("c73fcf52", lpf=2500)])
_mk("wh", [_pr(i, lpf=8000, gdepth=50, fa=.01, fb=.08) for i in ("b7ae7822", "f1dc6045", "7843f159", "edf585a5", "7941e04f")])
_mk("whL", [_pr("eab8a6e2", lpf=7000, gdepth=50, fa=.02, fb=.3), _pr("86d2b266", t1=3.0, lpf=7000, gdepth=50, fa=.02, fb=.3)])
_mk("cloth", [_pr(i, lpf=8000, gdepth=32, fa=.01, fb=.05) for i in ("8f0efd72", "fa8a2096", "d56c8827", "423723a6", "696f0ea0", "48e166fd")])
_mk("flag", [_pr("679a1675", lpf=6000, gdepth=30, fa=.05, fb=.2), _pr("48e166fd", lpf=6000, gdepth=30, fa=.02, fb=.1)])
_mk("paper", [_pr("910aa4c0", lpf=8000), _pr("30d3f72b", gdepth=30, lpf=8000), _pr("2280cf97", lpf=8000), _pr("b111da7d", lpf=8000)])
_mk("gull", [_pr("dc618b97", lpf=8000), _pr("257b31e3", t0=3.5, t1=7.0, lpf=8000, gdepth=0, fa=.05, fb=.8)])
_mk("squelch", L.hits("84bba13f", -22, .25, maxlen=.5, lpf=5000)[:6] + [_pr(i, lpf=5000, gdepth=40) for i in ("a11fb938", "0ef058e3")])
_mk("drip", [_pr("1d0f248e", lpf=7000), _pr("665da039", t1=.6, lpf=7000)] + L.hits("b5519886", -25, .2, maxlen=.5, lpf=7000)[:6])
_mk("creak", [_pr("6b26ddfa", lpf=6000), _pr("a87db996", lpf=6000)] + L.hits("2eb447ed", -22, .3, maxlen=.8, lpf=6000)[:4])
_mk("pop", [_pr(i, lpf=8000, gdepth=40, fb=.01) for i in ("7b1f829e", "6ff2d0e8", "54410e5a", "130a70f2", "86a83b0f")])
_mk("tick", [_pr(i, lpf=9000, gdepth=40, fb=.01) for i in ("a1e70c65", "63f7ab1f", "aa763a9d", "af49dd2e")])
_mk("chime", [_pr("957f2cc6", lpf=9000, gdepth=0, fb=.8), _pr("04542d8c", lpf=6500, gdepth=0, fb=.8), _pr("bdb80941", lpf=9000, gdepth=0, fb=.8)])
_mk("rev", [_pr("99eb6767", lpf=7000, gdepth=40), _pr("16cb6afc", lpf=7000, hpf=200, gdepth=50, fa=.02, fb=.05)])
_mk("boom", [_pr("2223e34e", t1=1.6, lpf=900, hpf=30, gdepth=0, fb=.5)])
_mk("crackice", [_pr(i, lpf=9000, gdepth=42) for i in ("d0d5da51", "f0e06f5e")])
for _k, _v in POOL.items(): assert _v, _k

# ============================================================ event helpers
_b_shelf = biquad("lowshelf", 120, 0.707, -4.0)
_sos_hp45 = _sg.butter(2, 45, "highpass", fs=SR, output="sos")
sfx = np.zeros((2, N + PAD)); r = rng(41); _rr = rng(777); _cnt = {}; EVLOG = []
RN = lambda a, b: _rr.uniform(a, b)
def ev(x, f, g=0.0, p=0.0, lows=False):
    """place x at VOICE frame f (video time vt(f)); hp 45 Hz on everything, -4 dB low shelf for boom types"""
    x = np.asarray(x)
    x = pan(x, p) if x.ndim == 1 else x
    x = _sg.sosfilt(_sos_hp45, x, axis=-1)
    if lows: x = _sg.lfilter(*_b_shelf, x, axis=-1)
    place(sfx, x * dbg(g), vt(f))
def pick(name, k=None, rt=None):
    pool = POOL[name]
    if k is None: _cnt[name] = _cnt.get(name, -1) + 1; k = _cnt[name]
    x = pool[k % len(pool)]
    rt = _rr.uniform(0.95, 1.06) if rt is None else rt
    return L.rate(x, rt) if abs(rt - 1) > 1e-3 else x
def sm(name, f, g=-12, p=0.0, lows=False, k=None, rt=None, wide=False, lp_=None, dur=None, fo=0.15):
    """one sample hit; dur (frames) crops a long texture with a fade-out `fo` s"""
    EVLOG.append((name, f)); x = pick(name, k, rt)
    if dur: x = fades(x[: ns(dur / FPS)].copy(), 0.01, fo)
    if lp_: x = lp(x, lp_)
    ev(widen(x, r) if wide else x, f, g, p, lows)
def bed(name, a, b, g, k=None, p=0.0):
    """long texture spanning voice frames a..b (looped if short), faded in/out"""
    EVLOG.append((name, a)); x = pick(name, k, 1.0); n = ns((b - a) / FPS)
    x = np.tile(x, n // len(x) + 1)[:n]; ev(widen(fades(x, 0.25, 0.4), r), a, g, p)
def tone(f0, vel=0.6, dur=1.6, kind="pluck"):
    return I.pluck(f0, vel, r, dur=dur) if kind == "pluck" else I.glock(f0, vel, r, dur=dur)

# ============================================================ the hits (every time hangs on a WORD key K / KE, voice frames)
KE = json.loads(_re.search(r"export const KE = (?:strict\()?(\{.*?\})", _kj).group(1))
def sy(x, f, g, p=0.0, lows=False, name="syn"):
    EVLOG.append((name, f)); ev(x, f, g, p, lows)
_tt = lambda d: np.arange(ns(d)) / SR
def noise(seed, d): return rng(int(seed) * 13 + 5).standard_normal(ns(d))
def breath(f, g, d=.9, whistle=True, p=0.0):
    """cat breathing on the cushion: soft filtered noise swell (+ faint high nose whistle with vibrato); no hiss: lp 1.6k"""
    t = _tt(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    x = hp(lp(noise(f, d), 1500), 180) * env * .6
    if whistle: x = x + .06 * lp(np.sin(2 * np.pi * np.cumsum(980 * (1 + .03 * np.sin(2 * np.pi * 4.3 * t) + .01 * np.sin(2 * np.pi * 9.1 * t))) / SR), 1800) * env ** 3
    sy(x, f, g, p, name="breath")
def sigh(f, g, d=.7, p=0.0):
    t = _tt(d); env = np.minimum(1, t / .08) * np.exp(-t / (d * .38))
    sy(hp(lp(noise(f + 1, d), 1100 + 500 * 0), 150) * env, f, g, p, name="sigh")
def squeak(f, g, f0=3100., p=0.0):
    t = _tt(.11); ph = 2 * np.pi * np.cumsum(f0 * (1 + .35 * np.sin(np.pi * np.clip(t / .11, 0, 1)))) / SR
    sy(lp(np.sin(ph) + .15 * np.sin(2 * ph), 3200) * np.sin(np.pi * np.clip(t / .11, 0, 1)) ** 1.5, f, g - 5, p, name="squeak")
def nibble(f, n, g, step=2, p=0.0):
    """n tiny crunchy ticks (filtered noise bursts), spacing `step` frames"""
    for i in range(n):
        d = .035; t = _tt(d); x = hp(lp(noise(f * 7 + i, d), 5200), 1200) * np.exp(-t / .008) * np.minimum(1, t / .0015)
        sy(x, f + i * step, g - (i % 2) * 2.5, p + .1 * ((i % 3) - 1), name="nibble")
def ping(f, g, f0=2600., p=0.0):
    t = _tt(.28); x = (np.sin(2 * np.pi * f0 * t) + .3 * np.sin(2 * np.pi * f0 * 2.76 * t)) * np.exp(-t / .07) * np.minimum(1, t / .001)
    sy(x, f, g, p, name="fibre_ping")
def rumble(a, b, g, p=0.0):
    """barrel rolling down the ramp: low noise with a wooden stave-bump AM (~9 Hz speeding up)"""
    d = (b - a) / FPS; t = _tt(d); u = t / d
    am = (.55 + .45 * np.sign(np.sin(2 * np.pi * np.cumsum(7 + 6 * u) / SR))) * (.35 + .65 * u)
    x = lp(noise(a, d), 420) * am * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .2)
    sy(x, a, g, p, lows=False, name="rumble")
def rope_hum(f, g, d=.8):
    t = _tt(d); x = lp(noise(f, d), 420) * (.6 + .4 * np.sin(2 * np.pi * 38 * t)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    sy(hp(x, 90), f, g, .1, name="rope_hum")
def lidsuck(f, g):
    d = .26; t = _tt(d); u = t / d
    n_ = noise(f, d); x = (lp(n_, 600) * (1 - u) + lp(n_, 1500) * u) * np.sin(np.pi * u) ** 1.2
    sy(hp(x, 120), f, g, 0, name="lidsuck")
def nosewhistle(f, g):
    breath(f, g, d=.8, whistle=True)
def paw(f, g, p=0.0, k=0):
    """soft paw tap = very short lowpassed noise puff"""
    d = .05; t = _tt(d); x = lp(noise(f * 3 + k, d), 650) * np.exp(-t / .012) * np.minimum(1, t / .002)
    sy(x, f, g, p, name="paw")
def bowl(f, d, g):
    """water bowl rolling on a wooden deck: ring + slow stave-bump rattle that slows down"""
    d_ = d / FPS; t = _tt(d_); u = t / d_
    ph = 2 * np.pi * np.cumsum(9 * (1 - .7 * u) + 2) / SR
    ring = (np.sin(2 * np.pi * 520 * t) + .4 * np.sin(2 * np.pi * 1330 * t)) * (.5 + .5 * np.sin(ph)) ** 2
    x = lp(ring, 2500) * (1 - u) ** 1.3 * np.minimum(1, t / .05) * .5 + lp(noise(f, d_), 700) * (.5 + .5 * np.sin(ph)) * (1 - u) * .25
    sy(x, f, g, 0, name="bowl_spin")

def hold_reveal(f):
    """RECOGNISABLE MECHANISM SIGNATURE (same in every episode): hinge creak -> accelerating wooden ratchet ticks -> latch clack + soft thud"""
    sm("woodcreak", f, -18, 0, k=0, rt=1.0, dur=24, fo=.12)
    for j, d in enumerate([4, 8, 11, 14, 16, 18, 20]): sm("tok", f + d, -24 + .6 * j, -.1 + .03 * j, k=j % 6, rt=1.45)
    sm("base", f + 21, -15, 0, k=1, rt=.8, lp_=3500); sm("clank", f + 21, -26, .05, k=3, rt=1.5, lp_=3500); sm("thud", f + 22, -20, 0, k=1, rt=1.0, lows=True)

# ============================================================ PIGEON hits (voice frames; T values mirror stories/pigeon_layout.js)
T = dict(helmetOff=8, helmetLand=24, birdRise0=10, lid=K["basket"] - 4, send=[K["sent"], K["onebyone"], K["onebyone"] + 10], straw=K["only2"] + 6, foot=K["left2"] - 6,
         write0=K["our"], jolt=K["our"] + 36, write1=K["stop"] - 4, capsule0=K["wrote"] + 4, click=K["leg"] - 4, flyUp=K["flew"], fireRidge=K["opened"], hit=K["hit"],
         branch=K["still"] + 16, wings0=K["homing"] - 14, landing=K["reached"], read=K["loft"] + 4, stopped=K["stopped"], helmetUp=K["n194"], pullOut=K["walked"], column=1230, wipe=1420)
IMPACTS = [6, K["shells"], K["shells2"] - 18, K["own"] + 6, K["basket"] + 12, K["our"] + 36, K["heavens"] - 4, K["tied"] + 4]
FIRE = [K["american"] - 2, K["shells2"] + 2, K["own"] - 6]
def flap(f, n, g, rate=5.5, p=0.0):
    """wing beats: n soft feathery air puffs (band-passed noise with a fast attack)"""
    for i in range(n):
        d = .09; t = _tt(d); x = hp(lp(noise(f * 11 + i, d), 2600), 350) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2.2
        sy(x, f + i * 30 / rate, g - (i % 2) * 1.5, p, name="flap")
def coo(f, g, d=.55, p=0.0):
    """pigeon coo: low throaty tone 330->290 Hz, soft wobble, two pulses"""
    t = _tt(d); f0 = 330 - 40 * t / d; ph = 2 * np.pi * np.cumsum(f0 * (1 + .02 * np.sin(2 * np.pi * 7 * t))) / SR
    env = (np.sin(np.pi * np.clip(t / (d * .45), 0, 1)) ** 2) * (t < d * .45) + .8 * (np.sin(np.pi * np.clip((t - d * .5) / (d * .5), 0, 1)) ** 2) * (t >= d * .5)
    x = lp(np.sin(ph) + .35 * np.sin(2 * ph) + .12 * np.sin(3 * ph), 900) * env
    sy(x + .05 * lp(noise(f, d), 600) * env, f, g, p, name="coo")
def crack(f, g, p=0.0, far=1.0):
    """rifle shot: very short broadband crack + low tail, distance = more lowpass"""
    d = .35; t = _tt(d); x = hp(noise(f * 5 + 3, d), 700) * np.exp(-t / .006) + .5 * lp(noise(f * 5 + 4, d), 300) * np.exp(-t / .09)
    sy(lp(x, 9000 / far), f, g, p, name="crack")
def shellwhistle(f, d, g, p=0.0):
    """falling shell: descending whistle 1500->600 Hz"""
    dd = d / FPS; t = _tt(dd); f0 = 1500 - 900 * t / dd; ph = 2 * np.pi * np.cumsum(f0) / SR
    sy(lp(np.sin(ph), 2500) * np.minimum(1, t / .2) * np.minimum(1, (dd - t) / .05) * .5, f, g, p, name="whistle")
def scribble(a, b, g):
    """pencil on paper: grainy noise strokes ~6 Hz"""
    d = (b - a) / FPS; t = _tt(d); am = (.5 + .5 * np.sin(2 * np.pi * np.cumsum(5.5 + 2 * np.sin(2 * np.pi * .7 * t)) / SR)) ** 1.5
    sy(hp(lp(noise(a, d), 6000), 1500) * am * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .08) * .5, a, g, .1, name="pencil")

# --- forest: only leaves wind, no room tone
bed("waves", -3, 160, -38, k=0)
# --- hook: soldier pulled, helmet off with a clank on the basket lid, wobble ticks, pigeon pops up with a coo
sm("cloth", 2, -22, -.2, k=0); sm("boom", 4, -24, -.3, k=0, rt=1.1, lows=True); sm("thud", 6, -20, -.3, k=0, lows=True)
sm("clank", T["helmetLand"], -17, -.2, k=0, rt=1.1)
for j in range(6): sm("tick", T["helmetLand"] + 4 + 6 * j - j * j // 3, -24 - 1.5 * j, -.2, k=j % 4, rt=1.5)
coo(T["birdRise0"] + 14, -21, .5, .2); sm("cloth", T["birdRise0"] + 2, -30, .2, k=2, dur=6, fo=.04)
# --- V2: canopy lifts off like a lid (wooden-mechanism signature) for the encirclement top shot
sm("woodcreak", 162, -26, 0, k=1, rt=1.05, dur=16, fo=.1)
# --- ring of Germans closing (helmets) / scout: cloth + boots; no radio: one dead click
sm("cloth", K["germans"] + 2, -27, .2, k=3, dur=10, fo=.06); sm("scrape", K["every"] + 4, -27, .1, k=0, dur=12, fo=.06)
sm("tick", K["radio"], -24, 0, k=1, rt=.8); sm("scrape", K["no2"] + 2, -24, -.1, k=1, dur=14, fo=.08)
# --- shells: whistle + boom + earth fountain for every impact on screen
for F in IMPACTS[1:]:
    shellwhistle(F - 20, 20, -29, .2); sm("boom", F, -18, 0, k=0, rt=.95, lows=True); sm("thud", F + 1, -19, .1, k=1, lows=True)
    sm("scrape", F + 5, -30, .2, k=2, dur=16, fo=.1)
for F in FIRE: sm("boom", F, -20, .4, k=0, rt=1.2, lows=True); crack(F, -26, .4, far=2)
# --- wave / pull back
sm("cloth", K["own"] - 4, -25, -.1, k=4, dur=8, fo=.05); sm("cloth", K["own"] + 16, -26, .1, k=5, dur=8, fo=.05)
# --- helmet rolls back into the hand, put on
sm("rasp", K["hitting"] - 6, -30, -.2, k=0, dur=18, fo=.1); sm("clank", 372, -27, -.1, k=2, rt=1.2)
# --- the basket: lid creak, spring open; pigeons out one by one (flaps), empty hand
sm("woodcreak", T["lid"] - 16, -24, 0, k=0, rt=1.15, dur=16, fo=.1); sm("base", T["lid"], -17, 0, k=0, rt=.9); sm("creak", T["lid"] + 2, -25, 0, k=1, rt=1.3, dur=14, fo=.1)
for F in T["send"]: flap(F, 6, -22, 6.0, .2); coo(F + 2, -31, .35, .3)
# --- only one bird left: straw rustle, foot on rim, eye-to-eye blink
sm("paper", T["straw"], -30, .2, k=1, dur=10, fo=.06); sm("tok", T["foot"] + 2, -25, .2, k=2, rt=1.6); coo(K["name"] + 4, -24, .55, .1)
# --- writing: pencil scribble, the jolt (impact) shakes the pencil off (tick), on again; paper fold
scribble(T["write0"] + 2, T["jolt"], -27); sm("tick", T["jolt"] + 3, -25, .1, k=2, rt=1.1); sm("tok", T["jolt"] + 10, -27, .1, k=3, rt=1.3)
scribble(T["jolt"] + 16, T["write1"] - 4, -27)
sm("paper", T["capsule0"] - 8, -24, 0, k=0); sm("paper", T["capsule0"] + 4, -27, 0, k=2, dur=10, fo=.06)
# --- capsule: metal screw + click
sm("tick", T["click"] - 8, -28, 0, k=3, rt=1.7); sm("tick", T["click"], -20, 0, k=0, rt=1.25); sm("chime", T["click"] + 1, -34, 0, k=2, rt=1.8, dur=10, fo=.08)
# --- take-off: strong flaps away
flap(T["flyUp"], 10, -19, 5.5, 0)
# --- Germans open fire: rifle cracks from the ridge, the hit (dull thump, feathers), beat breaks off, heavy breathing flaps
for j, F in enumerate([T["fireRidge"], T["fireRidge"] + 5, T["fireRidge"] + 9, T["fireRidge"] + 16, T["fireRidge"] + 21, T["hit"] - 3]): crack(F, -21 - (j % 3), -.4 + .15 * j)
sm("thud", T["hit"], -16, 0, k=3, rt=1.3, lows=True); sm("cloth", T["hit"] + 1, -24, 0, k=1, dur=10, fo=.08)
flap(T["hit"] + 22, 4, -24, 2.6, 0); flap(T["hit"] + 40, 5, -25, 3.0, 0); flap(K["leg2"] + 14, 8, -24, 3.6, 0)   # V2: beat breaks off ~8 frames, then heavy uneven beats
# --- branch climax: twigs snap, leaves, strong beats
flap(T["branch"] - 20, 10, -20, 6.5, 0); sm("woodcrack", T["branch"] + 4, -21, .1, k=1, rt=1.3); sm("cloth", T["branch"] + 6, -24, .2, k=3, dur=12, fo=.1)
# --- homing: the forest wings fold out = THE wooden-mechanism signature (same as every episode); glide
hold_reveal(T["wings0"]); sm("woodcreak", T["wings0"] + 7, -26, .3, k=0, rt=1.05, dur=18, fo=.1)
flap(K["kept"], 8, -26, 4.0, 0)
# --- landing at the loft: flare flaps, coo from the roof birds, hands
flap(T["landing"] - 20, 6, -21, 7.0, .1); sm("tok", T["landing"], -22, .1, k=4, rt=1.2); coo(T["landing"] - 40, -31, .5, .4)
sm("paper", T["read"], -23, .1, k=3)
# --- shelling stopped: one last far boom, then nothing (silence before 194)
sm("boom", K["shelling"] - 6, -28, 0, k=0, rt=.8, lows=True)
sm("cloth", K["shelling"] - 4, -25, -.2, k=3, dur=8, fo=.05); sm("cloth", K["stopped"] + 26, -28, -.2, k=4, dur=10, fo=.06)   # V2: reflex duck, later rises
# --- helmet on the rifle, leaf drops on it; pull out; column steps
sm("cloth", T["helmetUp"] - 8, -26, -.1, k=2, dur=10, fo=.06); sm("tick", T["helmetUp"] + 14, -31, -.1, k=1, rt=2.0)
sm("cloth", T["pullOut"], -24, -.1, k=4, dur=10, fo=.06); sm("clank", T["pullOut"] + 38, -28, -.1, k=1, rt=1.3)
for j, f in enumerate(range(T["column"] + 40, 1352, 9)): sm("base", f, -29 - (j % 3), -.3 + .2 * (j % 4), k=j % 6, rt=1.5, lp_=2500)
# --- ending: soft coo on the hand, wing wipe swish
coo(K["single"] - 4, -23, .55, .1); sm("cloth", T["wipe"], -24, 0, k=5, dur=10, fo=.05)
bed("waves", 1300, END - 3, -38, k=1)

# ============================================================ wrap the overflow (loop)
def wrap(x):
    y = x[:, :N].copy(); y[:, :x.shape[1] - N] += x[:, N:]; return y
sfx = wrap(sfx)

# ============================================================ voice
v = read_wav_at(os.path.join(HERE, "voice.wav"))      # voice.wav = 24 kHz TTS: resample, never place raw (2x speed bug)
voice = np.zeros((2, N)); vv = st(v.mean(0) if v.ndim > 1 else v); i0 = ns(PRE / FPS); voice[:, i0:i0 + vv.shape[1]] = vv[:, :N - i0]
words = [{"f": round(w["s"] * FPS), "e": round(w["e"] * FPS)} for w in json.load(open(os.path.join(HERE, "words.json")))]

# ============================================================ music (Sonican "Curious Background Music", approved; eiffel used the other track)
_m = read_wav_at(os.path.join(HERE, "..", "ice", "sfx_dl", "music.wav")); _m = _m if _m.ndim == 2 else np.stack([_m, _m])
lead = int(np.argmax(np.abs(_m).max(0) > 0.01))
music = np.zeros((2, N + PAD)); seg = _m[:, lead:lead + N]; music[:, :seg.shape[1]] += fades(seg, 0.12, 0.6)
music = music[:, :N]; music = fades(music, 0.15, 1.2); music[:, ns(DUR - 2.0):] = 0.0
autom = np.zeros(N); tv = np.arange(N) / SR
def ramp_db(a, b, db, fi=0.08, fo=0.25):
    A, B = vt(a), vt(b); e = np.clip((tv - A) / fi + 1, 0, 1) * np.clip((B - tv) / fo + 1, 0, 1)
    return e * db
autom += ramp_db(T["fireRidge"] - 10, T["fireRidge"] + 2, -12.0, fi=.15, fo=.3)      # breath before the Germans fire
autom += ramp_db(T["wings0"] - 12, T["wings0"] + 4, -10.0, fi=.2, fo=.35)             # short quiet before the wings fold out
autom += ramp_db(K["shelling"], K["n194"] - 2, -30.0, fi=.25, fo=.4)                  # silence after "the shelling stopped"
autom += ramp_db(END - 62, END - 34, -40.0, fi=.9, fo=.1)                              # music out for the final ~2 s (loop)
music *= dbg(autom)[None, :]
duck = np.ones(N)
for w in words: a, b = ns(vt(w["f"]) - 0.05), ns(vt(w["e"]) + 0.12); duck[max(0, a):min(N, b)] = dbg(-3)
duck = np.convolve(duck, np.ones(ns(.12)) / ns(.12), mode="same")

# ============================================================ mix chain (as molasses v12)
def compress(x, thr=-24.0, ratio=2.0, att=0.01, rel=0.12, hop=ns(0.005)):
    nb = x.shape[1] // hop; e = np.sqrt(np.mean(x[:, :nb * hop].reshape(2, nb, hop) ** 2, axis=(0, 2))) + 1e-9
    lvl = 20 * np.log10(e); gr = np.minimum(0, (thr - lvl) * (1 - 1 / ratio)); s_ = np.zeros(nb); c_ = 0.0
    ka, kr = np.exp(-hop / SR / att), np.exp(-hop / SR / rel)
    for i in range(nb): k_ = ka if gr[i] < c_ else kr; c_ = k_ * c_ + (1 - k_) * gr[i]; s_[i] = c_
    return x * dbg(np.interp(np.arange(x.shape[1]), (np.arange(nb) + 0.5) * hop, s_))[None, :]
voice = _sg.lfilter(*biquad("highshelf", 7000, 0.707, -5.0), _sg.sosfilt(_sg.butter(2, 100, "highpass", fs=SR, output="sos"), voice, axis=-1), axis=-1)
voice = compress(voice)
vL = integrated(voice); mL = integrated(music)
VOICE_DB = 2.0
MUSIC_LU = 16.5                                                  # music integrated this far under the voice (before the word duck)
music *= dbg(vL - MUSIC_LU - mL) * duck[None, :]
sfx = compress(sfx, thr=-34.0, ratio=2.5, att=0.02, rel=0.25)
SFX_REL = -7.0   # pigeon: many shell hits; keep the bus under the voice
sfx *= dbg(vL + VOICE_DB + SFX_REL - integrated(sfx))
def sidechain(x, key, margin=8.0, maxred=12.0, hop=ns(0.01)):
    nb = x.shape[1] // hop
    rms = lambda a: 10 * np.log10(np.mean(a[:, :nb * hop].reshape(2, nb, hop) ** 2, axis=(0, 2)) + 1e-12)
    xs = uniform_filter1d(rms(x), 8); ks = uniform_filter1d(rms(key), 25)
    red = np.where(ks > -48, np.clip(ks - margin - xs, -maxred, 0), 0.0)
    s_ = np.zeros(nb); c_ = 0.0; ka, kr = np.exp(-hop / SR / 0.015), np.exp(-hop / SR / 0.25)
    for q in range(nb): k_ = ka if red[q] < c_ else kr; c_ = k_ * c_ + (1 - k_) * red[q]; s_[q] = c_
    return x * dbg(np.interp(np.arange(x.shape[1]), (np.arange(nb) + .5) * hop, s_))[None, :]
sfx = sidechain(sfx, voice * dbg(VOICE_DB))
def narrow(x, db=-4.0):
    m_, s_ = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2; s_ = s_ * dbg(db); return np.stack([m_ + s_, m_ - s_])
def limit(mix, ceil):
    peak = np.max(np.abs(mix), 0); lim = np.minimum(1, dbg(ceil) / np.maximum(peak, 1e-9))
    w_ = ns(0.004); lim = uniform_filter1d(minimum_filter1d(lim, w_ * 2), w_); return mix * lim[None, :]
sfx = limit(sfx, 20 * np.log10(np.abs(voice).max() * dbg(VOICE_DB)) - 1.0)
raw = narrow(voice * dbg(VOICE_DB) + music * dbg(VOICE_DB) + sfx)
ceil = -1.6
for _ in range(6):
    g = dbg(-14.0 - integrated(raw)); mix = limit(raw * g, ceil)
    for _ in range(4): g *= dbg(-14.0 - integrated(mix)); mix = limit(raw * g, ceil)
    if true_peak(mix) <= -1.05: break
    ceil -= 0.3
assert mix.shape[1] == N
write_wav(os.path.join(HERE, "mix.wav"), mix)
V, M, S = voice * dbg(VOICE_DB) * g, music * dbg(VOICE_DB) * g, sfx * g
write_wav(os.path.join(HERE, "music.wav"), M)   # music stem (as mixed: ducked, dipped, out for the last 2 s)
# voice-cover check on 100 ms blocks where the voice is active (> -40 dB re its peak block)
_h = ns(.1); _nb = N // _h
_rb = lambda X: np.sqrt(np.mean(X[:, :_nb * _h].reshape(2, _nb, _h) ** 2, axis=(0, 2))) + 1e-9
_rv, _rs, _rm = _rb(V), _rb(S), _rb(M); _act = _rv > _rv.max() * 10 ** (-40 / 20)
_ds = 20 * np.log10(_rs / _rv)[_act]; _dm = 20 * np.log10(_rm / _rv)[_act]; _tt_ = (np.arange(_nb) * .1)[_act]
print("voice-active 100ms blocks: %d | sfx-voice dB: max %.1f median %.1f | music-voice dB: max %.1f median %.1f" % (_act.sum(), _ds.max(), np.median(_ds), _dm.max(), np.median(_dm)))
print("blocks with sfx louder than voice-6 dB at t(s):", [round(float(t), 1) for t, d in zip(_tt_, _ds) if d > -6])
print("SEAM: first/last sample", mix[:, 0].round(5), mix[:, -1].round(5), "| max |abs| last/first 5 ms", float(np.abs(mix[:, -240:]).max()), float(np.abs(mix[:, :240]).max()), "| max step", float(np.abs(np.diff(np.concatenate([mix[:, -50:], mix[:, :50]], 1), axis=1)).max()))
print("music rms in last 2 s:", float(np.sqrt(np.mean(M[:, ns(DUR - 2.0):] ** 2))))
print("mix", round(integrated(mix), 2), "LUFS  TP", round(true_peak(mix), 2), "dBTP  len", round(N / SR, 3), "s")
print("voice", round(integrated(V), 1), "music", round(integrated(M), 1), "(", round(integrated(V) - integrated(M), 1), "LU under voice )  sfx", round(integrated(S), 1))
import collections as _c
print("duration", N, "samples =", N / SR, "s (expected", FR / FPS, ")")
print("--- timeline (video time s | voice frame | event | sample)")
for _n, _f in sorted(EVLOG, key=lambda e: e[1]): print("%7.2f | %5d | %-12s | %d" % (vt(_f), _f, _n, int(round(vt(_f) * SR))))
print("sample events:", len(EVLOG), "| per 10 s:", [sum(1 for _, f in EVLOG if a <= f < a + 300) for a in range(0, END, 300)])
