# Sound for "Why Ships Carried Cats" (DIORAMA). Adapted from shorts/dazzle/sound.py (same chain, same rules).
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

# ============================================================ contract (engine_v2/v2/stories/cats_layout.js + cats_keys.js)
FPS, PRE, END = 30, 3, 1302
FR = END + PRE
DUR = FR / FPS; N = ns(DUR); PAD = ns(4.0)
vt = lambda f: (f + PRE) / FPS
import re as _re
_kj = open(os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "engine_v2", "v2", "stories", "cats_keys.js"), encoding="utf-8").read()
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

# --- opening quay: gentle water + two far gulls, only; no room tone
bed("waves", -3, 250, -31, k=0); bed("waves", 1170, END - 3, -31, k=1)
sm("gull", 20, -29, -.5, k=1); sm("gullC", 150, -29, .5, k=0); sm("gull", 1185, -29, .4, k=0)
# --- hook: tow-rope pull creak (rises into the straining pull), two wooden base clacks at the collision (f ~24)
sm("creak", 6, -24, -.1, k=0, rt=1.0); sm("creak", 15, -22, .1, k=1, rt=.9)
sm("base", 22, -14, -.2, k=0, rt=.85); sm("base", 26, -13, .2, k=2, rt=.9); sm("cloth", 30, -23, .1, k=1)
# --- never touched a rope: cat rolls onto her back; nose whistle / soft snore on the cushion
sm("creak", K["never2"] - 30, -28, .1, k=1, rt=1.15, dur=18, fo=.1)
breath(70, -29, d=.9, p=-.5); sm("cloth", 80, -25, -.4, k=3, dur=8, fo=.04)
# --- scrubbed: brush scrub + drip plip on the nose at the splash frame (118)
bed("rasp", K["scrubbed"] - 1, K["scrubbed"] + 10, -28, k=0, p=.2); sm("drip", 118, -21, .1, k=0); sm("plop", 120, -29, .1, k=0, rt=1.6)
# --- stood: wood click; lookout nods off and jerks up
sm("tok", K["stood"], -19, .3, k=2, rt=1.1); sm("cloth", K["watch"] + 2, -26, .4, k=2, dur=7, fo=.04); sm("tok", 150, -26, .3, k=4, rt=.9)
# --- mostly napped: paw over the eye, snore, hinge creak of the plank lifting
breath(K["mostly"] + 2, -29, d=.8, p=-.4); sm("woodcreak", 168, -24, 0, k=0, rt=1.1, dur=20, fo=.1); breath(176, -28, d=.7, p=-.4, whistle=False)
# --- captains refused: hinge creak + plank steps of the sedan trot (refused..him), soft footfalls from the bearers
sm("woodcreak", K["refused"], -21, .1, k=0, rt=.9, dur=26, fo=.1)
for j, f in enumerate(range(K["refused"] + 6, K["him"] + 4, 8)): sm("base", f, -25 + 2 * ((j % 2) == 0), -.2 + .4 * (j % 2), k=j % 6, rt=1.5 + .05 * (j % 2), lp_=3000)
sm("cloth", K["without"] + 1, -26, .3, k=4, dur=6, fo=.04)
# --- why?: music pause (autom below); tiny salute swish, nothing else
sm("cloth", K["why"] + 5, -25, -.2, k=5, dur=7, fo=.04)
# --- barrels: rumble down the ramp, thud on the sack; biscuits tick over the rope windings, small scrape into the crack
rumble(K["barrels"], K["biscuits"] + 6, -24, -.3); sm("thud", K["biscuits"] + 7, -24, .1, k=2, rt=1.1, lows=True)
for j, f in enumerate([K["biscuits"] + 6, K["biscuits"] + 12, K["biscuits"] + 18, K["sacks"] + 6, K["sacks"] + 10, K["grain"] + 2]): sm("tick", f, -25 + .5 * j, .2 + .1 * j, k=j, rt=1.0 + .05 * j)
sm("scrape", K["grain"] + 11, -26, .3, k=2, dur=8, fo=.05)
# --- hold wall folds down (~K.worst-26 .. -8): THE wooden-mechanism signature; short silence just before (music dip below)
hold_reveal(K["worst"] - 26)
# the three hiding places: eyes blink in (very small ticks, no whooshes)
for f, p in [(K["small"] + 6, -.3), (K["hungry"] + 8, .3), (K["everywhere"] + 2, 0)]: sm("pop", f, -29, p, k=3, rt=1.4)
# --- rats / ate / gnawed / chewed
squeak(K["rats"] + 1, -27, 2500, .3)
nibble(K["ate"], 4, -27, 3, .2)
sm("rasp", K["gnawed"], -28, -.2, k=1, dur=9, fo=.06); nibble(K["gnawed"] + 1, 5, -27, 2, -.2); sm("woodcrack", K["wood"] + 1, -29, -.2, k=0, rt=1.4, dur=6, fo=.04)
nibble(K["chewed"], 6, -26, 2, 0); ping(K["chewed"] + 2, -29, 2700, .2); ping(K["chewed"] + 14, -30, 2350, -.2)
# --- cook opens the barrel: lid suck, hand scrape, groan sigh
lidsuck(K["opened"], -23); sm("scrape", K["opened"] + 8, -25, .1, k=3, dur=12, fo=.06); sigh(K["groaned"] + 2, -26, d=.8, p=-.1)
# --- empty again: crumb click, then plop as the lid goes back; rat pulls the crumb in
sm("tick", K["empty"] + 2, -26, .1, k=2, rt=1.2); sm("plop", K["again"] + 3, -21, -.1, k=0, rt=1.0); sm("tick", K["again"] + 14, -29, .3, k=3, rt=1.3)
# --- the cat: soft paw taps (hand with the bite), eyes open; patrols -> corner: paw taps, then a short low landing thud
paw(K["scraps"] - 18, -22, -.2); paw(K["scraps"] - 10, -23, .2, 1)
for j, f in enumerate([K["patrols"] + 2, K["patrols"] + 8, K["patrols"] + 14]): paw(f, -24 - (j % 2) * 2, -.3 + .2 * j, j)   # quick light paws under the shelf (f ~771-783)
sm("thud", K["corner"] + 9, -20, 0, k=0, rt=1.1, lows=True); sm("thud", K["corner"] + 18, -17, .05, k=1, rt=.95, lows=True)   # landing on the shelf end (~799), then on the floor (~808)
# 0.4 s of nothing (809..819), then the rat comes out and brakes: dry skid at ~820, quiet tail swish / about-turn 827-840
sm("scrape", K["corner"] + 30, -24, .3, k=1, dur=8, fo=.05)
sm("cloth", K["corner"] + 37, -30, .3, k=4, dur=6, fo=.04); sm("cloth", K["night2"] + 4, -31, -.2, k=5, dur=6, fo=.04); paw(K["night2"] + 7, -30, .3, 5)
# --- warship passage (K.warship .. K.first): ONLY dull far boom, splashes, bowl spin; no comic sounds
bed("waves", K["warship"] - 12, K["first"] - 4, -31, k=1)
sm("boom", K["warship"] + 2, -26, 0, k=0, rt=.9, lows=True)
bowl(K["stuck"] + 2, 30, -27)
sm("boom", K["fire"] - 2, -23, .1, k=0, rt=1.0, lows=True); sm("splash", K["fire"], -23, -.3, k=0)
sm("splash", K["fire"] + 14, -25, .3, k=1, rt=.95); sm("splash", K["months"] + 10, -26, 0, k=2)
# --- Simon runs (f ~992-1011): paw run, then the grey rat slips and squeaks, small and natural
for j, f in enumerate(range(K["kept"] - 1, K["kept"] + 19, 4)): paw(f, -25 - (j % 2) * 1.5, -.4 + .18 * j, j + 7)
sm("scrape", K["hunting"] - 1, -29, .35, k=2, dur=8, fo=.05); squeak(K["hunting"] + 6, -32, 2300, .4)
# --- medal: cloth, then ONE clear metal tone
sm("cloth", K["first"] + 1, -25, .2, k=1)
sm("cloth", K["dickin"], -27, -.2, k=5, dur=8, fo=.05)
sy(tone(1568.0, .45, 1.6, "glock"), KE["medal"] + 1, -26, 0, name="medal_tone")
# --- the head turns: light patter
for j, (f, p) in enumerate([(1110, -.3), (1115, .1), (1120, .35)]): sm("cloth", f, -27, p, k=2 + j, dur=6, fo=.04)
# --- laziest: the ropes creak
sm("creak", K["laziest"], -23, .1, k=0, rt=.85); sm("creak", K["sailor"] + 4, -27, -.2, k=1, rt=.8, dur=24, fo=.15)
sm("tok", K["saving"] + 2, -29, -.4, k=1, rt=1.2)
# --- ending: rope tensioning, tiny tooth click as the rat closes its mouth, hat off, quiet cat exhale
sm("creak", K["touched2"], -27, .1, k=1, rt=1.05, dur=20, fo=.12)
sm("tick", K["never4"] + 5, -26, .4, k=1, rt=1.7); sm("cloth", K["touched2"] + 7, -33, -.3, k=3, dur=4, fo=.03); rope_hum(K["touched2"] + 14, -31); sm("cloth", 1286, -27, -.2, k=4, dur=7, fo=.04); sigh(1291, -30, d=.7, p=-.4)
# --- loop: the quay water of the start is carried by the end bed (wrapped); no extra hit on the seam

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
autom += ramp_db(K["why"] - 8, K["why"] + 14, -30.0, fi=.15, fo=.35)       # music pause on "Why?" (also lets the salute breathe)
autom += ramp_db(K["worst"] - 34, K["worst"] - 6, -14.0, fi=.2, fo=.35)     # short quiet before the hold-wall reveal
autom += ramp_db(K["warship"] - 4, K["first"] - 4, -4.0, fi=.5, fo=.6)      # Simon passage: thinner
autom += ramp_db(END - 62, END - 34, -40.0, fi=.9, fo=.1)                    # music out for the final ~2 s (loop)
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
SFX_REL = -5.0   # cats: a bit quieter than dazzle (many small events)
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
